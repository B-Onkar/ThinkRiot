<?php
$keys = [
    "AIzaSyAnkf19fdWOeCnXIZaouYLzunIqw31cpdQ",
    "AIzaSyC39ZneIXhs2_p6rlk8N21qQaXGHlhqrR",
    "AIzaSyA6bC6Xl4UnOkbcPr6HvKzRZ1uRgWUi-Hk"
];

foreach ($keys as $key) {
    echo "Listing models for key: $key\n";
    $url = "https://generativelanguage.googleapis.com/v1beta/models?key=" . $key;
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    echo "HTTP Code: $httpCode\n";
    if ($httpCode === 200) {
        $data = json_decode($response, true);
        foreach ($data['models'] as $m) {
            echo " - " . $m['name'] . "\n";
        }
    } else {
        echo "Error: $response\n";
    }
    echo "------------------\n";
}
