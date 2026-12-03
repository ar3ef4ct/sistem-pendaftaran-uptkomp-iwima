<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/response.php';

function getUploadDirectory() {
    $configuredDir = trim(env('UPLOAD_DIR', 'uploads'));

    if ($configuredDir === '') {
        $configuredDir = 'uploads';
    }

    if (preg_match('#^(?:[A-Za-z]:[\\/]|/)#', $configuredDir)) {
        return rtrim($configuredDir, "\\/") . DIRECTORY_SEPARATOR;
    }

    return rtrim(__DIR__ . '/../../' . trim($configuredDir, "\\/"), "\\/") . DIRECTORY_SEPARATOR;
}

/**
 * Upload helper
 */
function handleFileUpload($fileKey, $allowedMimeTypes = [], $isImage = false) {
    if (!isset($_FILES[$fileKey]) || $_FILES[$fileKey]['error'] === UPLOAD_ERR_NO_FILE) {
        return null;
    }

    if ($_FILES[$fileKey]['error'] !== UPLOAD_ERR_OK) {
        $err = $_FILES[$fileKey]['error'];
        if ($err === UPLOAD_ERR_INI_SIZE || $err === UPLOAD_ERR_FORM_SIZE) {
            sendError("File {$fileKey} melebihi batas ukuran yang diperbolehkan oleh server PHP.", 400);
        }
        sendError("Gagal mengunggah file {$fileKey} (Error Code: {$err})", 400);
    }

    $file = $_FILES[$fileKey];

    // Check size limit: 5MB
    if ($file['size'] > 5 * 1024 * 1024) {
        sendError("File {$fileKey} melebihi batas 5MB", 400);
    }

    // Validate MIME type safely
    $mimeType = function_exists('mime_content_type') && file_exists($file['tmp_name']) 
        ? mime_content_type($file['tmp_name']) 
        : $file['type'];
    if ($isImage) {
        if (strpos($mimeType, 'image/') !== 0) {
            sendError("Foto harus berupa gambar (jpg/png)", 400);
        }
    } else {
        if (!in_array($mimeType, $allowedMimeTypes)) {
            sendError("File harus berupa PDF", 400);
        }
    }

    // Create uploads dir if not exists
    $uploadDir = getUploadDirectory();
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }

    $uniquePrefix = time() . '-' . mt_rand(100000000, 999999999);
    $originalName = basename($file['name']);
    $originalName = preg_replace('/[^a-zA-Z0-9._-]/', '_', $originalName);
    $filename = $uniquePrefix . '-' . $originalName;
    $targetPath = $uploadDir . $filename;

    if (move_uploaded_file($file['tmp_name'], $targetPath)) {
        return $filename;
    }

    sendError("Gagal menyimpan file {$fileKey}", 500);
}

/**
 * Get current applicant status
 */
