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
$sessionToken = $input['session_token'] ?? '';

if (empty($sessionToken)) {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "No session token provided"]);
    exit();
}

try {
    $result = neon_query(
        "SELECT id, full_name, email, username, exp, created_at FROM users WHERE session_token = $1",
        [$sessionToken]
    );

    $user = $result['rows'][0] ?? null;

    if (!$user) {
        http_response_code(401);
        echo json_encode(["success" => false, "message" => "Invalid session"]);
        exit();
    }

    $user['session_token'] = $sessionToken;

    http_response_code(200);
    echo json_encode([
        "success" => true,
        "user" => $user
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Verification failed: " . $e->getMessage()]);
}
