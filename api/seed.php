<?php

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/utils/env.php';

// Enable error reporting for seeding script
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Initialize environment variables
loadEnv();

$email = env('DEFAULT_ADMIN_EMAIL', 'admin@iwima.ac.id');
$password = env('DEFAULT_ADMIN_PASSWORD', 'Admin12345!');
$name = 'Administrator';

echo "Database Seeder Started...\n";
echo "Target Admin Email: {$email}\n";

$db = getPDO();

try {
    $stmt = $db->prepare("SELECT id FROM admins WHERE email = ?");
    $stmt->execute([$email]);
    $existing = $stmt->fetch();

    $hashedPassword = password_hash($password, PASSWORD_BCRYPT);

    if ($existing) {
        // Upsert behaviour: Update existing administrator details
        $stmtUpdate = $db->prepare("UPDATE admins SET name = ?, password = ? WHERE id = ?");
        $stmtUpdate->execute([$name, $hashedPassword, $existing['id']]);
        echo "Administrator user already exists. Password/name updated successfully!\n";
    } else {
        // Insert new administrator
        $stmtInsert = $db->prepare("INSERT INTO admins (name, email, password, created_at) VALUES (?, ?, ?, NOW())");
        $stmtInsert->execute([$name, $email, $hashedPassword]);
        echo "Administrator user seeded successfully!\n";
    }
} catch (Exception $e) {
    echo "Error during database seeding: " . $e->getMessage() . "\n";
    exit(1);
}

echo "Seeding completed!\n";
