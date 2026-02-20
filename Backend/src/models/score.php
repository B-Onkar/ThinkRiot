<?php
class Score {
    private PDO $db;

    public function __construct() {
        $this->db = Database::connect();
    }

    public function save(int $debateId, int $userId, array $scores): array {
        // Check if score already exists
        $existing = $this->findByDebateAndUser($debateId, $userId);
        if ($existing) {
            return $existing;
        }

        $total = ($scores['logic_score'] +
                  $scores['evidence_score'] +
                  $scores['emotion_score'] +
                  $scores['persuasiveness_score'] +
                  $scores['consistency_score']) / 5;

        $stmt = $this->db->prepare(
            "INSERT INTO debate_scores 
                (debate_id, user_id, logic_score, evidence_score, emotion_score,
                 persuasiveness_score, consistency_score, fallacy_count, total_score)
             VALUES 
                (:debate_id, :user_id, :logic_score, :evidence_score, :emotion_score,
                 :persuasiveness_score, :consistency_score, :fallacy_count, :total_score)
             RETURNING *"
        );

        $stmt->execute([
            'debate_id'            => $debateId,
            'user_id'              => $userId,
            'logic_score'          => $scores['logic_score'],
            'evidence_score'       => $scores['evidence_score'],
            'emotion_score'        => $scores['emotion_score'],
            'persuasiveness_score' => $scores['persuasiveness_score'],
            'consistency_score'    => $scores['consistency_score'],
            'fallacy_count'        => $scores['fallacy_count'] ?? 0,
            'total_score'          => $total
        ]);

        return $stmt->fetch();
    }

    public function findByDebateAndUser(int $debateId, int $userId): array|false {
        $stmt = $this->db->prepare(
            "SELECT * FROM debate_scores 
             WHERE debate_id = :debate_id AND user_id = :user_id"
        );
        $stmt->execute([
            'debate_id' => $debateId,
            'user_id'   => $userId
        ]);
        return $stmt->fetch();
    }

    public function getByDebate(int $debateId): array {
        $stmt = $this->db->prepare(
            "SELECT ds.*, u.name as user_name
             FROM debate_scores ds
             JOIN users u ON ds.user_id = u.id
             WHERE ds.debate_id = :debate_id
             ORDER BY ds.total_score DESC"
        );
        $stmt->execute(['debate_id' => $debateId]);
        return $stmt->fetchAll();
    }

    public function awardXP(int $userId, int $xp): void {
        $stmt = $this->db->prepare(
            "UPDATE users 
             SET xp = xp + :xp,
                 level = CASE 
                    WHEN (xp + :xp) >= 1000 THEN 5
                    WHEN (xp + :xp) >= 500  THEN 4
                    WHEN (xp + :xp) >= 250  THEN 3
                    WHEN (xp + :xp) >= 100  THEN 2
                    ELSE 1
                 END
             WHERE id = :user_id"
        );
        $stmt->execute(['xp' => $xp, 'user_id' => $userId]);
    }
}