<?php
require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class UserController {
    private User $userModel;

    public function __construct() {
        $this->userModel = new User();
    }

    // GET /api/user/profile
    public function getProfile(): void {
        // Verify JWT token and get user data from it
        $tokenData = AuthMiddleware::verify();
        $userId    = $tokenData['sub'];

        $user = $this->userModel->findById($userId);

        if (!$user) {
            Response::error('User not found', 404);
        }

        Response::success($user, 'Profile fetched successfully');
    }

    // PUT /api/user/update
    public function updateProfile(): void {
        $tokenData = AuthMiddleware::verify();
        $userId    = $tokenData['sub'];

        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data)) {
            Response::error('No data provided', 422);
        }

        $updated = $this->userModel->update($userId, $data);

        if (!$updated) {
            Response::error('Failed to update profile', 500);
        }

        $user = $this->userModel->findById($userId);
        Response::success($user, 'Profile updated successfully');
    }
}