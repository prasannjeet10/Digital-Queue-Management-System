<?php
// fix_admin.php - Run this to reset admin credentials
require_once 'db.php';

$email = 'admin@gmail.com';
$new_password = 'admin123';
$new_hash = password_hash($new_password, PASSWORD_DEFAULT);

echo "--- ADMIN FIX START ---\n";

try {
    // Check if admin exists
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if ($user) {
        // Update existing admin
        $update = $pdo->prepare("UPDATE users SET password = ?, name = 'admin', role = 'admin' WHERE id = ?");
        $update->execute([$new_hash, $user['id']]);
        echo "SUCCESS: Admin account updated. Password is now: $new_password\n";
    } else {
        // Create new admin
        $insert = $pdo->prepare("INSERT INTO users (name, email, password, role) VALUES ('admin', ?, ?, 'admin')");
        $insert->execute([$email, $new_hash]);
        echo "SUCCESS: Admin account created. Password is: $new_password\n";
    }
} catch (Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
}

echo "--- FIX END ---\n";
?>
