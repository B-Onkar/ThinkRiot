<?php
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

if ($method === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$input = json_decode(file_get_contents("php://input"), true);

try {
    switch ($action) {

        // ─── Get user profile stats ─────────────────
        case 'stats':
            $userId = intval($_GET['user_id'] ?? 0);
            if (!$userId) {
                http_response_code(400);
                echo json_encode(["success" => false, "message" => "user_id required"]);
                exit();
            }

            // Count total debates
            $debateCountResult = neon_query(
                "SELECT COUNT(*) as count FROM debates WHERE user_id = $1",
                [$userId]
            );
            $debateCount = intval($debateCountResult['rows'][0]['count'] ?? 0);

            // Get average score and win streak from debate_scores
            $avgScoreResult = neon_query(
                "SELECT COALESCE(ROUND(AVG(user_total)::numeric, 1), 0) as avg_score FROM debate_scores WHERE user_id = $1",
                [$userId]
            );
            $avgScore = floatval($avgScoreResult['rows'][0]['avg_score'] ?? 0);

            // Calculate win streak (consecutive wins from most recent)
            $streakResult = neon_query(
                "SELECT winner FROM debate_scores WHERE user_id = $1 ORDER BY created_at DESC",
                [$userId]
            );
            $winStreak = 0;
            foreach (($streakResult['rows'] ?? []) as $row) {
                if ($row['winner'] === 'user') {
                    $winStreak++;
                } else {
                    break;
                }
            }

            echo json_encode([
                "success" => true,
                "stats" => [
                    "debates" => $debateCount,
                    "avg_score" => $avgScore,
                    "win_streak" => $winStreak,
                ]
            ]);
            break;

        default:
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Unknown action: {$action}"]);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Server error: " . $e->getMessage()]);
}
