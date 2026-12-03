<?php

/**
 * Send JSON response and exit.
 *
 * @param array|object $data
 * @param int $statusCode
 * @return void
 */
function sendJson($data, $statusCode = 200) {
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Send error response and exit.
 *
 * @param string $message
 * @param int $statusCode
 * @return void
 */
function sendError($message, $statusCode = 500) {
    sendJson(['message' => $message], $statusCode);
}
