<?php
/**
 * ThinkRiot - Debate Scoring API (Production Grade)
 * Handles AI-powered scoring, streak calculation, and XP updates.
 */

ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/php_errors.log');
ini_set('max_execution_time', 120);
set_time_limit(120);

error_log("--- Scoring Request Started ---");

require_once __DIR__ . '/config.php';

// Handle CORS
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Method not allowed"]);
    exit();
}

// ─── Robust .env Parsing (Sync with openrouter-chat.php) ──
$envFilePath = __DIR__ . '/../Frontend/.env';
$envVars = [];
if (file_exists($envFilePath)) {
    $lines = file($envFilePath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $line = trim($line);
        if (empty($line) || strpos($line, '#') === 0) continue;
        $parts = explode('=', $line, 2);
        if (count($parts) === 2) {
            $key = trim($parts[0]);
            if (substr($key, 0, 3) === "\xEF\xBB\xBF") $key = substr($key, 3);
            $val = trim(trim($parts[1]), "\"'");
            $envVars[$key] = $val;
        }
    }
}

$OPENROUTER_API_KEY = $envVars['VITE_OPENROUTER_API_KEY_1'] ?? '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';

// ─── Input Parsing ────────────────────────────
$input = json_decode(file_get_contents("php://input"), true);
$debateId = intval($input['debate_id'] ?? 0);
$userId   = intval($input['user_id'] ?? 0);
$topic    = trim($input['topic'] ?? '');
$messages = $input['messages'] ?? [];

if (!$userId || empty($messages) || empty($topic)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Missing required data (user_id, topic, or messages)"]);
    exit();
}

// ─── Build Conversation Context ───────────────
$conversationText = "";
foreach ($messages as $msg) {
    $role = (isset($msg['role']) && ($msg['role'] === 'human' || $msg['role'] === 'user')) ? 'USER' : 'AI';
    $content = strip_tags($msg['content'] ?? '');
    if (empty($content)) continue;
    $conversationText .= "{$role}: {$content}\n\n";
}

$scoringPrompt = <<<PROMPT
Act as a professional debate judge. Analyze the following debate and provide a structured score.

TOPIC: "{$topic}"

CONVERSATION:
{$conversationText}

SCORING CRITERIA (0-100):
1. Logic (30%) - Soundness of arguments.
2. Evidence (25%) - Facts and examples used.
3. Consistency (15%) - No self-contradictions.
4. Persuasiveness (20%) - Rhetorical strength.
5. Emotional Control (10%) - Composure.
FALLACIES: -2 points per fallacy.

Respond with valid JSON only:
{
  "user": { "logic": 0, "evidence": 0, "consistency": 0, "persuasiveness": 0, "emotional_control": 0, "fallacies": 0, "fallacy_list": [], "total": 0 },
  "ai": { "logic": 0, "evidence": 0, "consistency": 0, "persuasiveness": 0, "emotional_control": 0, "fallacies": 0, "fallacy_list": [], "total": 0 },
  "winner": "user|ai|tie",
  "feedback": "Two-sentence analysis."
}
PROMPT;

// ─── Native Google Gemini Multi-Key Implementation ──
$modelsToTry = ['models/gemini-2.5-flash', 'models/gemini-2.0-flash', 'models/gemini-1.5-flash']; 
$keysToTry = [];

// Explicitly prioritize working keys found in testing
if (!empty($envVars['GEMINI_API_KEY'])) $keysToTry[] = $envVars['GEMINI_API_KEY'];
if (!empty($envVars['GEMINI_API_KEY2'])) $keysToTry[] = $envVars['GEMINI_API_KEY2'];

// Add any other keys as fallback
foreach ($envVars as $k => $v) {
    if (strpos($k, 'GEMINI_API_KEY') === 0 && !in_array($v, $keysToTry)) {
        $keysToTry[] = $v;
    }
}

function callGemini($modelPath, $key, $prompt) {
    // Try v1beta first as it often has better availability for newer models
    $url = "https://generativelanguage.googleapis.com/v1beta/{$modelPath}:generateContent?key=" . $key;
    $payload = json_encode([
        "contents" => [["parts" => [["text" => $prompt]]]],
        "generationConfig" => ["temperature" => 0.1]
    ]);

    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true, CURLOPT_POSTFIELDS => $payload, CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => ["Content-Type: application/json"], CURLOPT_TIMEOUT => 45, CURLOPT_SSL_VERIFYPEER => false,
    ]);
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    // If 404 on v1beta, try v1 as fallback
    if ($httpCode === 404) {
        $url = "https://generativelanguage.googleapis.com/v1/{$modelPath}:generateContent?key=" . $key;
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST => true, CURLOPT_POSTFIELDS => $payload, CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => ["Content-Type: application/json"], CURLOPT_TIMEOUT => 45, CURLOPT_SSL_VERIFYPEER => false,
        ]);
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
    }

    return ['code' => $httpCode, 'body' => $response];
}

