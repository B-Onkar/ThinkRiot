<?php
require_once __DIR__ . '/config.php';

// Only accept POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Method not allowed"]);
    exit();
}

// Read JSON body
$input = json_decode(file_get_contents("php://input"), true);

$username = trim($input['username'] ?? '');
$password = $input['password'] ?? '';

// Validate required fields
if (empty($username) || empty($password)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Username and password are required"]);
    exit();
}

try {
    // Find user by username
    $result = neon_query(
        "SELECT id, full_name, email, username, password_hash, exp, created_at FROM users WHERE username = $1",
        [$username]
    );

    $user = $result['rows'][0] ?? null;

    if (!$user) {
        http_response_code(401);
        echo json_encode(["success" => false, "message" => "Invalid username or password"]);
        exit();
    }

    // Verify password
    if (!password_verify($password, $user['password_hash'])) {
        http_response_code(401);
        echo json_encode(["success" => false, "message" => "Invalid username or password"]);
        exit();
    }

    $sessionToken = bin2hex(random_bytes(32));
    neon_query("UPDATE users SET session_token = $1 WHERE id = $2", [$sessionToken, $user['id']]);

    // Remove password_hash from response
    unset($user['password_hash']);
    $user['session_token'] = $sessionToken;

    http_response_code(200);
    echo json_encode([
        "success" => true,
        "message" => "Sign in successful",
        "user"    => $user,
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Sign in failed: " . $e->getMessage()]);
}