<?php
// debug_db.php
require_once 'db.php';

echo "--- DATABASE DEBUG START ---\n";
echo "Connecting to: $host:$port, DB: $dbname, User: $user\n";

try {
    $stmt = $pdo->query("SELECT id, name, email, password, role FROM users");
    $users = $stmt->fetchAll();

    if (empty($users)) {
        echo "ALERT: Users table is EMPTY!\n";
    } else {
        echo "Found " . count($users) . " users:\n";
        foreach ($users as $u) {
            echo "ID: {$u['id']} | Name: {$u['name']} | Email: {$u['email']} | Role: {$u['role']}\n";
            echo "Password Hash: " . $u['password'] . "\n";
            
            // Test admin123
            $test_pass = 'admin123';
            $is_verify = password_verify($test_pass, $u['password']);
            $is_plain = ($test_pass === $u['password']);
            
            echo "  Test 'admin123': " . ($is_verify ? "VERIFY_SUCCESS" : "VERIFY_FAIL") . "\n";
            echo "  Test plain 'admin123': " . ($is_plain ? "PLAIN_MATCH" : "PLAIN_FAIL") . "\n";
            echo "-------------------\n";
        }
    }
} catch (Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
}
echo "--- DEBUG END ---\n";
