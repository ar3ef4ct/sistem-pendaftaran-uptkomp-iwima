<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/response.php';

/**
 * Helper to build standard announcement array matching client expectations.
 */
function formatAnnouncement($row) {
    return [
        'id' => intval($row['id']),
        'title' => $row['title'],
        'content' => $row['content'],
        'type' => $row['type'],
        'adminId' => intval($row['admin_id']),
        'createdAt' => (new DateTime($row['created_at']))->format('Y-m-d\TH:i:s.v\Z'),
        'updatedAt' => (new DateTime($row['updated_at']))->format('Y-m-d\TH:i:s.v\Z'),
        'admin' => [
            'name' => $row['admin_name'],
            'email' => $row['admin_email']
        ],
        'tag' => $row['tag'],
        'tagColor' => $row['tag_color'],
        'dateString' => $row['date_string'],
        'buttonText' => $row['button_text'],
        'buttonUrl' => $row['button_url'],
        'status' => $row['status']
    ];
}

/**
 * Create announcement (admin only)
 */
function createAnnouncement($currentUser) {
    $db = getPDO();
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;

    if (!isset($data['title']) || !isset($data['content']) || !isset($data['type'])) {
        sendError("Title, content, and type are required", 400);
    }

    $title = trim($data['title']);
    $content = trim($data['content']);
    $type = trim($data['type']);
    $adminId = $currentUser['id'];

    $tag = trim($data['tag'] ?? '');
    $tagColor = trim($data['tagColor'] ?? '');
    $dateString = trim($data['dateString'] ?? '');
    $buttonText = trim($data['buttonText'] ?? '');
    $buttonUrl = trim($data['buttonUrl'] ?? '');
    $status = trim($data['status'] ?? 'active');

    try {
        $stmt = $db->prepare("
            INSERT INTO announcements (title, content, type, admin_id, tag, tag_color, date_string, button_text, button_url, status, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
        ");
        $stmt->execute([$title, $content, $type, $adminId, $tag, $tagColor, $dateString, $buttonText, $buttonUrl, $status]);
        $announcementId = $db->lastInsertId();

        // Get details with admin info
        $stmtGet = $db->prepare("
            SELECT a.*, ad.name as admin_name, ad.email as admin_email
            FROM announcements a
            INNER JOIN admins ad ON a.admin_id = ad.id
            WHERE a.id = ?
        ");
        $stmtGet->execute([$announcementId]);
        $announcement = $stmtGet->fetch();

        sendJson([
            'message' => 'Announcement created successfully',
            'data' => formatAnnouncement($announcement)
        ], 201);

    } catch (Exception $e) {
        sendError("Internal server error", 500);
    }
}

/**
 * Get all announcements
 */
/**
 * Get all announcements for public (only 'active' status)
 */
function getPublicAnnouncements() {
    $db = getPDO();
    try {
        $stmt = $db->prepare("
            SELECT a.*, ad.name as admin_name, ad.email as admin_email
            FROM announcements a
            INNER JOIN admins ad ON a.admin_id = ad.id
            WHERE a.status = 'active'
            ORDER BY a.created_at DESC
        ");
        $stmt->execute();
        $rows = $stmt->fetchAll();
        $data = [];
        foreach ($rows as $row) {
            $data[] = formatAnnouncement($row);
        }
        sendJson(['status' => 'success', 'data' => $data]);
    } catch (Exception $e) {
        sendError("Internal server error", 500);
    }
}

/**
 * Get all announcements (admin/applicant auth required)
 */
function getAllAnnouncements($currentUser) {
    $db = getPDO();
    $type = $_GET['type'] ?? null;

    $canViewAll = false;
    $canViewTest = false;

    if ($currentUser) {
        if ($currentUser['role'] === 'admin') {
            $canViewAll = true;
        } elseif ($currentUser['role'] === 'applicant') {
            $stmt = $db->prepare("SELECT status FROM applicants WHERE user_id = ? AND deleted_at IS NULL");
            $stmt->execute([$currentUser['id']]);
            $status = $stmt->fetchColumn();

            if ($status === 'accepted') {
                $canViewAll = true;
                $canViewTest = true;
            } elseif ($status === 'verified') {
                $canViewTest = true;
            }
        }
    }

    if (!$canViewAll) {
        if (!$canViewTest) {
            sendError("Forbidden: belum diverifikasi", 403);
        }

        if ($type !== null) {
            if ($type !== 'test' && $type !== 'lolos_berkas') {
                sendError("Forbidden: tipe pengumuman ini tidak tersedia", 403);
            }
        }
    }

    // Build query
    $whereSql = "";
    $params = [];

    if ($type !== null) {
        $whereSql = "WHERE a.type = ?";
        $params[] = $type;
    } elseif (!$canViewAll) {
        // limit unprivileged users to only test and lolos_berkas
        $whereSql = "WHERE a.type IN ('test', 'lolos_berkas')";
    }

    try {
        $stmt = $db->prepare("
            SELECT a.*, ad.name as admin_name, ad.email as admin_email
            FROM announcements a
            INNER JOIN admins ad ON a.admin_id = ad.id
            {$whereSql}
            ORDER BY a.created_at DESC
        ");
        $stmt->execute($params);
        $rows = $stmt->fetchAll();

        $data = [];
        foreach ($rows as $row) {
            $data[] = formatAnnouncement($row);
        }

        sendJson([
            'message' => 'Announcements retrieved successfully',
            'data' => $data
        ]);

    } catch (Exception $e) {
        sendError("Internal server error", 500);
    }
}

/**
 * Get single announcement by ID
 */
function getAnnouncementById($id) {
    $db = getPDO();

    try {
        $stmt = $db->prepare("
            SELECT a.*, ad.name as admin_name, ad.email as admin_email
            FROM announcements a
            INNER JOIN admins ad ON a.admin_id = ad.id
            WHERE a.id = ?
        ");
        $stmt->execute([$id]);
        $row = $stmt->fetch();

        if (!$row) {
            sendError("Announcement not found", 404);
        }

        sendJson([
            'message' => 'Announcement retrieved successfully',
            'data' => formatAnnouncement($row)
        ]);

    } catch (Exception $e) {
        sendError("Internal server error", 500);
    }
}

/**
 * Update announcement (admin only)
 */
function updateAnnouncement($currentUser, $id) {
    $db = getPDO();
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;

    try {
        $stmt = $db->prepare("SELECT * FROM announcements WHERE id = ?");
        $stmt->execute([$id]);
        $announcement = $stmt->fetch();

        if (!$announcement) {
            sendError("Announcement not found", 404);
        }

        if (intval($announcement['admin_id']) !== intval($currentUser['id'])) {
            sendError("You can only update your own announcements", 403);
        }

        $title = $data['title'] ?? $announcement['title'];
        $content = $data['content'] ?? $announcement['content'];
        $type = $data['type'] ?? $announcement['type'];

        $tag = $data['tag'] ?? $announcement['tag'];
        $tagColor = $data['tagColor'] ?? $announcement['tag_color'];
        $dateString = $data['dateString'] ?? $announcement['date_string'];
        $buttonText = $data['buttonText'] ?? $announcement['button_text'];
        $buttonUrl = $data['buttonUrl'] ?? $announcement['button_url'];
        $status = $data['status'] ?? $announcement['status'];

        $stmtUpdate = $db->prepare("
            UPDATE announcements 
            SET title = ?, content = ?, type = ?, tag = ?, tag_color = ?, date_string = ?, button_text = ?, button_url = ?, status = ?, updated_at = NOW() 
            WHERE id = ?
        ");
        $stmtUpdate->execute([$title, $content, $type, $tag, $tagColor, $dateString, $buttonText, $buttonUrl, $status, $id]);

        // Retrieve updated data
        $stmtGet = $db->prepare("
            SELECT a.*, ad.name as admin_name, ad.email as admin_email
            FROM announcements a
            INNER JOIN admins ad ON a.admin_id = ad.id
            WHERE a.id = ?
        ");
        $stmtGet->execute([$id]);
        $updated = $stmtGet->fetch();

        sendJson([
            'message' => 'Announcement updated successfully',
            'data' => formatAnnouncement($updated)
        ]);

    } catch (Exception $e) {
        sendError("Internal server error", 500);
    }
}

/**
 * Delete announcement (admin only)
 */
function deleteAnnouncement($currentUser, $id) {
    $db = getPDO();

    try {
        $stmt = $db->prepare("SELECT * FROM announcements WHERE id = ?");
        $stmt->execute([$id]);
        $announcement = $stmt->fetch();

        if (!$announcement) {
            sendError("Announcement not found", 404);
        }

        if (intval($announcement['admin_id']) !== intval($currentUser['id'])) {
            sendError("You can only delete your own announcements", 403);
        }

        $stmtDelete = $db->prepare("DELETE FROM announcements WHERE id = ?");
        $stmtDelete->execute([$id]);

        sendJson([
            'message' => 'Announcement deleted successfully'
        ]);

    } catch (Exception $e) {
        sendError("Internal server error", 500);
    }
}
