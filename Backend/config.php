<?php
/**
 * Load environment variables from .env file
 */
function load_env($filePath) {
    if (!file_exists($filePath)) return [];
    $env = [];
    $lines = file($filePath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $line = trim($line);
        if (empty($line) || strpos($line, '#') === 0) continue;
        $parts = explode('=', $line, 2);
        if (count($parts) === 2) {
            $key = trim($parts[0]);
            // Remove UTF-8 BOM if present
            if (substr($key, 0, 3) === "\xEF\xBB\xBF") $key = substr($key, 3);
            $val = trim($parts[1]);
            $val = trim($val, "\"'");
            $env[$key] = $val;
        }
    }
    return $env;
}

$env = load_env(__DIR__ . '/../Frontend/.env');

// CORS headers for Vite dev server
header("Access-Control-Allow-Origin: *"); // Standardize to allow all for dev
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, HTTP-Referer, X-Title");
header("Content-Type: application/json");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Neon Database Configuration
$NEON_HOST     = "ep-damp-mouse-ajp2aift-pooler.c-3.us-east-2.aws.neon.tech";
$NEON_DATABASE = "ThinkRiot";
$NEON_USER     = "neondb_owner";
$NEON_PASSWORD  = "npg_zDOeqcfBWa17";

/**
 * Execute a SQL query against Neon's serverless SQL-over-HTTP API.
 * No pdo_pgsql extension required — uses curl + HTTPS.
 *
 * @param string $sql   The SQL statement (use $1, $2, ... for params)
 * @param array  $params Positional parameter values
 * @return array Decoded JSON response with "rows", "fields", etc.
 */
function neon_query(string $sql, array $params = []): array {
    global $NEON_HOST, $NEON_DATABASE, $NEON_USER, $NEON_PASSWORD;

    $url = "https://{$NEON_HOST}/sql";

    $body = json_encode([
        "query"  => $sql,
        "params" => $params,
    ]);

    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => $body,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER     => [
            "Content-Type: application/json",
            "Neon-Connection-String: postgresql://{$NEON_USER}:{$NEON_PASSWORD}@{$NEON_HOST}/{$NEON_DATABASE}?sslmode=require",
        ],
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => 0,
    ]);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error    = curl_error($ch);
    unset($ch);

    if ($error) {
        throw new Exception("Curl error: " . $error);
    }

    $decoded = json_decode($response, true);

    if ($httpCode >= 400) {
        $msg = $decoded['message'] ?? $decoded['error'] ?? $response;
        throw new Exception("Neon API error ({$httpCode}): " . $msg);
    }

    return $decoded;
}

// Auto-create users table on first load
try {
    neon_query("
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            full_name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            username VARCHAR(100) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            exp INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ");
} catch (Exception $e) {
    // Table likely already exists — log and continue
    error_log("Table creation note: " . $e->getMessage());
}
