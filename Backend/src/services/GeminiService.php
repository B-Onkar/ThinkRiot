<?php
class GeminiService {
    private string $apiKey;
    private string $apiUrl;

   public function __construct() {
    $this->apiKey = $_ENV['GROQ_API_KEY'];
    $this->apiUrl = $_ENV['GROQ_URL'];
}

    public function analyzeDebate(array $messages, string $topic): array {
        // Build conversation transcript
        $transcript = $this->buildTranscript($messages, $topic);

        // Build prompt for Gemini
        $prompt = $this->buildPrompt($transcript, $topic);

        // Call Gemini API
        $response = $this->callGemini($prompt);

        // Parse and return scores
        return $this->parseResponse($response);
    }

    private function buildTranscript(array $messages, string $topic): string {
        $transcript = "Debate Topic: $topic\n\n";
        foreach ($messages as $index => $msg) {
            $turn = $index + 1;
            $transcript .= "Turn $turn - {$msg['sender_name']}:\n{$msg['content']}\n\n";
        }
        return $transcript;
    }

    private function buildPrompt(string $transcript, string $topic): string {
        return "You are an expert debate judge. Analyze the following debate and score each participant.

$transcript

Please analyze each participant's performance and provide scores from 0-10 for:
- logic_score: How logical and well-reasoned are their arguments?
- evidence_score: How well do they support claims with evidence?
- emotion_score: How effectively do they use emotional appeal?
- persuasiveness_score: How persuasive are their overall arguments?
- consistency_score: How consistent are they throughout the debate?
- fallacy_count: How many logical fallacies did they commit?

Also provide:
- strengths: What did they do well?
- weaknesses: What could they improve?
- overall_feedback: General feedback on their performance

Respond ONLY with a valid JSON object in this exact format, nothing else:
{
    \"participants\": [
        {
            \"name\": \"participant name\",
            \"logic_score\": 0.0,
            \"evidence_score\": 0.0,
            \"emotion_score\": 0.0,
            \"persuasiveness_score\": 0.0,
            \"consistency_score\": 0.0,
            \"fallacy_count\": 0,
            \"total_score\": 0.0,
            \"strengths\": \"what they did well\",
            \"weaknesses\": \"what they can improve\",
            \"overall_feedback\": \"general feedback\"
        }
    ],
    \"winner\": \"name of the winner\",
    \"debate_summary\": \"brief summary of the debate\"
}";
    }

   private function callGemini(string $prompt): string {
    $payload = json_encode([
        'model'    => 'llama-3.3-70b-versatile',
        'messages' => [
            [
                'role'    => 'system',
                'content' => 'You are an expert debate judge. Always respond with valid JSON only.'
            ],
            [
                'role'    => 'user',
                'content' => $prompt
            ]
        ],
        'temperature' => 0.3,
        'max_tokens'  => 2048
    ]);

    $ch = curl_init($_ENV['GROQ_URL']);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => $payload,
        CURLOPT_HTTPHEADER     => [
            'Content-Type: application/json',
            'Authorization: Bearer ' . $_ENV['GROQ_API_KEY']
        ],
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => false,
    ]);

    $response = curl_exec($ch);
    $error    = curl_error($ch);

    if ($error) {
        Response::error('Groq API request failed: ' . $error, 500);
    }

    return $response;
}

 private function parseResponse(string $response): array {
    $decoded = json_decode($response, true);

    if (!isset($decoded['choices'][0]['message']['content'])) {
        Response::error('Invalid response from Groq API: ' . json_encode($decoded), 500);
    }

    $text = $decoded['choices'][0]['message']['content'];

    // Clean any markdown formatting
    $text = preg_replace('/```json|```/i', '', $text);
    $text = trim($text);

    $result = json_decode($text, true);

    if (!$result) {
        Response::error('Failed to parse Groq response: ' . $text, 500);
    }

    return $result;
}
}