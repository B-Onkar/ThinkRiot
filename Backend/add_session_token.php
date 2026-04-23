<?php
require 'config.php';
try {
    neon_query("ALTER TABLE users ADD COLUMN session_token VARCHAR(255)");
    echo "Added column session_token\n";
} catch (Exception $e) {
    echo $e->getMessage() . "\n";
}
