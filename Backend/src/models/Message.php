<?php
class Message {
    private PDO $db;

    public function __construct() {
        $this->db = Database::connect();
    }

    // Create first message row for a user
    public function create(int $debateId, int $senderId, string $content): array {
        // Check if row already exists for this user in this debate
        $existing = $this->findByDebateAndUser($debateId, $senderId);

        if ($existing) {
            // Append new turn to existing content
            return $this->appendTurn($existing['message_id'], $content);
        }

        // First turn — create new row
        $stmt = $this->db->prepare(
            "INSERT INTO debate_messages (debate_id, sender_id, content, turn_count)
             VALUES (:debate_id, :sender_id, :content, 1)
             RETURNING *"
        );
        $stmt->execute([
            'debate_id' => $debateId,
            'sender_id' => $senderId,
            'content'   => $content
        ]);
        return $stmt->fetch();
    }

    // Append new turn to existing row
    private function appendTurn(int $messageId, string $newContent): array {
        $stmt = $this->db->prepare(
            "UPDATE debate_messages
             SET content    = content || '\n\n' || :new_content,
                 turn_count = turn_count + 1
             WHERE message_id = :message_id
             RETURNING *"
        );
        $stmt->execute([
            'new_content' => $newContent,
            'message_id'  => $messageId
        ]);
        return $stmt->fetch();
    }

    // Find existing row for a user in a debate
    public function findByDebateAndUser(int $debateId, int $senderId): array|false {
        $stmt = $this->db->prepare(
            "SELECT * FROM debate_messages
             WHERE debate_id = :debate_id AND sender_id = :sender_id"
        );
        $stmt->execute([
            'debate_id' => $debateId,
            'sender_id' => $senderId
        ]);
        return $stmt->fetch();
    }

    // Create or append AI message
  public function createAIMessage(int $debateId, string $content): array {
    $aiUserId = (int) $_ENV['AI_USER_ID'];

    $stmt = $this->db->prepare(
        "SELECT * FROM debate_messages
         WHERE debate_id = :debate_id AND sender_id = :ai_user_id"
    );
    $stmt->execute([
        'debate_id'  => $debateId,
        'ai_user_id' => $aiUserId
    ]);
    $existing = $stmt->fetch();

    if ($existing) {
        return $this->appendTurn($existing['message_id'], $content);
    }

    $stmt = $this->db->prepare(
        "INSERT INTO debate_messages (debate_id, sender_id, content, is_ai, turn_count)
         VALUES (:debate_id, :sender_id, :content, TRUE, 1)
         RETURNING *"
    );
    $stmt->execute([
        'debate_id' => $debateId,
        'sender_id' => $aiUserId,
        'content'   => $content
    ]);
    return $stmt->fetch();
}

    // Get all messages of a debate
    public function getByDebate(int $debateId): array {
        $stmt = $this->db->prepare(
            "SELECT dm.*,
                    COALESCE(u.name, 'AI Opponent') as sender_name
             FROM debate_messages dm
             LEFT JOIN users u ON dm.sender_id = u.id
             WHERE dm.debate_id = :debate_id
             ORDER BY dm.created_at ASC"
        );
        $stmt->execute(['debate_id' => $debateId]);
        return $stmt->fetchAll();
    }

    // Get history for AI opponent
    public function getHistoryForAI(int $debateId): array {
        $stmt = $this->db->prepare(
            "SELECT content, is_ai FROM debate_messages
             WHERE debate_id = :debate_id
             ORDER BY created_at ASC"
        );
        $stmt->execute(['debate_id' => $debateId]);
        return $stmt->fetchAll();
    }

    // Count messages in a debate
    public function countByDebate(int $debateId): int {
        $stmt = $this->db->prepare(
            "SELECT COUNT(*) FROM debate_messages
             WHERE debate_id = :debate_id"
        );
        $stmt->execute(['debate_id' => $debateId]);
        return (int) $stmt->fetchColumn();
    }
}