function myStatus($currentUser) {
    $db = getPDO();

    $stmt = $db->prepare("
        SELECT u.nim, u.nama, u.kelas, u.semester,
               a.alamat, a.tempatLahir, a.tanggalLahir, a.jenisKelamin, a.noTelpon, 
               a.ipk, a.waktuKuliah, a.file_foto, a.file_transkip, a.motivasi, a.status, 
               a.catatan_admin, a.file_surat_izin
        FROM users u
        INNER JOIN applicants a ON u.id = a.user_id
        WHERE u.id = ? AND a.deleted_at IS NULL
    ");
    $stmt->execute([$currentUser['id']]);
    $row = $stmt->fetch();

    if (!$row) {
        sendError("Data pendaftaran tidak ditemukan", 404);
    }

    sendJson([
        'applicant' => [
            'nim' => $row['nim'],
            'nama' => $row['nama'],
            'kelas' => $row['kelas'],
            'semester' => $row['semester'] !== null ? intval($row['semester']) : null,
            'alamat' => $row['alamat'],
            'tempatLahir' => $row['tempatLahir'],
            'tanggalLahir' => $row['tanggalLahir'] ? (new DateTime($row['tanggalLahir']))->format('Y-m-d\TH:i:s.v\Z') : null,
            'jenisKelamin' => $row['jenisKelamin'],
            'noTelpon' => $row['noTelpon'],
            'ipk' => $row['ipk'] !== null ? floatval($row['ipk']) : null,
            'waktuKuliah' => $row['waktuKuliah'],
            'fileFoto' => $row['file_foto'],
            'fileTranskrip' => $row['file_transkip'],
            'motivasi' => $row['motivasi'],
            'status' => $row['status'],
            'catatanAdmin' => $row['catatan_admin'],
            'fileSuratIzin' => $row['file_surat_izin'],
        ]
    ]);
}

/**
 * Update applicant profile
 */
function updateMyProfile($currentUser) {
    $db = getPDO();

    $stmt = $db->prepare("SELECT * FROM applicants WHERE user_id = ? AND deleted_at IS NULL");
    $stmt->execute([$currentUser['id']]);
    $applicant = $stmt->fetch();

    if (!$applicant) {
        sendError("Data pendaftaran tidak ditemukan", 404);
    }



    // Parse JSON request body or standard POST data
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;

    // Optional fields
    $motivasi = $data['motivasi'] ?? $applicant['motivasi'];
    $alamat = $data['alamat'] ?? $applicant['alamat'];
    $tempatLahir = $data['tempatLahir'] ?? $applicant['tempatLahir'];
    $tanggalLahir = isset($data['tanggalLahir']) ? $data['tanggalLahir'] : $applicant['tanggalLahir'];
    $jenisKelamin = $data['jenisKelamin'] ?? $applicant['jenisKelamin'];
    $noTelpon = $data['noTelpon'] ?? $applicant['noTelpon'];
    
    $ipk = $applicant['ipk'];
    if (isset($data['ipk']) && $data['ipk'] !== '') {
        $ipk = floatval($data['ipk']);
    }

    $waktuKuliah = $data['waktuKuliah'] ?? $applicant['waktuKuliah'];

    // Handle file uploads
    $fileTranskrip = handleFileUpload('file_transkip', ['application/pdf'], false) ?? $applicant['file_transkip'];
    $fileFoto = handleFileUpload('file_foto', [], true) ?? $applicant['file_foto'];
    $fileSuratIzin = handleFileUpload('file_surat_izin', ['application/pdf'], false) ?? $applicant['file_surat_izin'];

    // Handle user updates
    $stmtUser = $db->prepare("SELECT kelas, semester FROM users WHERE id = ?");
    $stmtUser->execute([$currentUser['id']]);
    $user = $stmtUser->fetch();

    $kelas = $data['kelas'] ?? $user['kelas'];
    $semester = $user['semester'];
    if (isset($data['semester']) && $data['semester'] !== '') {
        $semester = intval($data['semester']);
    }

    try {
        $db->beginTransaction();

        // Update user details
        $stmtUpdateUser = $db->prepare("UPDATE users SET kelas = ?, semester = ? WHERE id = ?");
        $stmtUpdateUser->execute([$kelas, $semester, $currentUser['id']]);

        // Update applicant details
        $stmtUpdateApp = $db->prepare("
            UPDATE applicants 
            SET motivasi = ?, alamat = ?, tempatLahir = ?, tanggalLahir = ?, 
                jenisKelamin = ?, noTelpon = ?, ipk = ?, waktuKuliah = ?, 
                file_transkip = ?, file_foto = ?, file_surat_izin = ?, updated_at = NOW()
            WHERE user_id = ?
        ");
        $stmtUpdateApp->execute([
            $motivasi, $alamat, $tempatLahir, $tanggalLahir,
            $jenisKelamin, $noTelpon, $ipk, $waktuKuliah,
            $fileTranskrip, $fileFoto, $fileSuratIzin, $currentUser['id']
        ]);

        $db->commit();
        sendJson(['message' => 'Data berhasil diperbarui']);

    } catch (Exception $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        sendError($e->getMessage(), 500);
    }
}

/**
 * Handle applicant resignation
 */
function resignApplicant($currentUser) {
    $db = getPDO();
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    if (empty($data['reason'])) {
        sendError("Alasan pengunduran diri wajib diisi", 400);
    }
    
    $reason = trim($data['reason']);

    try {
        $db->beginTransaction();

        // Update user to inactive
        $stmtUser = $db->prepare("UPDATE users SET is_active = FALSE WHERE id = ?");
        $stmtUser->execute([$currentUser['id']]);

        // Update applicant status and reason
        $stmtApp = $db->prepare("
            UPDATE applicants 
            SET status = 'rejected', resign_reason = ?, updated_at = NOW() 
            WHERE user_id = ?
        ");
        $stmtApp->execute([$reason, $currentUser['id']]);

        $db->commit();
        sendJson(['message' => 'Berhasil mengundurkan diri']);
    } catch (Exception $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        sendError($e->getMessage(), 500);
    }
}

/**
 * Stream parental letter template
 */
function downloadSuratIzinTemplate($currentUser) {
    $db = getPDO();

    $stmt = $db->prepare("SELECT status FROM applicants WHERE user_id = ? AND deleted_at IS NULL");
    $stmt->execute([$currentUser['id']]);
    $applicant = $stmt->fetch();

    if (!$applicant) {
        sendError("Data pendaftaran tidak ditemukan", 404);
    }



    $filePath = __DIR__ . '/../templates/surat_izin_orang_tua.pdf';
    if (!file_exists($filePath)) {
        sendError("Template file not found", 404);
    }



    header('Content-Type: application/pdf');
    header('Content-Disposition: attachment; filename="surat_izin_orang_tua.pdf"');
    header('Content-Length: ' . filesize($filePath));
    readfile($filePath);
    exit;
}



/**
 * Stream an uploaded file.
 */
function serveUploadedFile($filename) {
    $safeFilename = basename($filename);
    if ($safeFilename === '') {
        sendError('File not found', 404);
    }

    $filePath = getUploadDirectory() . $safeFilename;
    if (!file_exists($filePath) || !is_file($filePath)) {
        sendError('File not found', 404);
    }

    $mimeType = function_exists('mime_content_type') ? mime_content_type($filePath) : false;
    if (!$mimeType) {
        $ext = strtolower(pathinfo($safeFilename, PATHINFO_EXTENSION));
        $mimes = [
            'pdf'  => 'application/pdf',
            'jpg'  => 'image/jpeg',
            'jpeg' => 'image/jpeg',
            'png'  => 'image/png',
            'gif'  => 'image/gif'
        ];
        $mimeType = $mimes[$ext] ?? 'application/octet-stream';
    }
    header('Content-Type: ' . $mimeType);
    header('Content-Length: ' . filesize($filePath));
    header('Content-Disposition: inline; filename="' . $safeFilename . '"');
    readfile($filePath);
    exit;
}
