<?php
require_once __DIR__ . '/../models/Message.php';
require_once __DIR__ . '/../models/Debate.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../services/AIOpponentService.php';

class MessageController {
    private Message          $messageModel;
    private Debate           $debateModel;
    private AIOpponentService $aiOpponent;

    public function __construct() {
        $this->messageModel = new Message();
        $this->debateModel  = new Debate();
        $this->aiOpponent   = new AIOpponentService();
    }

    public function send(int $debateId): void {
        $tokenData = AuthMiddleware::verify();
        $userId    = $tokenData['sub'];

        $debate = $this->debateModel->findById($debateId);
        if (!$debate) {
            Response::error('Debate not found', 404);
        }

        if ($debate['status'] !== 'active') {
            Response::error('Debate is not active', 400);
        }

        if (!$this->debateModel->isParticipant($userId, $debateId)) {
            Response::error('You are not a participant of this debate', 403);
        }

        $raw     = file_get_contents('php://input');
        $raw     = trim(preg_replace('/^Body:\s*/i', '', $raw));
        $data    = json_decode($raw, true);

        if (empty($data['content'])) {
            Response::error('Message content is required', 422);
        }

        // Save user message
        $userMessage = $this->messageModel->create($debateId, $userId, $data['content']);

        $aiMessage = null;

        // If AI debate, generate AI response automatically
        if ($debate['is_ai_debate']) {
            $history     = $this->messageModel->getHistoryForAI($debateId);
            $aiResponse  = $this->aiOpponent->generateResponse(
                $debate['topic'],
                $data['content'],
                $history
            );
            $aiMessage = $this->messageModel->createAIMessage($debateId, $aiResponse);
        }

        Response::success([
            'user_message' => $userMessage,
            'ai_response'  => $aiMessage
        ], 'Message sent successfully', 201);
    }

    public function getMessages(int $debateId): void {
        AuthMiddleware::verify();

        $debate = $this->debateModel->findById($debateId);
        if (!$debate) {
            Response::error('Debate not found', 404);
        }

        $messages = $this->messageModel->getByDebate($debateId);
        $count    = $this->messageModel->countByDebate($debateId);

        Response::success([
            'debate_id'    => $debateId,
            'is_ai_debate' => $debate['is_ai_debate'],
            'messages'     => $messages,
            'count'        => $count
        ], 'Messages fetched successfully');
    }
}
