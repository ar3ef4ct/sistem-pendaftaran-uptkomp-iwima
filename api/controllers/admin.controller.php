<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/response.php';

/**
 * Log admin activity helper
 */
function createActivityLog($db, $adminId, $action, $description) {
    $stmt = $db->prepare("
        INSERT INTO activity_logs (admin_id, action, description, created_at)
        VALUES (?, ?, ?, NOW())
    ");
    $stmt->execute([$adminId, $action, $description]);
}

/**
 * List all applicants
 */
function listApplicants($currentUser) {
    $db = getPDO();

    $search = $_GET['search'] ?? '';
    $status = $_GET['status'] ?? '';
    $page = isset($_GET['page']) ? intval($_GET['page']) : 1;
    $limit = isset($_GET['limit']) ? intval($_GET['limit']) : 999999;
    $skip = ($page - 1) * $limit;

    $whereClauses = ["u.role = 'applicant'", "a.deleted_at IS NULL"];
    $binds = [];

    if ($search !== '') {
        $whereClauses[] = "(u.nim LIKE :search OR u.nama LIKE :search_name)";
        $binds[':search'] = "%$search%";
        $binds[':search_name'] = "%$search%";
    }

    if ($status !== '') {
        $whereClauses[] = "a.status = :status";
        $binds[':status'] = $status;
    }

    $whereSql = implode(' AND ', $whereClauses);

    try {
        // Count query
        $countStmt = $db->prepare("SELECT COUNT(*) FROM users u INNER JOIN applicants a ON u.id = a.user_id WHERE {$whereSql}");
        foreach ($binds as $key => $val) {
            $countStmt->bindValue($key, $val);
        }
        $countStmt->execute();
        $total = intval($countStmt->fetchColumn());

        // Select query
        $dataStmt = $db->prepare("
            SELECT u.id, u.nim, u.nama, u.kelas, u.semester, u.role, u.created_at, u.is_active,
                   a.id as app_id, a.motivasi, a.file_transkip, a.file_foto, a.alamat, a.tempatLahir, 
                   a.tanggalLahir, a.jenisKelamin, a.noTelpon, a.ipk, a.waktuKuliah, 
                   a.file_surat_izin, a.status, a.catatan_admin, a.deleted_at, a.resign_reason,
                   a.created_at as app_created_at, a.updated_at as app_updated_at
            FROM users u
            INNER JOIN applicants a ON u.id = a.user_id
            WHERE {$whereSql}
            ORDER BY u.created_at DESC
            LIMIT :skip, :limit
        ");

        foreach ($binds as $key => $val) {
            $dataStmt->bindValue($key, $val);
        }
        $dataStmt->bindValue(':skip', $skip, PDO::PARAM_INT);
        $dataStmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $dataStmt->execute();
        $rows = $dataStmt->fetchAll();

        // Map values to expected response structure
        $data = [];
        foreach ($rows as $row) {
            $data[] = [
                'id' => intval($row['id']),
                'nim' => $row['nim'],
                'nama' => $row['nama'],
                'kelas' => $row['kelas'],
                'semester' => $row['semester'] !== null ? intval($row['semester']) : null,
                'role' => $row['role'],
                'isActive' => (bool)$row['is_active'],
                'createdAt' => (new DateTime($row['created_at']))->format('Y-m-d\TH:i:s.v\Z'),
                'applicant' => [
                    'id' => intval($row['app_id']),
                    'userId' => intval($row['id']),
                    'motivasi' => $row['motivasi'],
                    'fileTranskrip' => $row['file_transkip'],
                    'fileFoto' => $row['file_foto'],
                    'alamat' => $row['alamat'],
                    'tempatLahir' => $row['tempatLahir'],
                    'tanggalLahir' => $row['tanggalLahir'] ? (new DateTime($row['tanggalLahir']))->format('Y-m-d\TH:i:s.v\Z') : null,
                    'jenisKelamin' => $row['jenisKelamin'],
                    'noTelpon' => $row['noTelpon'],
                    'ipk' => $row['ipk'] !== null ? floatval($row['ipk']) : null,
                    'waktuKuliah' => $row['waktuKuliah'],
                    'fileSuratIzin' => $row['file_surat_izin'],
                    'status' => $row['status'],
                    'catatanAdmin' => $row['catatan_admin'],
                    'resignReason' => $row['resign_reason'],
                    'deletedAt' => $row['deleted_at'] ? (new DateTime($row['deleted_at']))->format('Y-m-d\TH:i:s.v\Z') : null,
                    'createdAt' => (new DateTime($row['app_created_at']))->format('Y-m-d\TH:i:s.v\Z'),
                    'updatedAt' => (new DateTime($row['app_updated_at']))->format('Y-m-d\TH:i:s.v\Z')
                ]
            ];
        }

        sendJson([
            'data' => $data,
            'meta' => [
                'total' => $total,
                'page' => $page,
                'limit' => $limit
            ]
        ]);

    } catch (Exception $e) {
        sendError($e->getMessage(), 500);
    }
}

/**
 * Update applicant status or administrative notes
 */
function updateApplicant($currentUser, $id) {
    $db = getPDO();
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;

    $stmt = $db->prepare("
        SELECT u.*, a.status as app_status, a.catatan_admin
        FROM users u
        INNER JOIN applicants a ON u.id = a.user_id
        WHERE u.id = ? AND a.deleted_at IS NULL
    ");
    $stmt->execute([$id]);
    $user = $stmt->fetch();

    if (!$user) {
        sendError("Pendaftar tidak ditemukan", 404);
    }

    $status = $data['status'] ?? null;
    $catatanAdmin = $data['catatanAdmin'] ?? null;

    $newStatus = $status ?? $user['app_status'];
    // If status is updated, we clear the administrative note, otherwise merge or keep old
    $newCatatan = $status !== null ? null : ($catatanAdmin ?? $user['catatan_admin']);

    try {
        $db->beginTransaction();

        $stmtUpdate = $db->prepare("
            UPDATE applicants 
            SET status = ?, catatan_admin = ?, updated_at = NOW() 
            WHERE user_id = ?
        ");
        $stmtUpdate->execute([$newStatus, $newCatatan, $id]);

        createActivityLog($db, $currentUser['id'], 'update_applicant', "Update status pendaftar {$user['nim']} menjadi {$newStatus}.");

        $db->commit();

        // Get updated applicant details
        $stmtGetUpdated = $db->prepare("SELECT * FROM applicants WHERE user_id = ?");
        $stmtGetUpdated->execute([$id]);
        $updated = $stmtGetUpdated->fetch();

        sendJson([
            'message' => 'Data pendaftar berhasil diperbarui',
            'applicant' => [
                'id' => intval($updated['id']),
                'userId' => intval($updated['user_id']),
                'status' => $updated['status'],
                'catatanAdmin' => $updated['catatan_admin']
            ]
        ]);

    } catch (Exception $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        sendError($e->getMessage(), 500);
    }
}

/**
 * Soft delete an applicant
 */
function softDeleteApplicant($currentUser, $id) {
    $db = getPDO();

    $stmt = $db->prepare("
        SELECT u.*, a.id as app_id
        FROM users u
        INNER JOIN applicants a ON u.id = a.user_id
        WHERE u.id = ? AND a.deleted_at IS NULL
    ");
    $stmt->execute([$id]);
    $user = $stmt->fetch();

    if (!$user) {
        sendError("Pendaftar tidak ditemukan", 404);
    }

    try {
        $db->beginTransaction();

        $stmtUpdate = $db->prepare("UPDATE applicants SET deleted_at = NOW(), updated_at = NOW() WHERE user_id = ?");
        $stmtUpdate->execute([$id]);

        createActivityLog($db, $currentUser['id'], 'soft_delete_applicant', "Soft delete pendaftar {$user['nim']}");

        $db->commit();
        sendJson(['message' => 'Pendaftar berhasil dihapus (soft delete)']);

    } catch (Exception $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        sendError($e->getMessage(), 500);
    }
}

/**
 * Reactivate an applicant account
 */
function reactivateApplicant($currentUser, $id) {
    $db = getPDO();

    $stmt = $db->prepare("
        SELECT u.*, a.id as app_id
        FROM users u
        INNER JOIN applicants a ON u.id = a.user_id
        WHERE u.id = ? AND a.deleted_at IS NULL
    ");
    $stmt->execute([$id]);
    $user = $stmt->fetch();

    if (!$user) {
        sendError("Pendaftar tidak ditemukan", 404);
    }

    try {
        $db->beginTransaction();

        $stmtUser = $db->prepare("UPDATE users SET is_active = TRUE WHERE id = ?");
        $stmtUser->execute([$id]);

        $stmtApp = $db->prepare("UPDATE applicants SET status = 'pending', resign_reason = NULL, updated_at = NOW() WHERE user_id = ?");
        $stmtApp->execute([$id]);

        createActivityLog($db, $currentUser['id'], 'reactivate_applicant', "Mengaktifkan kembali pendaftar {$user['nim']}");

        $db->commit();
        sendJson(['message' => 'Akun pendaftar berhasil diaktifkan kembali']);

    } catch (Exception $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        sendError($e->getMessage(), 500);
    }
}


/**
 * Reset user password to their NIM and return the temporary password once.
 * Admin-only action; activity is logged.
 */
function resetApplicantPassword($currentUser, $id) {
    $db = getPDO();

    $stmt = $db->prepare("SELECT u.* FROM users u INNER JOIN applicants a ON u.id = a.user_id WHERE u.id = ? AND a.deleted_at IS NULL");
    $stmt->execute([$id]);
    $user = $stmt->fetch();

    if (!$user) {
        sendError("Pendaftar tidak ditemukan", 404);
    }

    try {
        $db->beginTransaction();

        // Set password to the NIM (temporary). Admin will see this once in response.
        $temporaryPassword = $user['nim'];
        $hashedPassword = password_hash($temporaryPassword, PASSWORD_BCRYPT);

        // Some installations may not have an `updated_at` column on `users`.
        // Check and use the appropriate UPDATE statement to avoid SQL errors.
        $colStmt = $db->prepare("SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'users' AND column_name = 'updated_at'");
        $colStmt->execute();
        $hasUpdatedAt = (int)$colStmt->fetchColumn() > 0;

        if ($hasUpdatedAt) {
            $stmtUpdate = $db->prepare("UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?");
            $stmtUpdate->execute([$hashedPassword, $id]);
        } else {
            $stmtUpdate = $db->prepare("UPDATE users SET password = ? WHERE id = ?");
            $stmtUpdate->execute([$hashedPassword, $id]);
        }

        createActivityLog($db, $currentUser['id'], 'reset_password', "Reset password pendaftar {$user['nim']} oleh admin {$currentUser['id']}");

        $db->commit();

        sendJson([
            'message' => 'Password berhasil direset',
            'newPassword' => $temporaryPassword
        ]);

    } catch (Exception $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        sendError($e->getMessage(), 500);
    }
}


