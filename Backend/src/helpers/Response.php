<?php
class Response {
    public static function success($data = null, string $message = 'Success', int $code = 200): void {
        http_response_code($code);
        header('Content-Type: application/json');
        echo json_encode([
            'status'  => 'success',
            'message' => $message,
            'data'    => $data
        ]);
        exit();
    }

    public static function error(string $message = 'Error', int $code = 400, $errors = null): void {
        http_response_code($code);
        header('Content-Type: application/json');
        echo json_encode([
            'status'  => 'error',
            'message' => $message,
            'errors'  => $errors
        ]);
        exit();
    }
}