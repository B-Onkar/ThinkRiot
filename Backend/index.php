<?php
declare(strict_types=1);

require_once __DIR__ . '/vendor/autoload.php';

// Load environment variables
$dotenv = Dotenv\Dotenv::createImmutable(__DIR__);
$dotenv->load();

// Load core files
require_once __DIR__ . '/src/helpers/Response.php';
require_once __DIR__ . '/src/middleware/CorsMiddleware.php';
require_once __DIR__ . '/config/database.php';

// Handle preflight OPTIONS request from React
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Load routes
require_once __DIR__ . '/routes/api.php';