$result = null;
$found = false;

foreach ($keysToTry as $currentKey) {
    if ($found) break;
    
    foreach ($modelsToTry as $currentModel) {
        $res = callGemini($currentModel, $currentKey, $scoringPrompt);
        
        if ($res['code'] === 200) {
            $result = json_decode($res['body'], true);
            $found = true;
            break;
        }
        
        $errBody = json_decode($res['body'], true);
        $errMsg = $errBody['error']['message'] ?? $res['body'];
        error_log("Gemini Error ({$res['code']}) on Key " . substr($currentKey, 0, 8) . "... Model: $currentModel. Msg: $errMsg");
    }
}

if (!$result) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Gemini scoring currently unavailable. Please try again in 1 minute."]);
    exit();
}

$content = $result['candidates'][0]['content']['parts'][0]['text'] ?? '';

$scores = json_decode($content, true);
if (!$scores && preg_match('/\{[\s\S]*\}/', $content, $matches)) {
    $scores = json_decode($matches[0], true);
}

if (!$scores || !isset($scores['user'], $scores['ai'])) {
    error_log("Gemini Parsing Error. Raw Content: " . $content);
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Invalid response from scoring engine"]);
    exit();
}

$resultData = $scores;

// ─── Recalculate Totals (Formula Enforcement) ─
function calcFinal($s) {
    $val = (floatval($s['logic'] ?? 0) * 0.30) +
           (floatval($s['evidence'] ?? 0) * 0.25) +
           (floatval($s['consistency'] ?? 0) * 0.15) +
           (floatval($s['persuasiveness'] ?? 0) * 0.20) +
           (floatval($s['emotional_control'] ?? 0) * 0.10) -
           (intval($s['fallacies'] ?? 0) * 2);
    return round(max(0, min(100, $val)), 1);
}

$uTot = calcFinal($resultData['user']);
$aTot = calcFinal($resultData['ai']);
$resultData['user']['total'] = $uTot;
$resultData['ai']['total'] = $aTot;
$resultData['winner'] = ($uTot > $aTot) ? 'user' : (($aTot > $uTot) ? 'ai' : 'tie');

// ─── Database Operations ──────────────────────
try {
    // 1. Insert Score
    neon_query(
        "INSERT INTO debate_scores (debate_id, user_id, 
            user_logic, user_evidence, user_consistency, user_persuasiveness, user_emotional_control, user_fallacies, user_total,
            ai_logic, ai_evidence, ai_consistency, ai_persuasiveness, ai_emotional_control, ai_fallacies, ai_total,
            winner, feedback) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)",
        [
            $debateId ?: null, $userId,
            $resultData['user']['logic'], $resultData['user']['evidence'], $resultData['user']['consistency'], $resultData['user']['persuasiveness'], $resultData['user']['emotional_control'], $resultData['user']['fallacies'], $uTot,
            $resultData['ai']['logic'], $resultData['ai']['evidence'], $resultData['ai']['consistency'], $resultData['ai']['persuasiveness'], $resultData['ai']['emotional_control'], $resultData['ai']['fallacies'], $aTot,
            $resultData['winner'], $resultData['feedback']
        ]
    );

    // 2. Fetch Stats & XP
    $streakRes = neon_query("SELECT winner FROM debate_scores WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20", [$userId]);
    $winStreak = 0;
    foreach (($streakRes['rows'] ?? []) as $row) {
        if ($row['winner'] === 'user') $winStreak++; else break;
    }

    $earnedExp = round($uTot);
    $streakBonus = 0;
    if ($resultData['winner'] === 'user') {
        $earnedExp += 20;
        $streakBonus = $winStreak * 5;
        $earnedExp += $streakBonus;
    }

    $userData = neon_query("SELECT exp FROM users WHERE id = $1", [$userId]);
    $currentExp = intval($userData['rows'][0]['exp'] ?? 0);
    $newTotalExp = $currentExp + $earnedExp;
    neon_query("UPDATE users SET exp = $1 WHERE id = $2", [$newTotalExp, $userId]);

    // Metadata for frontend
    $resultData['user']['earned_exp'] = $earnedExp;
    $resultData['user']['streak_bonus'] = $streakBonus;
    $resultData['user']['current_streak'] = $winStreak;
    $resultData['user']['total_exp'] = $newTotalExp;

} catch (Exception $e) {
    error_log("Scoring DB Error: " . $e->getMessage());
}

echo json_encode([
    "success" => true,
    "scores"  => $resultData
]);

