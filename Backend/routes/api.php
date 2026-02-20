<?php
require_once __DIR__ . '/../src/controllers/AuthController.php';
require_once __DIR__ . '/../src/controllers/UserController.php';
require_once __DIR__ . '/../src/controllers/DebateController.php';
require_once __DIR__ . '/../src/controllers/MessageController.php';
require_once __DIR__ . '/../src/controllers/ScoreController.php';

$method = $_SERVER['REQUEST_METHOD'];
$uri    = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$uri    = rtrim($uri, '/');

$auth    = new AuthController();
$user    = new UserController();
$debate  = new DebateController();
$message = new MessageController();
$score = new ScoreController();

// ─── AUTH ROUTES ─────────────────────────────────────────
if ($uri === '/api/auth/register' && $method === 'POST') {
    $auth->register();

} elseif ($uri === '/api/auth/login' && $method === 'POST') {
    $auth->login();

} elseif ($uri === '/api/auth/logout' && $method === 'POST') {
    $auth->logout();

} elseif ($uri === '/api/auth/refresh' && $method === 'POST') {
    $auth->refresh();

// ─── USER ROUTES ─────────────────────────────────────────
} elseif ($uri === '/api/user/profile' && $method === 'GET') {
    $user->getProfile();

} elseif ($uri === '/api/user/update' && $method === 'PUT') {
    $user->updateProfile();

// ─── DEBATE ROUTES ───────────────────────────────────────
} elseif ($uri === '/api/debates' && $method === 'POST') {
    $debate->create();

} elseif ($uri === '/api/debates' && $method === 'GET') {
    $debate->getAll();

} elseif ($uri === '/api/debates/my' && $method === 'GET') {
    $debate->getMyDebates();

} elseif (preg_match('/^\/api\/debates\/(\d+)$/', $uri, $matches) && $method === 'GET') {
    $debate->getOne((int)$matches[1]);

} elseif (preg_match('/^\/api\/debates\/(\d+)\/join$/', $uri, $matches) && $method === 'PUT') {
    $debate->join((int)$matches[1]);

} elseif (preg_match('/^\/api\/debates\/(\d+)\/end$/', $uri, $matches) && $method === 'PUT') {
    $debate->end((int)$matches[1]);

// ─── MESSAGE ROUTES ──────────────────────────────────────
} elseif (preg_match('/^\/api\/debates\/(\d+)\/messages$/', $uri, $matches) && $method === 'POST') {
    $message->send((int)$matches[1]);

} elseif (preg_match('/^\/api\/debates\/(\d+)\/messages$/', $uri, $matches) && $method === 'GET') {
    $message->getMessages((int)$matches[1]);

}
// ─── SCORE ROUTES ────────────────────────────────────────
 elseif (preg_match('/^\/api\/debates\/(\d+)\/analyze$/', $uri, $matches) && $method === 'POST') {
    $score->analyze((int)$matches[1]);

} elseif (preg_match('/^\/api\/debates\/(\d+)\/scores$/', $uri, $matches) && $method === 'GET') {
    $score->getScores((int)$matches[1]);
}
else {
    Response::error('Route not found — URI: ' . $uri . ' METHOD: ' . $method, 404);
}
