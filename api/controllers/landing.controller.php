<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/response.php';

// --- Timelines ---

function getTimelines() {
    $db = getPDO();
    $stmt = $db->query("SELECT * FROM timelines ORDER BY created_at ASC");
    $data = $stmt->fetchAll();
    sendJson(['status' => 'success', 'data' => $data]);
}

function createTimeline() {
    $db = getPDO();
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    $stmt = $db->prepare("INSERT INTO timelines (title, description, date_string, status, icon) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([
        $data['title'] ?? '',
        $data['description'] ?? '',
        $data['date_string'] ?? '',
        $data['status'] ?? 'active',
        $data['icon'] ?? ''
    ]);
    sendJson(['status' => 'success', 'message' => 'Timeline created', 'id' => $db->lastInsertId()]);
}

function updateTimeline($id) {
    $db = getPDO();
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    $stmt = $db->prepare("UPDATE timelines SET title=?, description=?, date_string=?, status=?, icon=? WHERE id=?");
    $stmt->execute([
        $data['title'] ?? '',
        $data['description'] ?? '',
        $data['date_string'] ?? '',
        $data['status'] ?? 'active',
        $data['icon'] ?? '',
        $id
    ]);
    sendJson(['status' => 'success', 'message' => 'Timeline updated']);
}

function deleteTimeline($id) {
    $db = getPDO();
    $stmt = $db->prepare("DELETE FROM timelines WHERE id=?");
    $stmt->execute([$id]);
    sendJson(['status' => 'success', 'message' => 'Timeline deleted']);
}

// --- Activities ---

function getActivities() {
    $db = getPDO();
    $stmt = $db->query("SELECT * FROM activities ORDER BY created_at DESC");
    $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($data as &$row) {
        if (!empty($row['images'])) {
            $row['images'] = json_decode($row['images'], true);
        } else {
            $row['images'] = $row['image'] ? [$row['image']] : [];
        }
    }
    sendJson(['status' => 'success', 'data' => $data]);
}

function createActivity() {
    $db = getPDO();
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    $images = isset($data['images']) ? json_encode($data['images']) : null;
    
    $stmt = $db->prepare("INSERT INTO activities (title, description, image, button_text, images) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([
        $data['title'] ?? '',
        $data['description'] ?? '',
        $data['image'] ?? '',
        $data['button_text'] ?? '',
        $images
    ]);
    sendJson(['status' => 'success', 'message' => 'Activity created', 'id' => $db->lastInsertId()]);
}

function updateActivity($id) {
    $db = getPDO();
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    $images = isset($data['images']) ? json_encode($data['images']) : null;
    
    $stmt = $db->prepare("UPDATE activities SET title=?, description=?, image=?, button_text=?, images=? WHERE id=?");
    $stmt->execute([
        $data['title'] ?? '',
        $data['description'] ?? '',
        $data['image'] ?? '',
        $data['button_text'] ?? '',
        $images,
        $id
    ]);
    sendJson(['status' => 'success', 'message' => 'Activity updated']);
}

function deleteActivity($id) {
    $db = getPDO();
    $stmt = $db->prepare("DELETE FROM activities WHERE id=?");
    $stmt->execute([$id]);
    sendJson(['status' => 'success', 'message' => 'Activity deleted']);
}

// --- Galleries ---

function getGalleries() {
    $db = getPDO();
    $stmt = $db->query("SELECT * FROM galleries ORDER BY is_utama DESC, created_at DESC");
    $data = $stmt->fetchAll();
    sendJson(['status' => 'success', 'data' => $data]);
}

function createGallery() {
    $db = getPDO();
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    $is_utama = isset($data['is_utama']) && $data['is_utama'] ? 1 : 0;
    
    $stmt = $db->prepare("INSERT INTO galleries (image, is_utama) VALUES (?, ?)");
    $stmt->execute([$data['image'] ?? '', $is_utama]);
    sendJson(['status' => 'success', 'message' => 'Gallery created', 'id' => $db->lastInsertId()]);
}

