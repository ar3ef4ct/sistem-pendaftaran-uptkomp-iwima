<?php

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/utils/env.php';

error_reporting(E_ALL);
ini_set('display_errors', 1);

loadEnv();

$db = getPDO();

function addColumnIfMissing(PDO $db, string $table, string $column, string $definition): void {
    $stmt = $db->prepare("SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?");
    $stmt->execute([$table, $column]);

    if ((int) $stmt->fetchColumn() > 0) {
        echo "Column {$table}.{$column} already exists.\n";
        return;
    }

    $db->exec("ALTER TABLE {$table} ADD COLUMN {$column} {$definition}");
    echo "Added column {$table}.{$column}.\n";
}

try {
    echo "Ensuring announcements table...\n";
    $db->exec("CREATE TABLE IF NOT EXISTS announcements (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(191) NOT NULL,
        content TEXT NOT NULL,
        type ENUM('keberangkatan','training','libur','lainnya','test','lolos_berkas', 'pendaftaran') NOT NULL,
        admin_id INT NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'active',
        tag VARCHAR(100) NULL,
        tag_color VARCHAR(100) NULL,
        date_string VARCHAR(100) NULL,
        button_text VARCHAR(100) NULL,
        button_url VARCHAR(255) NULL,
        created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        INDEX idx_announcements_admin_id (admin_id)
    )");

    addColumnIfMissing($db, 'announcements', 'status', "VARCHAR(50) NOT NULL DEFAULT 'active'");
    addColumnIfMissing($db, 'announcements', 'tag', 'VARCHAR(100) NULL');
    addColumnIfMissing($db, 'announcements', 'tag_color', 'VARCHAR(100) NULL');
    addColumnIfMissing($db, 'announcements', 'date_string', 'VARCHAR(100) NULL');
    addColumnIfMissing($db, 'announcements', 'button_text', 'VARCHAR(100) NULL');
    addColumnIfMissing($db, 'announcements', 'button_url', 'VARCHAR(255) NULL');

    echo "Ensuring timelines table...\n";
    $db->exec("CREATE TABLE IF NOT EXISTS timelines (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        date_string VARCHAR(100) NOT NULL,
        status VARCHAR(50) NOT NULL,
        icon VARCHAR(50) NOT NULL,
        created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    )");

    echo "Ensuring activities table...\n";
    $db->exec("CREATE TABLE IF NOT EXISTS activities (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        image VARCHAR(255) NOT NULL,
        button_text VARCHAR(100) NOT NULL,
        images TEXT NULL,
        created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    )");

    addColumnIfMissing($db, 'activities', 'images', 'TEXT NULL');

    echo "Ensuring galleries table...\n";
    $db->exec("CREATE TABLE IF NOT EXISTS galleries (
        id INT AUTO_INCREMENT PRIMARY KEY,
        image VARCHAR(255) NOT NULL,
        is_utama BOOLEAN NOT NULL DEFAULT FALSE,
        created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    )");

    addColumnIfMissing($db, 'galleries', 'is_utama', 'BOOLEAN NOT NULL DEFAULT FALSE');

    echo "Ensuring settings table...\n";
    $db->exec("CREATE TABLE IF NOT EXISTS settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        key_name VARCHAR(191) NOT NULL UNIQUE,
        setting_value TEXT NOT NULL,
        created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
    )");

    echo "Ensuring applicant_notes table...\n";
    $db->exec("CREATE TABLE IF NOT EXISTS applicant_notes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        applicant_user_id INT NOT NULL,
        admin_id INT NOT NULL,
        message TEXT NOT NULL,
        response_text TEXT NULL,
        response_button TEXT NULL,
        button_label VARCHAR(100) NOT NULL DEFAULT 'Sudah',
        status ENUM('open','closed') NOT NULL DEFAULT 'open',
        responded_at DATETIME(3) NULL,
        closed_at DATETIME(3) NULL,
        created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        INDEX idx_notes_applicant (applicant_user_id),
        INDEX idx_notes_admin (admin_id)
    )");

    // Ensure file_surat_izin column exists in applicants table
    addColumnIfMissing($db, 'applicants', 'file_surat_izin', "VARCHAR(255) NULL AFTER file_foto");

    // Add is_active and resign_reason
    addColumnIfMissing($db, 'users', 'is_active', "BOOLEAN NOT NULL DEFAULT TRUE");
    addColumnIfMissing($db, 'applicants', 'resign_reason', "TEXT NULL");

    echo "Migration completed successfully!\n";
} catch (Exception $e) {
    echo "Migration failed: " . $e->getMessage() . "\n";
    exit(1);
}
