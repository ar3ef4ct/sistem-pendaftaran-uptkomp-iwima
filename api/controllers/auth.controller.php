<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/response.php';
require_once __DIR__ . '/../utils/jwt.php';

/**
 * Handle register applicant
 */
function registerApplicant() {
    $db = getPDO();
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;

    $required = [
        'nim', 'nama', 'alamat', 'tempatLahir', 'tanggalLahir', 
        'jenisKelamin', 'noTelpon', 'kelas', 'semester', 'waktuKuliah', 
        'ipk', 'motivasi'
    ];

    foreach ($required as $field) {
        if (!isset($data[$field]) || trim($data[$field]) === '') {
            sendError("Data pendaftaran belum lengkap", 400);
        }
    }

    $nim = trim($data['nim']);
    $nama = trim($data['nama']);
    $alamat = trim($data['alamat']);
    $tempatLahir = trim($data['tempatLahir']);
    $tanggalLahir = trim($data['tanggalLahir']);
    $jenisKelamin = trim($data['jenisKelamin']);
    $noTelpon = trim($data['noTelpon']);
    $kelas = trim($data['kelas']);
    $semester = intval($data['semester']);
    $waktuKuliah = trim($data['waktuKuliah']);
    $ipk = floatval($data['ipk']);
    $motivasi = trim($data['motivasi']);

    try {
        // Start transaction
        $db->beginTransaction();

        // Check if user already exists
        $stmt = $db->prepare("
            SELECT u.*, a.deleted_at as app_deleted_at, a.id as app_id
            FROM users u
            LEFT JOIN applicants a ON u.id = a.user_id
            WHERE u.nim = ?
        ");
        $stmt->execute([$nim]);
        $existingUser = $stmt->fetch();

        $hashedPassword = password_hash($nim, PASSWORD_BCRYPT);

        if ($existingUser) {
            // If applicant exists and is soft-deleted, reactivate it
            if ($existingUser['app_id'] && $existingUser['app_deleted_at'] !== null) {
                // Update User
                $stmt = $db->prepare("UPDATE users SET nama = ?, password = ?, kelas = ?, semester = ? WHERE id = ?");
                $stmt->execute([$nama, $hashedPassword, $kelas, $semester, $existingUser['id']]);

                // Update Applicant
                $stmt = $db->prepare("
                    UPDATE applicants 
                    SET motivasi = ?, alamat = ?, tempatLahir = ?, tanggalLahir = ?, 
                        jenisKelamin = ?, noTelpon = ?, ipk = ?, waktuKuliah = ?, 
                        file_surat_izin = NULL, status = 'pending', deleted_at = NULL, catatan_admin = NULL
                    WHERE user_id = ?
                ");
                $stmt->execute([
                    $motivasi, $alamat, $tempatLahir, $tanggalLahir, 
                    $jenisKelamin, $noTelpon, $ipk, $waktuKuliah, 
                    $existingUser['id']
                ]);

                $db->commit();
                sendJson([
                    'message' => 'Pendaftaran diperbarui',
                    'data' => [
                        'id' => intval($existingUser['id']),
                        'nim' => $nim,
                        'nama' => $nama,
                        'role' => $existingUser['role']
                    ]
                ], 201);
            } else {
                $db->rollBack();
                sendError("NIM sudah terdaftar", 409);
            }
        } else {
            // Create user
            $stmt = $db->prepare("
                INSERT INTO users (nim, nama, password, kelas, semester, role, created_at)
                VALUES (?, ?, ?, ?, ?, 'applicant', NOW())
            ");
            $stmt->execute([$nim, $nama, $hashedPassword, $kelas, $semester]);
            $userId = $db->lastInsertId();

            // Create applicant
            $stmt = $db->prepare("
                INSERT INTO applicants (
                    user_id, motivasi, alamat, tempatLahir, tanggalLahir, 
                    jenisKelamin, noTelpon, ipk, waktuKuliah, 
                    file_surat_izin, file_transkip, file_foto, status, created_at, updated_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL, 'pending', NOW(), NOW())
            ");
            $stmt->execute([
                $userId, $motivasi, $alamat, $tempatLahir, $tanggalLahir,
                $jenisKelamin, $noTelpon, $ipk, $waktuKuliah
            ]);

            $db->commit();
            sendJson([
                'message' => 'Pendaftaran berhasil',
                'data' => [
                    'id' => intval($userId),
                    'nim' => $nim,
                    'nama' => $nama,
                    'role' => 'applicant'
                ]
            ], 201);
        }

    } catch (Exception $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        sendError($e->getMessage(), 500);
    }
}

/**
 * Handle login applicant
 */
function loginApplicant() {
    $db = getPDO();
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;

    if (!isset($data['nim']) || !isset($data['password'])) {
        sendError("NIM dan password wajib diisi", 400);
    }

    $nim = trim($data['nim']);
    $password = trim($data['password']);

    $stmt = $db->prepare("SELECT * FROM users WHERE nim = ? AND role = 'applicant'");
    $stmt->execute([$nim]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password'])) {
        sendError("NIM atau password salah", 401);
    }

    if (!$user['is_active']) {
        sendError("Akun Anda tidak aktif karena telah mengundurkan diri", 401);
    }

    $tokenPayload = [
        'id' => intval($user['id']),
        'role' => $user['role'],
        'nim' => $user['nim']
    ];
    $token = encodeJWT($tokenPayload);

    sendJson([
        'message' => 'Login berhasil',
        'token' => $token,
        'user' => [
            'id' => intval($user['id']),
            'nim' => $user['nim'],
            'nama' => $user['nama'],
            'role' => $user['role']
        ]
    ]);
}

/**
 * Handle login admin
 */
function loginAdmin() {
    $db = getPDO();
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;

    if (!isset($data['email']) || !isset($data['password'])) {
        sendError("Email dan password wajib diisi", 400);
    }

    $email = trim($data['email']);
    $password = trim($data['password']);

    $stmt = $db->prepare("SELECT * FROM admins WHERE email = ?");
    $stmt->execute([$email]);
    $admin = $stmt->fetch();

    if (!$admin || !password_verify($password, $admin['password'])) {
        sendError("Email atau password salah", 401);
    }

    $tokenPayload = [
        'id' => intval($admin['id']),
        'role' => 'admin',
        'email' => $admin['email']
    ];
    $token = encodeJWT($tokenPayload);

    sendJson([
        'message' => 'Login admin berhasil',
        'token' => $token,
        'user' => [
            'id' => intval($admin['id']),
            'name' => $admin['name'],
            'email' => $admin['email'],
            'role' => 'admin'
        ]
    ]);
}

/**
 * Retrieve current user profile
 */
function me($currentUser) {
    $db = getPDO();

    if ($currentUser['role'] === 'admin') {
        $stmt = $db->prepare("SELECT id, name, email, created_at FROM admins WHERE id = ?");
        $stmt->execute([$currentUser['id']]);
        $admin = $stmt->fetch();
        if ($admin) {
            // Format timestamps to ISO 8601
            $admin['created_at'] = (new DateTime($admin['created_at']))->format('Y-m-d\TH:i:s.v\Z');
            $admin['role'] = 'admin'; // ensure role exists
        }
        sendJson(['user' => $admin]);
    }

    // Applicant
    $stmt = $db->prepare("
        SELECT u.id, u.nim, u.nama, u.kelas, u.semester, u.role, u.created_at,
               a.id as app_id, a.motivasi, a.file_transkip, a.file_foto, a.alamat, a.tempatLahir, 
               a.tanggalLahir, a.jenisKelamin, a.noTelpon, a.ipk, a.waktuKuliah, 
               a.file_surat_izin, a.status, a.catatan_admin, a.deleted_at, 
               a.created_at as app_created_at, a.updated_at as app_updated_at
        FROM users u
        LEFT JOIN applicants a ON u.id = a.user_id
        WHERE u.id = ?
    ");
    $stmt->execute([$currentUser['id']]);
    $row = $stmt->fetch();

    if (!$row) {
        sendError('User not found', 404);
    }

    // Build standard structure
    $user = [
        'id' => intval($row['id']),
        'nim' => $row['nim'],
        'nama' => $row['nama'],
        'kelas' => $row['kelas'],
        'semester' => $row['semester'] !== null ? intval($row['semester']) : null,
        'role' => $row['role'],
        'created_at' => (new DateTime($row['created_at']))->format('Y-m-d\TH:i:s.v\Z'),
        'applicant' => null
    ];

    if ($row['app_id'] !== null) {
        $user['applicant'] = [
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
            'deletedAt' => $row['deleted_at'] ? (new DateTime($row['deleted_at']))->format('Y-m-d\TH:i:s.v\Z') : null,
            'createdAt' => (new DateTime($row['app_created_at']))->format('Y-m-d\TH:i:s.v\Z'),
            'updatedAt' => (new DateTime($row['app_updated_at']))->format('Y-m-d\TH:i:s.v\Z')
        ];
    }

    sendJson(['user' => $user]);
}

/**
 * Handle password changes
 */
function changePassword($currentUser) {
    $db = getPDO();
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;

    if (!isset($data['currentPassword']) || !isset($data['newPassword'])) {
        sendError("Password lama dan baru wajib diisi", 400);
    }

    $currentPassword = $data['currentPassword'];
    $newPassword = $data['newPassword'];

    if (strlen($newPassword) < 8) {
        sendError("Password baru minimal 8 karakter", 400);
    }

    if ($currentUser['role'] === 'admin') {
        $stmt = $db->prepare("SELECT password FROM admins WHERE id = ?");
        $stmt->execute([$currentUser['id']]);
        $user = $stmt->fetch();
    } else {
        $stmt = $db->prepare("SELECT password FROM users WHERE id = ?");
        $stmt->execute([$currentUser['id']]);
        $user = $stmt->fetch();
    }

    if (!$user || !password_verify($currentPassword, $user['password'])) {
        sendError("Password lama tidak valid", 401);
    }

    $hashedPassword = password_hash($newPassword, PASSWORD_BCRYPT);

    if ($currentUser['role'] === 'admin') {
        $stmt = $db->prepare("UPDATE admins SET password = ? WHERE id = ?");
        $stmt->execute([$hashedPassword, $currentUser['id']]);
    } else {
        $stmt = $db->prepare("UPDATE users SET password = ? WHERE id = ?");
        $stmt->execute([$hashedPassword, $currentUser['id']]);
    }

    sendJson(['message' => 'Password berhasil diubah']);
}