function updateGallery($id) {
    $db = getPDO();
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    // Check if is_utama is explicitly provided in the request
    if (isset($data['is_utama'])) {
        $is_utama = $data['is_utama'] ? 1 : 0;
        
        // If image is also provided, update both
        if (isset($data['image']) && $data['image'] !== '') {
            $stmt = $db->prepare("UPDATE galleries SET image=?, is_utama=? WHERE id=?");
            $stmt->execute([$data['image'], $is_utama, $id]);
        } else {
            // Only updating the is_utama toggle
            $stmt = $db->prepare("UPDATE galleries SET is_utama=? WHERE id=?");
            $stmt->execute([$is_utama, $id]);
        }
    } else {
        // Only update image
        $stmt = $db->prepare("UPDATE galleries SET image=? WHERE id=?");
        $stmt->execute([$data['image'] ?? '', $id]);
    }
    
    sendJson(['status' => 'success', 'message' => 'Gallery updated']);
}

function deleteGallery($id) {
    $db = getPDO();
    $stmt = $db->prepare("DELETE FROM galleries WHERE id=?");
    $stmt->execute([$id]);
    sendJson(['status' => 'success', 'message' => 'Gallery deleted']);
}

// --- Popup Poster ---

function getPopupSettings() {
    $db = getPDO();
    $stmt = $db->query("SELECT key_name, setting_value FROM settings WHERE key_name LIKE 'popup_%'");
    $rows = $stmt->fetchAll();
    
    $config = [
        'active' => false,
        'image' => '',
        'link' => '',
        'width' => 'auto',
        'height' => 'auto'
    ];
    
    foreach ($rows as $row) {
        if ($row['key_name'] === 'popup_active') $config['active'] = $row['setting_value'] === 'true';
        if ($row['key_name'] === 'popup_image') $config['image'] = $row['setting_value'];
        if ($row['key_name'] === 'popup_link') $config['link'] = $row['setting_value'];
        if ($row['key_name'] === 'popup_width') $config['width'] = $row['setting_value'];
        if ($row['key_name'] === 'popup_height') $config['height'] = $row['setting_value'];
    }
    
    sendJson(['status' => 'success', 'data' => $config]);
}

function updatePopupSettings() {
    $db = getPDO();
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    $active = isset($data['active']) && $data['active'] ? 'true' : 'false';
    $image = $data['image'] ?? '';
    $link = $data['link'] ?? '';
    $width = $data['width'] ?? 'auto';
    $height = $data['height'] ?? 'auto';
    
    $stmt = $db->prepare("INSERT INTO settings (key_name, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");
    
    $db->beginTransaction();
    try {
        $stmt->execute(['popup_active', $active]);
        $stmt->execute(['popup_image', $image]);
        $stmt->execute(['popup_link', $link]);
        $stmt->execute(['popup_width', $width]);
        $stmt->execute(['popup_height', $height]);
        $db->commit();
        sendJson(['status' => 'success', 'message' => 'Popup settings updated']);
    } catch (Exception $e) {
        $db->rollBack();
        sendError("Failed to update popup settings", 500);
    }
}

// --- Generic File Upload ---
function uploadGenericImage() {
    if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
        sendError("No file uploaded or an error occurred", 400);
    }
    
    $file = $_FILES['image'];
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    $allowedExts = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    
    if (!in_array($ext, $allowedExts)) {
        sendError("Invalid file type. Only JPG, PNG, GIF, and WebP are allowed.", 400);
    }
    
    $uploadDir = getUploadDirectory();
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }
    
    $filename = 'img_' . time() . '_' . rand(1000, 9999) . '.' . $ext;
    $targetPath = $uploadDir . $filename;
    
    if (move_uploaded_file($file['tmp_name'], $targetPath)) {
        // Build URL dynamically so it works in all environments
        $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
        $host   = $_SERVER['HTTP_HOST'] ?? 'localhost:4000';
        $url    = $scheme . '://' . $host . '/api/uploads/' . $filename;
        sendJson(['status' => 'success', 'url' => $url]);
    } else {
        sendError("Failed to save uploaded file", 500);
    }
}
