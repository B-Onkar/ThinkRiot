<?php
$keys = [
    "AIzaSyAnkf19fdWOeCnXIZaouYLzunIqw31cpdQ",
    "AIzaSyC39ZneIXhs2_p6rlk8N21qQaXGHlhqrR",
    "AIzaSyA6bC6Xl4UnOkbcPr6HvKzRZ1uRgWUi-Hk"
];

foreach ($keys as $index => $key) {
    echo "Checking Key $index ($key)...\n";
    // Try v1 for stability
    $url = "https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=" . $key;
    
    $payload = json_encode([
        "contents" => [["parts" => [["text" => "hi"]]]]
    ]);

    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true, CURLOPT_POSTFIELDS => $payload, CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => ["Content-Type: application/json"], CURLOPT_SSL_VERIFYPEER => false,
    ]);
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($httpCode === 200) {
        echo "Status: OK (Has Quota)\n";
    } else if ($httpCode === 429) {
        echo "Status: RATE LIMITED (Quota Full)\n";
    } else {
        echo "Status: ERROR ($httpCode) " . substr($response, 0, 100) . "\n";
    }
    echo "------------------\n";
}
