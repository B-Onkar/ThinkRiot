<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: text/event-stream");
header("Cache-Control: no-cache");

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit();
}

// OpenRouter API config
$OPENROUTER_API_KEY = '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';
$OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Parse request body
$input = json_decode(file_get_contents('php://input'), true);

if (!$input || !isset($input['messages'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing messages in request body']);
    exit();
}

$model = $input['model'] ?? 'openai/gpt-oss-20b:free';
$messages = $input['messages'];

// Build the request payload for OpenRouter (OpenAI-compatible)
$payload = json_encode([
    'model' => $model,
    'messages' => $messages,
    'stream' => true
]);

// Disable output buffering for streaming
if (ob_get_level()) ob_end_clean();

// Initialize cURL for streaming
$ch = curl_init($OPENROUTER_API_URL);
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => $payload,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'Authorization: Bearer ' . $OPENROUTER_API_KEY,
        'HTTP-Referer: http://localhost:5173',
        'X-Title: ThinkRiot Debate'
    ],
    CURLOPT_RETURNTRANSFER => false,
    CURLOPT_TIMEOUT => 120,
    CURLOPT_SSL_VERIFYPEER => true,
    CURLOPT_SSL_VERIFYHOST => 2,
    CURLOPT_WRITEFUNCTION => function ($ch, $data) {
        echo $data;
        if (ob_get_level() > 0) ob_flush();
        flush();
        return strlen($data);
    }
]);

// Try to use a CA bundle if available, otherwise fall back to skip for dev
$caBundlePaths = [
    __DIR__ . '/cacert.pem',
    'C:/php/extras/ssl/cacert.pem',
    'C:/Windows/System32/curl-ca-bundle.crt',
];

$caFound = false;
foreach ($caBundlePaths as $caPath) {
    if (file_exists($caPath)) {
        curl_setopt($ch, CURLOPT_CAINFO, $caPath);
        $caFound = true;
        break;
    }
}

// If no CA bundle found, disable SSL verification (dev only!)
if (!$caFound) {
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, 0);
}

$result = curl_exec($ch);

if (curl_errno($ch)) {
    $error = curl_error($ch);
    $errno = curl_errno($ch);
    echo json_encode([
        'error' => 'Failed to connect to OpenRouter: ' . $error,
        'errno' => $errno
    ]);
}

$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode !== 200 && !$result) {
    echo json_encode(['error' => 'OpenRouter API returned status ' . $httpCode]);
}
