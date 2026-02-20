<?php
require_once __DIR__ . '/../models/User.php';
use Firebase\JWT\JWT;

class AuthController {
    private User $userModel;

    public function __construct() {
        $this->userModel = new User();
    }

    // POST /api/auth/register
    public function register(): void {
        $data = json_decode(file_get_contents('php://input'), true);

        // Validate
        if (empty($data['name']) || empty($data['email']) || empty($data['password'])) {
            Response::error('Name, email and password are required', 422);
        }
        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            Response::error('Invalid email format', 422);
        }
        if (strlen($data['password']) < 6) {
            Response::error('Password must be at least 6 characters', 422);
        }
        if ($this->userModel->findByEmail($data['email'])) {
            Response::error('Email already registered', 409);
        }

        $userId = $this->userModel->create($data['name'], $data['email'], $data['password']);
        $user   = $this->userModel->findById($userId);

        [$accessToken, $refreshToken] = $this->generateTokens($userId);

        Response::success([
            'user'          => $user,
            'access_token'  => $accessToken,
            'refresh_token' => $refreshToken,
            'token_type'    => 'Bearer'
        ], 'Registration successful', 201);
    }

    // POST /api/auth/login
    public function login(): void {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['email']) || empty($data['password'])) {
            Response::error('Email and password are required', 422);
        }

        $user = $this->userModel->findByEmail($data['email']);

        if (!$user || !password_verify($data['password'], $user['password'])) {
            Response::error('Invalid email or password', 401);
        }

        [$accessToken, $refreshToken] = $this->generateTokens($user['id']);

        unset($user['password']);

        Response::success([
            'user'          => $user,
            'access_token'  => $accessToken,
            'refresh_token' => $refreshToken,
            'token_type'    => 'Bearer'
        ], 'Login successful');
    }

    // POST /api/auth/logout
    public function logout(): void {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['refresh_token'])) {
            Response::error('Refresh token required', 422);
        }

        $this->userModel->deleteRefreshToken($data['refresh_token']);
        Response::success(null, 'Logged out successfully');
    }

    // POST /api/auth/refresh
    public function refresh(): void {
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['refresh_token'])) {
            Response::error('Refresh token required', 422);
        }

        $tokenRow = $this->userModel->findRefreshToken($data['refresh_token']);

        if (!$tokenRow) {
            Response::error('Invalid or expired refresh token', 401);
        }

        // Rotate token — delete old, issue new
        $this->userModel->deleteRefreshToken($data['refresh_token']);
        [$accessToken, $refreshToken] = $this->generateTokens($tokenRow['user_id']);

        Response::success([
            'access_token'  => $accessToken,
            'refresh_token' => $refreshToken,
            'token_type'    => 'Bearer'
        ], 'Token refreshed');
    }

    private function generateTokens(int $userId): array {
        $now = time();

        $accessPayload = [
            'iss' => 'thinkriot',
            'iat' => $now,
            'exp' => $now + (int)$_ENV['JWT_EXPIRY'],
            'sub' => $userId
        ];

        $accessToken  = JWT::encode($accessPayload, $_ENV['JWT_SECRET'], 'HS256');
        $refreshToken = bin2hex(random_bytes(40));
        $expiresAt    = date('Y-m-d H:i:s', $now + (int)$_ENV['REFRESH_TOKEN_EXPIRY']);

        $this->userModel->saveRefreshToken($userId, $refreshToken, $expiresAt);

        return [$accessToken, $refreshToken];
    }
}