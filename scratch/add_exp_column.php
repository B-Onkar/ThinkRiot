<?php
require_once __DIR__ . '/../Backend/config.php';
try {
    neon_query("ALTER TABLE users ADD COLUMN IF NOT EXISTS exp INTEGER DEFAULT 0");
    echo "Success: exp column added or already exists.\n";
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>
