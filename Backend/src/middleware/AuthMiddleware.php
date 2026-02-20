<?php
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class AuthMiddleware {
    public static function verify(): array {
        $headers = getallheaders();

        if (!isset($headers['Authorization'])) {
            Response::error('Authorization header missing', 401);
        }

        $authHeader = $headers['Authorization'];
        $token      = str_replace('Bearer ', '', $authHeader);

        try {
            $decoded = JWT::decode($token, new Key($_ENV['JWT_SECRET'], 'HS256'));
            return (array) $decoded;
        } catch (Exception $e) {
            Response::error('Invalid or expired token', 401);
        }
    }
}