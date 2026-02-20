<?php
class AIOpponentService {
    private string $apiKey;
    private string $apiUrl;

    public function __construct() {
        $this->apiKey = $_ENV['GROQ_API_KEY'];
        $this->apiUrl = $_ENV['GROQ_URL'];
    }

    public function generateResponse(string $topic, string $userArgument, array $history): string {
        $prompt = $this->buildPrompt($topic, $userArgument, $history);
        $response = $this->callGroq($prompt);
        return $this->parseResponse($response);
    }

    private function buildPrompt(string $topic, string $userArgument, array $history): string {
        // Build conversation history
        $historyText = '';
        foreach ($history as $msg) {
            $role = $msg['is_ai'] ? 'You (AI)' : 'Opponent';
            $historyText .= "$role: {$msg['content']}\n";
        }

        return "You are an expert debate opponent arguing AGAINST the following topic: \"$topic\"

Previous conversation:
$historyText

Your opponent just said:
\"$userArgument\"

Respond with a strong, logical counter-argument in 2-3 sentences. Be concise, persuasive and use evidence where possible. Do not repeat previous arguments. Respond only with your argument, no extra text.";
    }

    private function callGroq(string $prompt): string {
        $payload = json_encode([
            'model'    => 'llama-3.3-70b-versatile',
            'messages' => [
                [
                    'role'    => 'system',
                    'content' => 'You are an expert debate opponent. Give concise, powerful counter-arguments.'
                ],
                [
                    'role'    => 'user',
                    'content' => $prompt
                ]
            ],
            'temperature' => 0.7,
            'max_tokens'  => 300
        ]);

        $ch = curl_init($this->apiUrl);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => $payload,
            CURLOPT_HTTPHEADER     => [
                'Content-Type: application/json',
                'Authorization: Bearer ' . $this->apiKey
            ],
            CURLOPT_SSL_VERIFYPEER => false,
            CURLOPT_SSL_VERIFYHOST => false,
        ]);

        $response = curl_exec($ch);
        $error    = curl_error($ch);

        if ($error) {
            return 'AI opponent is unavailable at the moment.';
        }

        return $response;
    }

    private function parseResponse(string $response): string {
        $decoded = json_decode($response, true);

        if (!isset($decoded['choices'][0]['message']['content'])) {
            return 'I concede this point.';
        }

        return trim($decoded['choices'][0]['message']['content']);
    }
}