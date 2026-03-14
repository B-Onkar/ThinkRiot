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

$userId          = intval($input['user_id'] ?? 0);
$currentPassword = $input['current_password'] ?? '';
$newPassword     = $input['new_password'] ?? '';

// Validate required fields
if (!$userId || empty($currentPassword) || empty($newPassword)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "All fields are required"]);
    exit();
}

// Validate new password strength
if (strlen($newPassword) < 8 ||
    !preg_match('/[a-z]/', $newPassword) ||
    !preg_match('/[A-Z]/', $newPassword) ||
    !preg_match('/[0-9]/', $newPassword) ||
    !preg_match('/[@$!%*?&]/', $newPassword)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "New password must be at least 8 characters with uppercase, lowercase, number, and special character"]);
    exit();
}

try {
    // Fetch current password hash
    $result = neon_query(
        "SELECT password_hash FROM users WHERE id = $1",
        [$userId]
    );

    $user = $result['rows'][0] ?? null;

    if (!$user) {
        http_response_code(404);
        echo json_encode(["success" => false, "message" => "User not found"]);
        exit();
    }

    // Verify current password
    if (!password_verify($currentPassword, $user['password_hash'])) {
        http_response_code(401);
        echo json_encode(["success" => false, "message" => "Current password is incorrect"]);
        exit();
    }

    // Hash new password
    $newHash = password_hash($newPassword, PASSWORD_BCRYPT);

    // Update password
    neon_query(
        "UPDATE users SET password_hash = $1 WHERE id = $2",
        [$newHash, $userId]
    );

    http_response_code(200);
    echo json_encode([
        "success" => true,
        "message" => "Password changed successfully"
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Password change failed: " . $e->getMessage()]);
}
