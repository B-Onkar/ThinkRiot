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

        case 'deduct_xp':
            $userId = intval($input['user_id'] ?? 0);
            $amount = intval($input['amount'] ?? 50);

            if (!$userId) {
                http_response_code(400);
                echo json_encode(["success" => false, "message" => "user_id required"]);
                exit();
            }

            $userData = neon_query("SELECT exp FROM users WHERE id = $1", [$userId]);
            $currentExp = intval($userData['rows'][0]['exp'] ?? 0);

            $newExp = max(0, $currentExp - $amount);
            neon_query("UPDATE users SET exp = $1 WHERE id = $2", [$newExp, $userId]);

            echo json_encode(["success" => true, "new_exp" => $newExp]);
            break;

        case 'full_profile':
            $userId = intval($_GET['user_id'] ?? 0);
            if (!$userId) {
                http_response_code(400);
                echo json_encode(["success" => false, "message" => "user_id required"]);
                exit();
            }

            $userResult = neon_query("SELECT username, full_name, email, exp, created_at FROM users WHERE id = $1", [$userId]);
            if (empty($userResult['rows'])) {
                http_response_code(404);
                echo json_encode(["success" => false, "message" => "User not found"]);
                exit();
            }
            $user = $userResult['rows'][0];
            $exp = intval($user['exp'] ?? 0);

            // Custom Level up logic: Level starts at 1, requires 100 XP for level 2, 250 for level 3...
            // Formula: Level = floor((sqrt(100 * (2 * exp + 25)) + 50) / 100) 
            // Simplifying to basic: Level = floor(exp / 100) + 1 for now.
            $level = floor($exp / 100) + 1;

            $rankResult = neon_query("SELECT COUNT(*) + 1 as rank FROM users WHERE exp > $1", [$exp]);
            $rank = intval($rankResult['rows'][0]['rank'] ?? 1);

            $debatesResult = neon_query("SELECT COUNT(*) as count FROM debates WHERE user_id = $1", [$userId]);
            $totalDebates = intval($debatesResult['rows'][0]['count'] ?? 0);

            $winsResult = neon_query("SELECT COUNT(*) as count FROM debate_scores WHERE user_id = $1 AND winner = 'user'", [$userId]);
            $totalWins = intval($winsResult['rows'][0]['count'] ?? 0);

            $modelsResult = neon_query(
                "SELECT model_name, COUNT(*) as usage_count 
                 FROM debates 
                 WHERE user_id = $1 AND model_name IS NOT NULL AND model_name != ''
                 GROUP BY model_name 
                 ORDER BY usage_count DESC", 
                [$userId]
            );
            $modelsUsed = $modelsResult['rows'] ?? [];

            $historyResult = neon_query(
                "SELECT d.topic, d.model_name, s.user_total, s.ai_total, s.winner, d.created_at
                 FROM debates d
                 LEFT JOIN debate_scores s ON d.id = s.debate_id
                 WHERE d.user_id = $1
                 ORDER BY d.created_at DESC
                 LIMIT 50",
                [$userId]
            );
            $history = $historyResult['rows'] ?? [];

            echo json_encode([
                "success" => true,
                "profile" => [
                    "username" => $user['username'],
                    "full_name" => $user['full_name'],
                    "email" => $user['email'],
                    "exp" => $exp,
                    "level" => $level,
                    "rank" => $rank,
                    "total_debates" => $totalDebates,
                    "total_wins" => $totalWins,
                    "models" => $modelsUsed,
                    "history" => $history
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
