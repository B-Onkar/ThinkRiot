<?php
require_once __DIR__ . '/config.php';

// ─── Auto-create debate_scores table ───────────────────
try {
    neon_query("
        CREATE TABLE IF NOT EXISTS debate_scores (
            id SERIAL PRIMARY KEY,
            debate_id INTEGER REFERENCES debates(id) ON DELETE CASCADE,
            user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
            user_logic NUMERIC DEFAULT 0,
            user_evidence NUMERIC DEFAULT 0,
            user_consistency NUMERIC DEFAULT 0,
            user_persuasiveness NUMERIC DEFAULT 0,
            user_emotional_control NUMERIC DEFAULT 0,
            user_fallacies INTEGER DEFAULT 0,
            user_total NUMERIC DEFAULT 0,
            ai_logic NUMERIC DEFAULT 0,
            ai_evidence NUMERIC DEFAULT 0,
            ai_consistency NUMERIC DEFAULT 0,
            ai_persuasiveness NUMERIC DEFAULT 0,
            ai_emotional_control NUMERIC DEFAULT 0,
            ai_fallacies INTEGER DEFAULT 0,
            ai_total NUMERIC DEFAULT 0,
            winner VARCHAR(10) DEFAULT 'tie',
            feedback TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ");
} catch (Exception $e) {
    error_log("Score table note: " . $e->getMessage());
}

// Only accept POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Method not allowed"]);
    exit();
}

$input = json_decode(file_get_contents("php://input"), true);

$debateId = intval($input['debate_id'] ?? 0);
$userId   = intval($input['user_id'] ?? 0);
$topic    = trim($input['topic'] ?? '');
$messages = $input['messages'] ?? [];
$model    = trim($input['model'] ?? 'google/gemma-3-27b-it:free');

if (!$userId || empty($messages) || empty($topic)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "user_id, topic, and messages are required"]);
    exit();
}

// Build the scoring prompt
$conversationText = "";
foreach ($messages as $msg) {
    $role = $msg['role'] === 'human' ? 'USER' : 'AI';
    $conversationText .= "{$role}: {$msg['content']}\n\n";
}

$scoringPrompt = <<<PROMPT
You are a debate judge AI. Analyze the following debate and score BOTH the USER and AI debaters.

DEBATE TOPIC: "{$topic}"

CONVERSATION:
{$conversationText}

Score each debater on these criteria (0-100 each):
1. Logic (weight: 30%) — Soundness of reasoning, valid arguments
2. Evidence (weight: 25%) — Use of facts, examples, data to support claims
3. Consistency (weight: 15%) — Internal consistency, no self-contradictions
4. Persuasiveness (weight: 20%) — Ability to convince, rhetorical skill
5. Emotional Control (weight: 10%) — Composure, avoiding personal attacks

Also detect logical fallacies for each side. Each fallacy = -2 point penalty on total.

Total Score Formula:
Total = (Logic × 0.30) + (Evidence × 0.25) + (Consistency × 0.15) + (Persuasiveness × 0.20) + (Emotional Control × 0.10) - (fallacies × 2)

Respond ONLY with valid JSON in this exact format (no markdown, no explanation):
{
  "user": {
    "logic": <number>,
    "evidence": <number>,
    "consistency": <number>,
    "persuasiveness": <number>,
    "emotional_control": <number>,
    "fallacies": <number>,
    "fallacy_list": ["<fallacy1>", "<fallacy2>"],
    "total": <number>
  },
  "ai": {
    "logic": <number>,
    "evidence": <number>,
    "consistency": <number>,
    "persuasiveness": <number>,
    "emotional_control": <number>,
    "fallacies": <number>,
    "fallacy_list": ["<fallacy1>", "<fallacy2>"],
    "total": <number>
  },
  "winner": "<user|ai|tie>",
  "feedback": "<brief 2-sentence summary of the debate outcome>"
}
PROMPT;

// Call OpenRouter API for scoring
$apiKey = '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';
$apiUrl = 'https://openrouter.ai/api/v1/chat/completions';

