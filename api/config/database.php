<?php

require_once __DIR__ . '/../utils/env.php';
require_once __DIR__ . '/../utils/response.php';

/**
 * Get PDO database connection.
 *
 * @return PDO
 */
function getPDO() {
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    loadEnv();
    $dbUrl = env('DATABASE_URL');

    if ($dbUrl) {
        // Parse URL of format: mysql://username:password@host:port/database_name
        $parsedUrl = parse_url($dbUrl);
        if ($parsedUrl === false) {
            sendError("Invalid DATABASE_URL configuration", 500);
        }

        $host = $parsedUrl['host'] ?? '127.0.0.1';
        $port = $parsedUrl['port'] ?? 3306;
        $user = $parsedUrl['user'] ?? 'root';
        $pass = $parsedUrl['pass'] ?? '';
        $path = $parsedUrl['path'] ?? '';
        $dbName = ltrim($path, '/');
    } else {
        $host = '127.0.0.1';
        $port = 3306;
        $user = 'root';
        $pass = '';
        $dbName = 'upt_lab_iwima';
    }

    try {
        $dsn = "mysql:host={$host};port={$port};dbname={$dbName};charset=utf8mb4";
        $pdo = new PDO($dsn, $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        return $pdo;
    } catch (PDOException $e) {
        sendError("Database connection failed: " . $e->getMessage(), 500);
    }
}
