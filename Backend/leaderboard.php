<?php
require_once __DIR__ . '/config.php';

try {
    // Fetch top 10 users by EXP
    $result = neon_query("
        SELECT username, full_name, exp 
        FROM users 
        ORDER BY exp DESC 
        LIMIT 10
    ");

    $leaderboard = [];
    foreach ($result['rows'] as $row) {
        $leaderboard[] = [
            "username" => $row['username'],
            "name" => $row['full_name'],
            "exp" => intval($row['exp']),
        ];
    }

    echo json_encode([
        "success" => true,
        "leaderboard" => $leaderboard
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Database error: " . $e->getMessage()
    ]);
}
?>