$apiBody = json_encode([
    "model" => $model,
    "messages" => [
        ["role" => "system", "content" => "You are a precise debate scoring judge AI. Always respond with valid JSON only."],
        ["role" => "user", "content" => $scoringPrompt]
    ],
    "temperature" => 0.3,
    "max_tokens" => 1000,
]);

$ch = curl_init($apiUrl);
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_POSTFIELDS     => $apiBody,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER     => [
        "Content-Type: application/json",
        "Authorization: Bearer {$apiKey}",
        "HTTP-Referer: http://localhost:5173",
        "X-Title: ThinkRiot Scoring",
    ],
    CURLOPT_SSL_VERIFYPEER => false,
    CURLOPT_SSL_VERIFYHOST => 0,
    CURLOPT_TIMEOUT        => 60,
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$error    = curl_error($ch);
curl_close($ch);

if ($error) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "API request failed: " . $error]);
    exit();
}

if ($httpCode >= 400) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "OpenRouter API error ({$httpCode}): " . $response]);
    exit();
}

$apiResult = json_decode($response, true);
$content = $apiResult['choices'][0]['message']['content'] ?? '';

// Extract JSON from the response (handle markdown wrapping)
$content = trim($content);
if (strpos($content, '```') !== false) {
    preg_match('/```(?:json)?\s*([\s\S]*?)\s*```/', $content, $matches);
    $content = $matches[1] ?? $content;
}

$scores = json_decode($content, true);

if (!$scores || !isset($scores['user']) || !isset($scores['ai'])) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to parse scoring response", "raw" => $content]);
    exit();
}

// Ensure totals are calculated correctly using the formula
$userScores = $scores['user'];
$aiScores = $scores['ai'];

$userTotal = round(
    ($userScores['logic'] * 0.30) +
    ($userScores['evidence'] * 0.25) +
    ($userScores['consistency'] * 0.15) +
    ($userScores['persuasiveness'] * 0.20) +
    ($userScores['emotional_control'] * 0.10) -
    (intval($userScores['fallacies'] ?? 0) * 2),
    1
);

$aiTotal = round(
    ($aiScores['logic'] * 0.30) +
    ($aiScores['evidence'] * 0.25) +
    ($aiScores['consistency'] * 0.15) +
    ($aiScores['persuasiveness'] * 0.20) +
    ($aiScores['emotional_control'] * 0.10) -
    (intval($aiScores['fallacies'] ?? 0) * 2),
    1
);

$scores['user']['total'] = $userTotal;
$scores['ai']['total'] = $aiTotal;

// Determine winner
if ($userTotal > $aiTotal) {
    $scores['winner'] = 'user';
} elseif ($aiTotal > $userTotal) {
    $scores['winner'] = 'ai';
} else {
    $scores['winner'] = 'tie';
}

// Store in database
try {
    neon_query(
        "INSERT INTO debate_scores (debate_id, user_id,
            user_logic, user_evidence, user_consistency, user_persuasiveness, user_emotional_control, user_fallacies, user_total,
            ai_logic, ai_evidence, ai_consistency, ai_persuasiveness, ai_emotional_control, ai_fallacies, ai_total,
            winner, feedback)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)",
        [
            $debateId ?: null, $userId,
            $userScores['logic'], $userScores['evidence'], $userScores['consistency'],
            $userScores['persuasiveness'], $userScores['emotional_control'],
            intval($userScores['fallacies'] ?? 0), $userTotal,
            $aiScores['logic'], $aiScores['evidence'], $aiScores['consistency'],
            $aiScores['persuasiveness'], $aiScores['emotional_control'],
            intval($aiScores['fallacies'] ?? 0), $aiTotal,
            $scores['winner'], $scores['feedback'] ?? ''
        ]
    );
} catch (Exception $e) {
    error_log("Score save error: " . $e->getMessage());
}

echo json_encode([
    "success" => true,
    "scores"  => $scores,
]);
