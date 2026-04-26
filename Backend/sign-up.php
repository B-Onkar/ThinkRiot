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

$fullName = trim($input['fullName'] ?? '');
$email    = trim($input['email'] ?? '');
$username = trim($input['username'] ?? '');
$password = $input['password'] ?? '';

// Validate required fields
if (empty($fullName) || empty($email) || empty($username) || empty($password)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "All fields are required"]);
    exit();
}

// Validate email format
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid email format"]);
    exit();
}

// Validate password strength
if (strlen($password) < 8 ||
    !preg_match('/[a-z]/', $password) ||
    !preg_match('/[A-Z]/', $password) ||
    !preg_match('/[0-9]/', $password) ||
    !preg_match('/[@$!%*?&]/', $password)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Password must be at least 8 characters with uppercase, lowercase, number, and special character"]);
    exit();
}

try {
    // Check if email or username already exists
    $result = neon_query(
        "SELECT id FROM users WHERE email = $1 OR username = $2",
        [$email, $username]
    );

    if (!empty($result['rows'])) {
        http_response_code(409);
        echo json_encode(["success" => false, "message" => "Email or username already exists"]);
        exit();
    }

    // Hash the password
    $passwordHash = password_hash($password, PASSWORD_BCRYPT);
    $sessionToken = bin2hex(random_bytes(32));

    // Insert the new user
    $result = neon_query(
        "INSERT INTO users (full_name, email, username, password_hash, session_token)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, full_name, email, username, session_token, exp, created_at",
        [$fullName, $email, $username, $passwordHash, $sessionToken]
    );

    $user = $result['rows'][0] ?? null;

    http_response_code(201);
    echo json_encode([
        "success" => true,
        "message" => "Account created successfully",
        "user"    => $user,
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Registration failed: " . $e->getMessage()]);
}
