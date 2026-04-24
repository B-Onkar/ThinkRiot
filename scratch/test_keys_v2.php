<?php
$keys = [
    "AIzaSyAnkf19fdWOeCnXIZaouYLzunIqw31cpdQ",
    "AIzaSyC39ZneIXhs2_p6rlk8N21qQaXGHlhqrR",
    "AIzaSyA6bC6Xl4UnOkbcPr6HvKzRZ1uRgWUi-Hk"
];

$models = ["gemini-1.5-flash-latest", "gemini-2.0-flash-exp"];

foreach ($keys as $index => $key) {
    foreach ($models as $model) {
        echo "Testing Key $index with $model...\n";
        $url = "https://generativelanguage.googleapis.com/v1beta/models/$model:generateContent?key=" . $key;
        
        $payload = json_encode([
            "contents" => [
                ["parts" => [["text" => "hi"]]]
            ]
        ]);

        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $payload,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => ["Content-Type: application/json"],
            CURLOPT_SSL_VERIFYPEER => false,
        ]);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        echo "HTTP Code: $httpCode\n";
        if ($httpCode === 200) {
            echo "SUCCESS!\n";
            exit(); // Found a working key/model combo
        }
        echo "Response: " . substr($response, 0, 100) . "\n\n";
    }
}
