<?php

require_once __DIR__ . '/env.php';

/**
 * Base64URL encode helper.
 */
function base64UrlEncode($data) {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

/**
 * Base64URL decode helper.
 */
function base64UrlDecode($data) {
    return base64_decode(strtr($data, '-_', '+/'));
}

/**
 * Encode a JWT token.
 *
 * @param array $payload
 * @param string|null $secret
 * @return string
 */
function encodeJWT($payload, $secret = null) {
    if (!$secret) {
        $secret = env('JWT_SECRET', '');
    }

    $header = json_encode(['alg' => 'HS256', 'typ' => 'JWT']);
    
    // Add default expiration (7 days) if not specified
    if (!isset($payload['exp'])) {
        $payload['exp'] = time() + (7 * 24 * 60 * 60);
    }

    $base64UrlHeader = base64UrlEncode($header);
    $base64UrlPayload = base64UrlEncode(json_encode($payload));
    
    $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, $secret, true);
    $base64UrlSignature = base64UrlEncode($signature);

    return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
}

/**
 * Decode and verify a JWT token.
 *
 * @param string $token
 * @param string|null $secret
 * @return array|null
 */
function decodeJWT($token, $secret = null) {
    if (!$secret) {
        $secret = env('JWT_SECRET', '');
    }

    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return null;
    }

    list($base64UrlHeader, $base64UrlPayload, $base64UrlSignature) = $parts;
    
    $signature = base64UrlDecode($base64UrlSignature);
    $expectedSignature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, $secret, true);

    if (!hash_equals($signature, $expectedSignature)) {
        return null;
    }

    $payload = json_decode(base64UrlDecode($base64UrlPayload), true);

    // Validate expiration
    if (isset($payload['exp']) && $payload['exp'] < time()) {
        return null;
    }

    return $payload;
}
