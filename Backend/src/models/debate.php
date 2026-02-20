<?php
class Debate {
    private PDO $db;

    public function __construct() {
        $this->db = Database::connect();
    }

    // Create a new debate
    public function create(int $userId, string $topic, string $category, bool $isAiDebate = false): array {
    $stmt = $this->db->prepare(
        "INSERT INTO debates (topic, category, status, is_ai_debate) 
         VALUES (:topic, :category, :status, :is_ai_debate) 
         RETURNING *"
    );

    // If AI debate, start immediately as active
    $status = $isAiDebate ? 'active' : 'waiting';

    $stmt->execute([
        'topic'        => $topic,
        'category'     => $category,
        'status'       => $status,
        'is_ai_debate' => $isAiDebate ? 'true' : 'false'
    ]);
    $debate = $stmt->fetch();

    // Add creator as first participant
    $this->addParticipant($userId, $debate['debate_id'], 'for');

    return $debate;
}

    // Get all waiting debates
    public function getAll(): array {
        $stmt = $this->db->prepare(
            "SELECT d.*, 
                    COUNT(dp.user_id) as participant_count
             FROM debates d
             LEFT JOIN debate_participants dp ON d.debate_id = dp.debate_id
             WHERE d.status = 'waiting'
             GROUP BY d.debate_id
             ORDER BY d.created_at DESC"
        );
        $stmt->execute();
        return $stmt->fetchAll();
    }

    // Get single debate by ID
    public function findById(int $debateId): array|false {
        $stmt = $this->db->prepare(
            "SELECT d.*, 
                    COUNT(dp.user_id) as participant_count
             FROM debates d
             LEFT JOIN debate_participants dp ON d.debate_id = dp.debate_id
             WHERE d.debate_id = :debate_id
             GROUP BY d.debate_id"
        );
        $stmt->execute(['debate_id' => $debateId]);
        return $stmt->fetch();
    }

    // Add participant to debate
    public function addParticipant(int $userId, int $debateId, string $side): void {
        $stmt = $this->db->prepare(
            "INSERT INTO debate_participants (user_id, debate_id, side)
             VALUES (:user_id, :debate_id, :side)"
        );
        $stmt->execute([
            'user_id'  => $userId,
            'debate_id' => $debateId,
            'side'     => $side
        ]);
    }

    // Check if user is already in debate
    public function isParticipant(int $userId, int $debateId): bool {
        $stmt = $this->db->prepare(
            "SELECT id FROM debate_participants 
             WHERE user_id = :user_id AND debate_id = :debate_id"
        );
        $stmt->execute([
            'user_id'   => $userId,
            'debate_id' => $debateId
        ]);
        return $stmt->fetch() !== false;
    }

    // Get participants of a debate
    public function getParticipants(int $debateId): array {
        $stmt = $this->db->prepare(
            "SELECT u.id, u.name, u.email, u.level, u.xp, dp.side, dp.joined_at
             FROM debate_participants dp
             JOIN users u ON dp.user_id = u.id
             WHERE dp.debate_id = :debate_id"
        );
        $stmt->execute(['debate_id' => $debateId]);
        return $stmt->fetchAll();
    }

    // Join a debate
    public function join(int $userId, int $debateId): void {
        // Set debate status to active
        $stmt = $this->db->prepare(
            "UPDATE debates 
             SET status = 'active', started_at = NOW()
             WHERE debate_id = :debate_id"
        );
        $stmt->execute(['debate_id' => $debateId]);

        // Add as second participant on against side
        $this->addParticipant($userId, $debateId, 'against');
    }

    // End a debate
    public function end(int $debateId): void {
        $stmt = $this->db->prepare(
            "UPDATE debates 
             SET status = 'completed', ended_at = NOW()
             WHERE debate_id = :debate_id"
        );
        $stmt->execute(['debate_id' => $debateId]);
    }

    // Get debates by user
    public function getByUser(int $userId): array {
        $stmt = $this->db->prepare(
            "SELECT d.* FROM debates d
             JOIN debate_participants dp ON d.debate_id = dp.debate_id
             WHERE dp.user_id = :user_id
             ORDER BY d.created_at DESC"
        );
        $stmt->execute(['user_id' => $userId]);
        return $stmt->fetchAll();
    }
}