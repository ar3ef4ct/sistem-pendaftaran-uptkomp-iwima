<?php

// Load configurations and utilities
require_once __DIR__ . '/utils/env.php';
require_once __DIR__ . '/utils/response.php';
require_once __DIR__ . '/middleware/auth.php';

// Load controllers
require_once __DIR__ . '/controllers/auth.controller.php';
require_once __DIR__ . '/controllers/applicant.controller.php';
require_once __DIR__ . '/controllers/admin.controller.php';
require_once __DIR__ . '/controllers/announcement.controller.php';
require_once __DIR__ . '/controllers/notes.controller.php';
require_once __DIR__ . '/controllers/landing.controller.php';

// Initialize environment variables
loadEnv();

// CORS Settings
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowedOrigins = array_filter(array_map('trim', explode(',', env('FRONTEND_ORIGINS', ''))));

function isAllowedOrigin($origin, $allowedOrigins) {
    if (empty($origin)) return true;
    if (in_array($origin, $allowedOrigins)) return true;
    $host = parse_url($origin, PHP_URL_HOST);
    if (!$host) return false;
    if ($host === 'localhost' || $host === '127.0.0.1') return true;
    if (preg_match('/^(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[0-1])\.)/', $host)) return true;
    return false;
}

if (isAllowedOrigin($origin, $allowedOrigins)) {
    header("Access-Control-Allow-Origin: " . ($origin ?: "*"));
}
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Access-Control-Allow-Credentials: true");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Request path parsing
$requestMethod = $_SERVER['REQUEST_METHOD'];
$requestPath = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

$apiPos = strpos($requestPath, '/api');
if ($apiPos !== false) {
    $routePath = substr($requestPath, $apiPos + 4);
} else {
    $routePath = $requestPath;
}

$routePath = preg_replace('#^/index\.php#', '', $routePath);
$routePath = '/' . ltrim($routePath, '/');

$routeHandled = false;

function route($method, $pattern, $handler, $requestMethod, $routePath) {
    global $routeHandled;
    if ($routeHandled) return;
    if (strtoupper($method) !== strtoupper($requestMethod)) return;

    $patternRegex = preg_replace('/:([a-zA-Z0-9_]+)/', '(?P<$1>[^/]+)', $pattern);
    $patternRegex = '#^' . $patternRegex . '/?$#';

    if (preg_match($patternRegex, $routePath, $matches)) {
        $routeHandled = true;
        $params = array_filter($matches, 'is_string', ARRAY_FILTER_USE_KEY);
        try {
            $handler($params);
        } catch (Exception $e) {
            sendError($e->getMessage(), 500);
        }
    }
}

// -- Health --------------------------------------------------------------------
route('GET', '/health', function() {
    sendJson(['ok' => true, 'service' => 'upt-lab-server-php']);
}, $requestMethod, $routePath);

// -- Auth ----------------------------------------------------------------------
route('POST', '/register', function() { registerApplicant(); }, $requestMethod, $routePath);
route('POST', '/login',    function() { loginApplicant(); },    $requestMethod, $routePath);
route('POST', '/admin/login', function() { loginAdmin(); },     $requestMethod, $routePath);

route('GET', '/me', function() {
    $user = authenticate(); me($user);
}, $requestMethod, $routePath);

route('PUT', '/change-password', function() {
    $user = authenticate(); changePassword($user);
}, $requestMethod, $routePath);

// -- Admin � Applicant Management ----------------------------------------------
route('GET', '/admin/applicants', function() {
    $user = authenticate(); requireRole($user, 'admin'); listApplicants($user);
}, $requestMethod, $routePath);

route('PUT', '/admin/applicants/:id', function($params) {
    $user = authenticate(); requireRole($user, 'admin'); updateApplicant($user, $params['id']);
}, $requestMethod, $routePath);

route('DELETE', '/admin/applicants/:id', function($params) {
    $user = authenticate(); requireRole($user, 'admin'); softDeleteApplicant($user, $params['id']);
}, $requestMethod, $routePath);


// -- Applicant -----------------------------------------------------------------
route('GET', '/my-status', function() {
    $user = authenticate(); requireRole($user, 'applicant'); myStatus($user);
}, $requestMethod, $routePath);

route('GET', '/uploads/:filename', function($params) {
    serveUploadedFile($params['filename']);
}, $requestMethod, $routePath);

route('PUT', '/my-profile', function() {
    $user = authenticate(); requireRole($user, 'applicant'); updateMyProfile($user);
}, $requestMethod, $routePath);

route('POST', '/my-profile', function() {
    $user = authenticate(); requireRole($user, 'applicant'); updateMyProfile($user);
}, $requestMethod, $routePath);

route('GET', '/applicants/surat-izin/template', function() {
    $user = authenticate(); requireRole($user, 'applicant'); downloadSuratIzinTemplate($user);
}, $requestMethod, $routePath);

route('POST', '/my-resign', function() {
    $user = authenticate(); requireRole($user, 'applicant'); resignApplicant($user);
}, $requestMethod, $routePath);

route('PUT', '/admin/applicants/:id/reactivate', function($params) {
    $user = authenticate(); requireRole($user, 'admin'); reactivateApplicant($user, $params['id']);
}, $requestMethod, $routePath);

route('PUT', '/admin/applicants/:id/reset-password', function($params) {
    $user = authenticate(); requireRole($user, 'admin'); resetApplicantPassword($user, $params['id']);
}, $requestMethod, $routePath);

