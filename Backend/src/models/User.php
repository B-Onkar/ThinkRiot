<?php
class User {
    private PDO $db;

    public function __construct() {
        $this->db = Database::connect();
    }

    public function findByEmail(string $email): array|false {
        $stmt = $this->db->prepare(
            "SELECT * FROM users WHERE email = :email"
        );
        $stmt->execute(['email' => $email]);
        return $stmt->fetch();
    }

    public function findById(int $id): array|false {
        $stmt = $this->db->prepare(
            "SELECT id, name, email, level, xp, created_at 
             FROM users WHERE id = :id"
        );
        $stmt->execute(['id' => $id]);
        return $stmt->fetch();
    }

    public function create(string $name, string $email, string $password): int {
        $stmt = $this->db->prepare(
            "INSERT INTO users (name, email, password) 
             VALUES (:name, :email, :password) 
             RETURNING id"
        );
        $stmt->execute([
            'name'     => $name,
            'email'    => $email,
            'password' => password_hash($password, PASSWORD_BCRYPT)
        ]);
        return (int) $stmt->fetchColumn();
    }

    public function saveRefreshToken(int $userId, string $token, string $expiresAt): void {
        $stmt = $this->db->prepare(
            "INSERT INTO refresh_tokens (user_id, token, expires_at) 
             VALUES (:user_id, :token, :expires_at)"
        );
        $stmt->execute([
            'user_id'    => $userId,
            'token'      => $token,
            'expires_at' => $expiresAt
        ]);
    }

    public function findRefreshToken(string $token): array|false {
        $stmt = $this->db->prepare(
            "SELECT * FROM refresh_tokens 
             WHERE token = :token AND expires_at > NOW()"
        );
        $stmt->execute(['token' => $token]);
        return $stmt->fetch();
    }

    public function deleteRefreshToken(string $token): void {
        $stmt = $this->db->prepare(
            "DELETE FROM refresh_tokens WHERE token = :token"
        );
        $stmt->execute(['token' => $token]);
    }
    public function update(int $userId, array $data): bool {
    // Only allow these fields to be updated
    $allowedFields = ['name'];
    $fields        = [];
    $params        = ['id' => $userId];

    foreach ($data as $key => $value) {
        if (in_array($key, $allowedFields)) {
            $fields[] = "$key = :$key";
            $params[$key] = $value;
        }
    }

    if (empty($fields)) {
        Response::error('No valid fields to update', 422);
    }

    $sql  = "UPDATE users SET " . implode(', ', $fields) . " WHERE id = :id";
    $stmt = $this->db->prepare($sql);
    return $stmt->execute($params);
}
}