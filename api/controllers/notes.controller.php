<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/response.php';

/**
 * Format a note row for JSON response
 */
function formatNote($row) {
    return [
        'id' => intval($row['id']),
        'applicantUserId' => intval($row['applicant_user_id']),
        'adminId' => intval($row['admin_id']),
        'adminName' => $row['admin_name'] ?? null,
        'message' => $row['message'],
        'responseText' => $row['response_text'],
        'responseButton' => $row['response_button'],
        'buttonLabel' => $row['button_label'],
        'status' => $row['status'],
        'respondedAt' => $row['responded_at'] ? (new DateTime($row['responded_at']))->format('Y-m-d\TH:i:s.v\Z') : null,
        'closedAt' => $row['closed_at'] ? (new DateTime($row['closed_at']))->format('Y-m-d\TH:i:s.v\Z') : null,
        'createdAt' => (new DateTime($row['created_at']))->format('Y-m-d\TH:i:s.v\Z'),
        'updatedAt' => (new DateTime($row['updated_at']))->format('Y-m-d\TH:i:s.v\Z'),
    ];
}

/**
 * Admin: Get all notes for a specific applicant
 */
function getNotesForApplicant($currentUser, $userId) {
    $db = getPDO();

    try {
        $stmt = $db->prepare("
            SELECT n.*, ad.name as admin_name
            FROM applicant_notes n
            LEFT JOIN admins ad ON n.admin_id = ad.id
            WHERE n.applicant_user_id = ?
            ORDER BY n.status ASC, n.created_at DESC
        ");
        $stmt->execute([$userId]);
        $rows = $stmt->fetchAll();

        $data = [];
        foreach ($rows as $row) {
            $data[] = formatNote($row);
        }

        sendJson([
            'message' => 'Notes retrieved successfully',
            'data' => $data
        ]);
    } catch (Exception $e) {
        sendError($e->getMessage(), 500);
    }
}

/**
 * Admin: Create a new note for an applicant
 */
function createNote($currentUser, $userId) {
    $db = getPDO();
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;

    // Verify applicant exists
    $stmt = $db->prepare("
        SELECT u.id FROM users u
        INNER JOIN applicants a ON u.id = a.user_id
        WHERE u.id = ? AND a.deleted_at IS NULL
    ");
    $stmt->execute([$userId]);
    if (!$stmt->fetch()) {
        sendError("Pendaftar tidak ditemukan", 404);
    }

    $message = trim($data['message'] ?? '');
    $buttonLabel = trim($data['buttonLabel'] ?? 'Sudah');

    if ($message === '') {
        sendError("Pesan catatan tidak boleh kosong", 400);
    }

    try {
        $stmtInsert = $db->prepare("
            INSERT INTO applicant_notes (applicant_user_id, admin_id, message, button_label, created_at, updated_at)
            VALUES (?, ?, ?, ?, NOW(), NOW())
        ");
        $stmtInsert->execute([$userId, $currentUser['id'], $message, $buttonLabel]);
        $noteId = $db->lastInsertId();

        // Activity log
        if (function_exists('createActivityLog')) {
            createActivityLog($db, $currentUser['id'], 'create_note', "Catatan baru untuk pendaftar ID {$userId}");
        }

        // Get the new note with admin info
        $stmtGet = $db->prepare("
            SELECT n.*, ad.name as admin_name
            FROM applicant_notes n
            LEFT JOIN admins ad ON n.admin_id = ad.id
            WHERE n.id = ?
        ");
        $stmtGet->execute([$noteId]);
        $note = $stmtGet->fetch();

        sendJson([
            'message' => 'Catatan berhasil dibuat',
            'data' => formatNote($note)
        ], 201);
    } catch (Exception $e) {
        sendError($e->getMessage(), 500);
    }
}

/**
 * Admin: Close a note
 */
function closeNote($currentUser, $noteId) {
    $db = getPDO();

    try {
        $stmt = $db->prepare("SELECT * FROM applicant_notes WHERE id = ?");
        $stmt->execute([$noteId]);
        $note = $stmt->fetch();

        if (!$note) {
            sendError("Catatan tidak ditemukan", 404);
        }

        if ($note['status'] === 'closed') {
            sendError("Catatan sudah ditutup", 400);
        }

        $stmtUpdate = $db->prepare("
            UPDATE applicant_notes
            SET status = 'closed', closed_at = NOW(), updated_at = NOW()
            WHERE id = ?
        ");
        $stmtUpdate->execute([$noteId]);

        if (function_exists('createActivityLog')) {
            createActivityLog($db, $currentUser['id'], 'close_note', "Menutup catatan #{$noteId}");
        }

        // Return updated
        $stmtGet = $db->prepare("
            SELECT n.*, ad.name as admin_name
            FROM applicant_notes n
            LEFT JOIN admins ad ON n.admin_id = ad.id
            WHERE n.id = ?
        ");
        $stmtGet->execute([$noteId]);
        $updated = $stmtGet->fetch();

        sendJson([
            'message' => 'Catatan berhasil ditutup',
            'data' => formatNote($updated)
        ]);
    } catch (Exception $e) {
        sendError($e->getMessage(), 500);
    }
}

/**
 * Applicant: Get all my notes
 */
function getMyNotes($currentUser) {
    $db = getPDO();

    try {
        $stmt = $db->prepare("
            SELECT n.*, ad.name as admin_name
            FROM applicant_notes n
            LEFT JOIN admins ad ON n.admin_id = ad.id
            WHERE n.applicant_user_id = ?
            ORDER BY n.status ASC, n.created_at DESC
        ");
        $stmt->execute([$currentUser['id']]);
        $rows = $stmt->fetchAll();

        $data = [];
        foreach ($rows as $row) {
            $data[] = formatNote($row);
        }

        sendJson([
            'message' => 'Notes retrieved successfully',
            'data' => $data
        ]);
    } catch (Exception $e) {
        sendError($e->getMessage(), 500);
    }
}

/**
 * Applicant: Respond to a note
 */
function respondToNote($currentUser, $noteId) {
    $db = getPDO();
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;

    try {
        $stmt = $db->prepare("SELECT * FROM applicant_notes WHERE id = ? AND applicant_user_id = ?");
        $stmt->execute([$noteId, $currentUser['id']]);
        $note = $stmt->fetch();

        if (!$note) {
            sendError("Catatan tidak ditemukan", 404);
        }

        if ($note['status'] === 'closed') {
            sendError("Catatan sudah ditutup, tidak bisa direspons", 400);
        }

        $responseButton = trim($data['responseButton'] ?? '');
        $responseText = trim($data['responseText'] ?? '');

        if ($responseButton === '' && $responseText === '') {
            sendError("Harus memberikan respons (tombol atau teks)", 400);
        }

        $stmtUpdate = $db->prepare("
            UPDATE applicant_notes
            SET response_button = ?, response_text = ?, responded_at = NOW(), updated_at = NOW()
            WHERE id = ?
        ");
        $stmtUpdate->execute([
            $responseButton ?: null,
            $responseText ?: null,
            $noteId
        ]);

        // Return updated
        $stmtGet = $db->prepare("
            SELECT n.*, ad.name as admin_name
            FROM applicant_notes n
            LEFT JOIN admins ad ON n.admin_id = ad.id
            WHERE n.id = ?
        ");
        $stmtGet->execute([$noteId]);
        $updated = $stmtGet->fetch();

        sendJson([
            'message' => 'Respons berhasil dikirim',
            'data' => formatNote($updated)
        ]);
    } catch (Exception $e) {
        sendError($e->getMessage(), 500);
    }
}
