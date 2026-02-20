<?php
require_once __DIR__ . '/../models/Debate.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class DebateController {
    private Debate $debateModel;

    public function __construct() {
        $this->debateModel = new Debate();
    }

    // POST /api/debates
    // POST /api/debates
public function create(): void {
    $tokenData = AuthMiddleware::verify();
    $userId    = $tokenData['sub'];

    $raw  = file_get_contents('php://input');
    $raw  = trim(preg_replace('/^Body:\s*/i', '', $raw));
    $data = json_decode($raw, true);

    if (empty($data['topic'])) {
        Response::error('Topic is required', 422);
    }
    if (empty($data['category'])) {
        Response::error('Category is required', 422);
    }

    // Check if user wants to debate AI
    $isAiDebate = isset($data['is_ai_debate']) && $data['is_ai_debate'] === true;

    $debate = $this->debateModel->create($userId, $data['topic'], $data['category'], $isAiDebate);

    Response::success([
        'debate'       => $debate,
        'participants' => $this->debateModel->getParticipants($debate['debate_id']),
        'mode'         => $isAiDebate ? 'user_vs_ai' : 'user_vs_user'
    ], $isAiDebate ? 'AI Debate started!' : 'Debate created successfully', 201);
}   
    // GET /api/debates
    public function getAll(): void {
        AuthMiddleware::verify();

        $debates = $this->debateModel->getAll();

        Response::success([
            'debates' => $debates,
            'count'   => count($debates)
        ], 'Debates fetched successfully');
    }

    // GET /api/debates/{id}
    public function getOne(int $debateId): void {
        AuthMiddleware::verify();

        $debate = $this->debateModel->findById($debateId);

        if (!$debate) {
            Response::error('Debate not found', 404);
        }

        $participants = $this->debateModel->getParticipants($debateId);

        Response::success([
            'debate'       => $debate,
            'participants' => $participants
        ], 'Debate fetched successfully');
    }

    // PUT /api/debates/{id}/join
    public function join(int $debateId): void {
        $tokenData = AuthMiddleware::verify();
        $userId    = $tokenData['sub'];

        $debate = $this->debateModel->findById($debateId);

        if (!$debate) {
            Response::error('Debate not found', 404);
        }

        if ($debate['status'] !== 'waiting') {
            Response::error('Debate is no longer available to join', 400);
        }

        if ($this->debateModel->isParticipant($userId, $debateId)) {
            Response::error('You are already in this debate', 409);
        }

        if ($debate['participant_count'] >= 2) {
            Response::error('Debate is already full', 400);
        }

        $this->debateModel->join($userId, $debateId);

        $updatedDebate = $this->debateModel->findById($debateId);
        $participants  = $this->debateModel->getParticipants($debateId);

        Response::success([
            'debate'       => $updatedDebate,
            'participants' => $participants
        ], 'Joined debate successfully');
    }

    // PUT /api/debates/{id}/end
    public function end(int $debateId): void {
        $tokenData = AuthMiddleware::verify();
        $userId    = $tokenData['sub'];

        $debate = $this->debateModel->findById($debateId);

        if (!$debate) {
            Response::error('Debate not found', 404);
        }

        if (!$this->debateModel->isParticipant($userId, $debateId)) {
            Response::error('You are not a participant of this debate', 403);
        }

        if ($debate['status'] === 'completed') {
            Response::error('Debate is already ended', 400);
        }

        $this->debateModel->end($debateId);

        Response::success(null, 'Debate ended successfully');
    }

    // GET /api/debates/my
    public function getMyDebates(): void {
        $tokenData = AuthMiddleware::verify();
        $userId    = $tokenData['sub'];

        $debates = $this->debateModel->getByUser($userId);

        Response::success([
            'debates' => $debates,
            'count'   => count($debates)
        ], 'Your debates fetched successfully');
    }
}