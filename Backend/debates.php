<?php
require_once __DIR__ . '/config.php';

// ─── Auto-create debate tables ──────────────────────────

try {
    neon_query("
        CREATE TABLE IF NOT EXISTS debates (
            id SERIAL PRIMARY KEY,
            user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
            title VARCHAR(255) NOT NULL,
            topic TEXT NOT NULL,
            model VARCHAR(255) NOT NULL,
            model_name VARCHAR(100),
            voice_name VARCHAR(255),
            pinned BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ");

    neon_query("
        CREATE TABLE IF NOT EXISTS debate_messages (
            id SERIAL PRIMARY KEY,
            debate_id INTEGER REFERENCES debates(id) ON DELETE CASCADE,
            role VARCHAR(20) NOT NULL,
            content TEXT NOT NULL,
            model VARCHAR(100),
            timestamp VARCHAR(50),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ");
} catch (Exception $e) {
    error_log("Debate tables note: " . $e->getMessage());
}

// ─── Route handling ─────────────────────────────────────

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

if ($method === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$input = json_decode(file_get_contents("php://input"), true);

try {
    switch ($action) {

        // ─── List all debates for a user ────────────
        case 'list':
            $userId = intval($_GET['user_id'] ?? 0);
            if (!$userId) {
                http_response_code(400);
                echo json_encode(["success" => false, "message" => "user_id required"]);
                exit();
            }

            $result = neon_query(
                "SELECT id, title, topic, model, model_name, voice_name, pinned, created_at, updated_at
                 FROM debates WHERE user_id = $1 ORDER BY pinned DESC, updated_at DESC",
                [$userId]
            );

            echo json_encode(["success" => true, "debates" => $result['rows'] ?? []]);
            break;

        // ─── Create a new debate ────────────────────
        case 'create':
            $userId    = intval($input['user_id'] ?? 0);
            $title     = trim($input['title'] ?? '');
            $topic     = trim($input['topic'] ?? '');
            $model     = trim($input['model'] ?? '');
            $modelName = trim($input['model_name'] ?? '');
            $voiceName = trim($input['voice_name'] ?? '');

            if (!$userId || !$topic || !$model) {
                http_response_code(400);
                echo json_encode(["success" => false, "message" => "user_id, topic, and model required"]);
                exit();
            }

            if (!$title) {
                $title = mb_strlen($topic) > 40 ? mb_substr($topic, 0, 40) . '...' : $topic;
            }

            $result = neon_query(
                "INSERT INTO debates (user_id, title, topic, model, model_name, voice_name)
                 VALUES ($1, $2, $3, $4, $5, $6)
                 RETURNING id, title, topic, model, model_name, voice_name, pinned, created_at",
                [$userId, $title, $topic, $model, $modelName, $voiceName]
            );

            echo json_encode(["success" => true, "debate" => $result['rows'][0] ?? null]);
            break;

        // ─── Get a single debate with messages ──────
        case 'get':
            $debateId = intval($_GET['debate_id'] ?? 0);
            if (!$debateId) {
                http_response_code(400);
                echo json_encode(["success" => false, "message" => "debate_id required"]);
                exit();
            }

            $debate = neon_query("SELECT * FROM debates WHERE id = $1", [$debateId]);
            $messages = neon_query(
                "SELECT id, role, content, model, timestamp FROM debate_messages 
                 WHERE debate_id = $1 ORDER BY id ASC",
                [$debateId]
            );

            echo json_encode([
                "success"  => true,
                "debate"   => $debate['rows'][0] ?? null,
                "messages" => $messages['rows'] ?? []
            ]);
            break;

        // ─── Save a message ─────────────────────────
        case 'save_message':
            $debateId  = intval($input['debate_id'] ?? 0);
            $role      = trim($input['role'] ?? '');
            $content   = trim($input['content'] ?? '');
            $model     = trim($input['model'] ?? '');
            $timestamp = trim($input['timestamp'] ?? '');

            if (!$debateId || !$role || !$content) {
                http_response_code(400);
                echo json_encode(["success" => false, "message" => "debate_id, role, content required"]);
                exit();
            }

            $result = neon_query(
                "INSERT INTO debate_messages (debate_id, role, content, model, timestamp)
                 VALUES ($1, $2, $3, $4, $5)
                 RETURNING id",
                [$debateId, $role, $content, $model, $timestamp]
            );

            // Also update debate's updated_at
            neon_query("UPDATE debates SET updated_at = CURRENT_TIMESTAMP WHERE id = $1", [$debateId]);

            echo json_encode(["success" => true, "message_id" => $result['rows'][0]['id'] ?? null]);
            break;

        // ─── Update debate (rename, pin) ────────────
        case 'update':
            $debateId = intval($input['debate_id'] ?? 0);
            if (!$debateId) {
                http_response_code(400);
                echo json_encode(["success" => false, "message" => "debate_id required"]);
                exit();
            }

            $fields = [];
            $params = [$debateId];
            $paramIdx = 2;

            if (isset($input['title'])) {
                $fields[] = "title = \${$paramIdx}";
                $params[] = trim($input['title']);
                $paramIdx++;
            }
            if (isset($input['pinned'])) {
                $fields[] = "pinned = \${$paramIdx}";
                $params[] = $input['pinned'] ? 'true' : 'false';
                $paramIdx++;
            }

            if (empty($fields)) {
                echo json_encode(["success" => true, "message" => "Nothing to update"]);
                break;
            }

            $fields[] = "updated_at = CURRENT_TIMESTAMP";
            $setClause = implode(', ', $fields);

            neon_query("UPDATE debates SET {$setClause} WHERE id = $1", $params);
            echo json_encode(["success" => true]);
            break;

        // ─── Delete debate ──────────────────────────
        case 'delete':
            $debateId = intval($input['debate_id'] ?? 0);
            if (!$debateId) {
                http_response_code(400);
                echo json_encode(["success" => false, "message" => "debate_id required"]);
                exit();
            }

            neon_query("DELETE FROM debates WHERE id = $1", [$debateId]);
            echo json_encode(["success" => true]);
            break;

        default:
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Unknown action: {$action}"]);
    }

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Server error: " . $e->getMessage()]);
}
