<?php
require_once __DIR__ . '/../models/Score.php';
require_once __DIR__ . '/../models/Message.php';
require_once __DIR__ . '/../models/Debate.php';
require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../services/GeminiService.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class ScoreController {
    private Score         $scoreModel;
    private Message       $messageModel;
    private Debate        $debateModel;
    private User          $userModel;
    private GeminiService $gemini;

    public function __construct() {
        $this->scoreModel   = new Score();
        $this->messageModel = new Message();
        $this->debateModel  = new Debate();
        $this->userModel    = new User();
        $this->gemini       = new GeminiService();
    }

    // POST /api/debates/{id}/analyze
    public function analyze(int $debateId): void {
        $tokenData = AuthMiddleware::verify();
        $userId    = $tokenData['sub'];

        // Check debate exists
        $debate = $this->debateModel->findById($debateId);
        if (!$debate) {
            Response::error('Debate not found', 404);
        }

        // Check user is participant
        if (!$this->debateModel->isParticipant($userId, $debateId)) {
            Response::error('You are not a participant of this debate', 403);
        }

        // Get all messages
        $messages = $this->messageModel->getByDebate($debateId);
        if (empty($messages)) {
            Response::error('No messages found in this debate', 400);
        }

        // Call Gemini API
        $analysis = $this->gemini->analyzeDebate($messages, $debate['topic']);

        // Save scores for each participant
        $savedScores = [];
        $participants = $this->debateModel->getParticipants($debateId);

        foreach ($analysis['participants'] as $participantScore) {
            // Match participant by name
            foreach ($participants as $participant) {
                if (stripos($participant['name'], $participantScore['name']) !== false ||
                    stripos($participantScore['name'], $participant['name']) !== false) {

                    // Save score
                    $saved = $this->scoreModel->save(
                        $debateId,
                        $participant['id'],
                        $participantScore
                    );

                    // Award XP based on total score
                    $xp = (int) round($participantScore['total_score'] * 10);
                    $this->scoreModel->awardXP($participant['id'], $xp);

                    $savedScores[] = array_merge($saved, [
                        'user_name'        => $participant['name'],
                        'xp_awarded'       => $xp,
                        'strengths'        => $participantScore['strengths'],
                        'weaknesses'       => $participantScore['weaknesses'],
                        'overall_feedback' => $participantScore['overall_feedback']
                    ]);
                    break;
                }
            }
        }

        // End debate after analysis
        $this->debateModel->end($debateId);

        Response::success([
            'scores'         => $savedScores,
            'winner'         => $analysis['winner'],
            'debate_summary' => $analysis['debate_summary']
        ], 'Debate analyzed successfully');
    }

    // GET /api/debates/{id}/scores
    public function getScores(int $debateId): void {
        AuthMiddleware::verify();

        $debate = $this->debateModel->findById($debateId);
        if (!$debate) {
            Response::error('Debate not found', 404);
        }

        $scores = $this->scoreModel->getByDebate($debateId);

        Response::success([
            'debate_id' => $debateId,
            'topic'     => $debate['topic'],
            'scores'    => $scores
        ], 'Scores fetched successfully');
    }
}