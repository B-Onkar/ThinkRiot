<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, HTTP-Referer, X-Title");
header("Content-Type: text/event-stream");
header("Cache-Control: no-cache");

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit();
}

// OpenRouter API config
$envFilePath = __DIR__ . '/../Frontend/.env';
$envVars = [];

error_log("ENV PATH: " . $envFilePath); //my
error_log("FILE EXISTS: " . (file_exists($envFilePath) ? "YES" : "NO")); //my

if (file_exists($envFilePath)) {
    $lines = file($envFilePath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $line = trim($line);
        if (empty($line) || strpos($line, '#') === 0) continue;
        $parts = explode('=', $line, 2);
        if (count($parts) === 2) {
            $key = trim($parts[0]);
            $key = str_replace("\r", '', $key); //my
            // Remove UTF-8 BOM if present
            if (substr($key, 0, 3) === "\xEF\xBB\xBF") {
                $key = substr($key, 3);
            }
            // Strip possible quotes
            $val = trim($parts[1]);
            $val = trim($val, "\"'");
            $envVars[$key] = $val;
        }
    }
} else {
    error_log("OpenRouter Chat Error: Could not find .env file at $envFilePath");
}

error_log("PARSED ENV:"); //my
error_log(print_r($envVars, true)); //my

$API_KEYS = [
    $envVars['VITE_OPENROUTER_API_KEY_1'] ?? '',
    $envVars['VITE_OPENROUTER_API_KEY_2'] ?? '',
    $envVars['VITE_OPENROUTER_API_KEY_3'] ?? '',
    $envVars['VITE_OPENROUTER_API_KEY_4'] ?? '',
    $envVars['VITE_OPENROUTER_API_KEY_5'] ?? '',
    $envVars['VITE_OPENROUTER_API_KEY_6'] ?? '',
    $envVars['VITE_OPENROUTER_API_KEY_7'] ?? '',
    $envVars['VITE_OPENROUTER_API_KEY_8'] ?? '',
    $envVars['VITE_OPENROUTER_API_KEY_9'] ?? '',
    $envVars['VITE_OPENROUTER_API_KEY_10'] ?? '',
];

$MODELS = [
    'tencent/hy3-preview:free',
    'inclusionai/ling-2.6-flash:free',
    'baidu/qianfan-ocr-fast:free',
    'google/gemma-4-26b-a4b-it:free',
    'google/gemma-4-31b-it:free',
    'google/lyria-3-pro-preview',
    'google/lyria-3-clip-preview',
    'nvidia/nemotron-3-super-120b-a12b:free',
    'nvidia/nemotron-nano-9b-v2:free',
    'minimax/minimax-m2.5:free',
    'liquid/lfm-2.5-1.2b-thinking:free',
    'qwen/qwen3-next-80b-a3b-instruct:free',
    'qwen/qwen3-coder:free',
    'openai/gpt-oss-120b:free',
    'openai/gpt-oss-20b:free',
    'z-ai/glm-4.5-air:free',
    'cognitivecomputations/dolphin-mistral-24b-venice-edition:free',
    'meta-llama/llama-3.3-70b-instruct:free',
    'meta-llama/llama-3.2-3b-instruct:free',
    'nousresearch/hermes-3-llama-3.1-405b:free',
];

$OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

require_once __DIR__ . '/config.php';

// Parse request body
$input = json_decode(file_get_contents('php://input'), true);
if (!$input || !isset($input['messages'])) {
    http_response_code(400);
    exit();
}

// Verify session token
$headers = getallheaders();
$authHeader = $headers['Authorization'] ?? '';
$sessionToken = str_replace('Bearer ', '', $authHeader);

if (empty($sessionToken)) {
    error_log("OpenRouter Chat Error: Missing session token.");
    http_response_code(401);
    exit();
}

try {
    $result = neon_query(
        "SELECT id FROM users WHERE session_token = $1",
        [$sessionToken]
    );
    if (empty($result['rows'])) {
        error_log("OpenRouter Chat Error: Invalid session token.");
        http_response_code(401);
        exit();
    }
} catch (Exception $e) {
    error_log("OpenRouter Chat Error: " . $e->getMessage());
    http_response_code(500);
    exit();
}

$model = $input['model'] ?? 'openai/gpt-oss-20b:free';
$messages = $input['messages'];

// Map model to a key (1 key for 2 models)
$modelIndex = array_search($model, $MODELS);
if ($modelIndex === false) {
    $modelIndex = 0; // fallback
}

$keyIndex = floor($modelIndex / 2);
$OPENROUTER_API_KEY = trim($API_KEYS[$keyIndex]);

if (empty($OPENROUTER_API_KEY)) {
    error_log("OpenRouter Chat Error: API Key for index $keyIndex is EMPTY! Check if .env is being parsed correctly.");
    echo "data: [DONE]\n\n";
    exit();
}

// Rate Limit logic: max 15 requests per minute per key
$rateLimitFile = __DIR__ . '/rate_limits.json';
$fp = fopen($rateLimitFile, 'c+');
if ($fp) {
    if (flock($fp, LOCK_EX)) {
        $limits = [];
        $content = stream_get_contents($fp);
        if (!empty($content)) {
            $limits = json_decode($content, true) ?: [];
        }
        
        $currentMinute = date('Y-m-d H:i');
        
        if (!isset($limits[$OPENROUTER_API_KEY])) {
            $limits[$OPENROUTER_API_KEY] = ['minute' => $currentMinute, 'count' => 0];
        }
        
        if ($limits[$OPENROUTER_API_KEY]['minute'] !== $currentMinute) {
            $limits[$OPENROUTER_API_KEY] = ['minute' => $currentMinute, 'count' => 1];
        } else {
            $limits[$OPENROUTER_API_KEY]['count']++;
        }
        
        $isRateLimited = $limits[$OPENROUTER_API_KEY]['count'] > 15;
        
        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, json_encode($limits));
        flock($fp, LOCK_UN);
    }
    fclose($fp);
} else {
    $isRateLimited = false; // Fallback if file cannot be opened
    error_log("OpenRouter Chat Error: Cannot open rate_limits.json for writing.");
}

if ($isRateLimited) {
    error_log("Rate limit exceeded for key index $keyIndex ($model)");
    // Return empty response so client doesn't see the error
    echo "data: [DONE]\n\n";
    exit();
}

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
        // Output directly without sending errors
        if (strpos($data, 'error') !== false && strpos($data, 'data: ') === false) {
            error_log("OpenRouter API Error: " . $data);
            // Dont send the error string to the client
            echo "data: [DONE]\n\n";
            return strlen($data);
        }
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
    error_log('Failed to connect to OpenRouter: ' . curl_error($ch));
}

curl_close($ch);
