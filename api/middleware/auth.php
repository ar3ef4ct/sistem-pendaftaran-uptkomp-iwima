<?php

require_once __DIR__ . '/../utils/jwt.php';
require_once __DIR__ . '/../utils/response.php';

/**
 * Authenticate the request using Bearer JWT.
 * Exits with 401 if unauthorized.
 *
 * @return array
 */
function authenticate() {
    $headers = getallheaders();
    $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';

    if (empty($authHeader) || strpos($authHeader, 'Bearer ') !== 0) {
        sendError('Unauthorized', 401);
    }

    $token = substr($authHeader, 7);
    $user = decodeJWT($token);

    if (!$user) {
        sendError('Invalid or expired token', 401);
    }

    return $user;
}

/**
 * Optionally authenticate the request.
 * Does not exit on failure, returns null instead.
 *
 * @return array|null
 */
function optionalAuthenticate() {
    $headers = getallheaders();
    $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';

    if (empty($authHeader) || strpos($authHeader, 'Bearer ') !== 0) {
        return null;
    }

    $token = substr($authHeader, 7);
    $user = decodeJWT($token);

    return $user ?: null;
}

/**
 * Validate that the authenticated user has one of the allowed roles.
 * Exits with 403 if forbidden.
 *
 * @param array|null $user
 * @param string ...$roles
 * @return void
 */
function requireRole($user, ...$roles) {
    if (!$user || !isset($user['role']) || !in_array($user['role'], $roles)) {
        sendError('Forbidden', 403);
    }
}