// -- Applicant Notes (Admin) ---------------------------------------------------
route('GET', '/admin/applicants/:id/notes', function($params) {
    $user = authenticate(); requireRole($user, 'admin'); getNotesForApplicant($user, $params['id']);
}, $requestMethod, $routePath);

route('POST', '/admin/applicants/:id/notes', function($params) {
    $user = authenticate(); requireRole($user, 'admin'); createNote($user, $params['id']);
}, $requestMethod, $routePath);

route('PUT', '/admin/notes/:id/close', function($params) {
    $user = authenticate(); requireRole($user, 'admin'); closeNote($user, $params['id']);
}, $requestMethod, $routePath);

// -- Applicant Notes (Applicant) -----------------------------------------------
route('GET', '/my-notes', function() {
    $user = authenticate(); requireRole($user, 'applicant'); getMyNotes($user);
}, $requestMethod, $routePath);

route('PUT', '/my-notes/:id/respond', function($params) {
    $user = authenticate(); requireRole($user, 'applicant'); respondToNote($user, $params['id']);
}, $requestMethod, $routePath);

// -- Announcements (kept for landing page admin management) --------------------
$announcementsGetHandler = function() {
    $user = optionalAuthenticate(); getAllAnnouncements($user);
};
route('GET', '/announcements',       $announcementsGetHandler, $requestMethod, $routePath);
route('GET', '/admin/announcements', $announcementsGetHandler, $requestMethod, $routePath);

$announcementGetByIdHandler = function($params) { getAnnouncementById($params['id']); };
route('GET', '/announcements/:id',       $announcementGetByIdHandler, $requestMethod, $routePath);
route('GET', '/admin/announcements/:id', $announcementGetByIdHandler, $requestMethod, $routePath);

$announcementCreateHandler = function() {
    $user = authenticate(); requireRole($user, 'admin'); createAnnouncement($user);
};
route('POST', '/announcements',       $announcementCreateHandler, $requestMethod, $routePath);
route('POST', '/admin/announcements', $announcementCreateHandler, $requestMethod, $routePath);

$announcementUpdateHandler = function($params) {
    $user = authenticate(); requireRole($user, 'admin'); updateAnnouncement($user, $params['id']);
};
route('PUT', '/announcements/:id',       $announcementUpdateHandler, $requestMethod, $routePath);
route('PUT', '/admin/announcements/:id', $announcementUpdateHandler, $requestMethod, $routePath);

$announcementDeleteHandler = function($params) {
    $user = authenticate(); requireRole($user, 'admin'); deleteAnnouncement($user, $params['id']);
};
route('DELETE', '/announcements/:id',       $announcementDeleteHandler, $requestMethod, $routePath);
route('DELETE', '/admin/announcements/:id', $announcementDeleteHandler, $requestMethod, $routePath);

// -- Landing Content  Public (no auth) ---------------------------------------
route('GET', '/public/popup',         function() { getPopupSettings(); },       $requestMethod, $routePath);
route('GET', '/public/announcements', function() { getPublicAnnouncements(); }, $requestMethod, $routePath);
route('GET', '/public/timelines',     function() { getTimelines(); },           $requestMethod, $routePath);
route('GET', '/public/activities',    function() { getActivities(); },          $requestMethod, $routePath);
route('GET', '/public/galleries',     function() { getGalleries(); },           $requestMethod, $routePath);

// -- Landing Content  Admin CRUD ----------------------------------------------
route('POST',   '/admin/upload',        function()        { $u = authenticate(); requireRole($u,'admin'); uploadGenericImage(); },         $requestMethod, $routePath);
route('PUT',    '/admin/popup',         function()        { $u = authenticate(); requireRole($u,'admin'); updatePopupSettings(); },        $requestMethod, $routePath);
route('POST',   '/admin/timelines',     function()        { $u = authenticate(); requireRole($u,'admin'); createTimeline(); },             $requestMethod, $routePath);
route('PUT',    '/admin/timelines/:id', function($params) { $u = authenticate(); requireRole($u,'admin'); updateTimeline($params['id']); }, $requestMethod, $routePath);
route('DELETE', '/admin/timelines/:id', function($params) { $u = authenticate(); requireRole($u,'admin'); deleteTimeline($params['id']); }, $requestMethod, $routePath);

route('POST',   '/admin/activities',     function()        { $u = authenticate(); requireRole($u,'admin'); createActivity(); },              $requestMethod, $routePath);
route('PUT',    '/admin/activities/:id', function($params) { $u = authenticate(); requireRole($u,'admin'); updateActivity($params['id']); }, $requestMethod, $routePath);
route('DELETE', '/admin/activities/:id', function($params) { $u = authenticate(); requireRole($u,'admin'); deleteActivity($params['id']); }, $requestMethod, $routePath);

route('POST',   '/admin/galleries',     function()        { $u = authenticate(); requireRole($u,'admin'); createGallery(); },              $requestMethod, $routePath);
route('PUT',    '/admin/galleries/:id', function($params) { $u = authenticate(); requireRole($u,'admin'); updateGallery($params['id']); }, $requestMethod, $routePath);
route('DELETE', '/admin/galleries/:id', function($params) { $u = authenticate(); requireRole($u,'admin'); deleteGallery($params['id']); }, $requestMethod, $routePath);

// -- Fallback -------------------------------------------------------------------
if (!$routeHandled) {
    sendError("Endpoint not found", 404);
}
