<?php
/**
 * Gearpoint CRM — Contact form JSON API
 *
 * TASK 2–3: JSON POST, validation, PHPMailer, JSON errors.
 * TASK 6: Security headers, Content-Type/body limits, header-injection checks,
 *        request-type allowlist, optional CORS, vendor/composer blocked via .htaccess,
 *        no stack traces or SMTP details to clients.
 */
declare(strict_types=1);

use PHPMailer\PHPMailer\Exception as MailerException;
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;

const MAX_NAME           = 200;
const MAX_EMAIL          = 254;
const MAX_MESSAGE        = 10000;
const MAX_PHONE          = 50;
const MAX_REQUEST_TYPE   = 120;
const RECAPTCHA_VERIFY   = 'https://www.google.com/recaptcha/api/siteverify';
const DEFAULT_MAX_JSON  = 65536;
const RECAPTCHA_TOKEN_RX = '/^[A-Za-z0-9_\-]{20,2000}$/';

/** Must match src/constants/siteData.js REQUEST_TYPES */
const ALLOWED_REQUEST_TYPES = [
    'Non-Profit Consulting',
    'Custom App Development',
    'Support Services',
    'CRM Implementation',
    'Refund Request',
    'Service Request',
    'General Inquiry',
];

const JSON_INPUT_KEYS = [
    'name',
    'email',
    'message',
    'phone',
    'requestType',
    'recaptchaToken',
    'website',
];

/** JSON without JSON_THROW_ON_ERROR (requires PHP 7.3+; shared hosts may run 7.2). */
function api_json_encode($data): string
{
    $encoded = json_encode($data, JSON_UNESCAPED_SLASHES);
    if ($encoded === false) {
        error_log('[contact.php] json_encode failed: ' . json_last_error_msg());
        return '{"ok":false,"message":"Server response error.","detail":"JSON encode failed."}';
    }
    return $encoded;
}

/**
 * @return array<string, mixed>|null
 */
function api_json_decode(string $json): ?array
{
    $data = json_decode($json, true, 512);
    if (json_last_error() !== JSON_ERROR_NONE) {
        return null;
    }
    return is_array($data) ? $data : null;
}

/**
 * TASK 6 — Response headers for API responses (not secrets).
 */
function send_security_headers(): void
{
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Permissions-Policy: geolocation=(), microphone=(), camera=()');
}

/**
 * TASK 7 — Optional single-origin CORS (see config cors_allow_origin).
 */
function apply_cors_response_headers(?string $allowOrigin): void
{
    if ($allowOrigin === null || $allowOrigin === '') {
        return;
    }
    header('Access-Control-Allow-Origin: ' . $allowOrigin);
    header('Vary: Origin');
}

/**
 * @return array{0: ?string, 1: ?string} [matched origin or null, error reason for log]
 */
function resolve_cors_origin(array $config): array
{
    $configured = trim((string) ($config['cors_allow_origin'] ?? ''));
    if ($configured === '') {
        return [null, null];
    }
    $req = $_SERVER['HTTP_ORIGIN'] ?? '';
    if (!is_string($req) || $req === '') {
        return [null, 'missing_origin'];
    }
    $req = trim($req);
    if (!hash_equals($configured, $req)) {
        return [null, 'origin_mismatch'];
    }
    return [$req, null];
}

function json_response(int $httpCode, array $body, ?string $corsOrigin = null): never
{
    header('Content-Type: application/json; charset=utf-8');
    send_security_headers();
    apply_cors_response_headers($corsOrigin);
    http_response_code($httpCode);
    echo api_json_encode($body);
    exit;
}

function fatal_json_response(string $detail): void
{
    if (headers_sent()) {
        return;
    }
    header('Content-Type: application/json; charset=utf-8');
    http_response_code(500);
    echo api_json_encode([
        'ok'      => false,
        'message' => 'A server error occurred while processing your request.',
        'detail'  => sanitize_mail_detail($detail),
    ]);
}

function client_ip(): string
{
    $xff = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '';
    if (is_string($xff) && $xff !== '') {
        $parts = explode(',', $xff);
        $ip    = trim($parts[0]);
        if ($ip !== '') {
            return $ip;
        }
    }
    $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    return is_string($ip) ? $ip : '0.0.0.0';
}

function sanitize_line(string $s, int $maxLen): string
{
    $s = str_replace(["\0", "\r"], '', $s);
    $s = strip_tags($s);
    $s = trim($s);
    if (function_exists('mb_substr')) {
        return mb_substr($s, 0, $maxLen, 'UTF-8');
    }
    return substr($s, 0, $maxLen);
}

/**
 * Append to api/logs/contact.log (and PHP error_log). Never log passwords.
 */
function contact_log(bool $fileLogEnabled, string $level, string $message, array $context = []): void
{
    $line = date('c') . " [$level] $message";
    if ($context !== []) {
        $line .= ' ' . json_encode($context, JSON_UNESCAPED_SLASHES);
    }
    error_log('[contact.php] ' . $line);

    if (!$fileLogEnabled) {
        return;
    }

    $dir = __DIR__ . '/logs';
    if (!is_dir($dir) && !mkdir($dir, 0750, true) && !is_dir($dir)) {
        return;
    }

    @file_put_contents($dir . '/contact.log', $line . PHP_EOL, FILE_APPEND | LOCK_EX);
}

/** Brief, safe technical hint for the browser (no credentials). */
function sanitize_mail_detail(string $raw): string
{
    $s = preg_replace('/\b(password|passwd|pwd)\s*[:=]\s*\S+/i', '$1=[redacted]', $raw) ?? $raw;
    $s = str_replace(["\r", "\n"], ' ', $s);
    $s = trim($s);
    if (strlen($s) > 200) {
        $s = substr($s, 0, 197) . '...';
    }
    return $s === '' ? 'Mail transport reported an unknown error.' : $s;
}

register_shutdown_function(static function (): void {
    $error = error_get_last();
    if ($error === null) {
        return;
    }
    $fatalTypes = [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR];
    if (!in_array($error['type'], $fatalTypes, true)) {
        return;
    }
    $msg = $error['message'] . ' (' . basename($error['file']) . ':' . $error['line'] . ')';
    error_log('[contact.php] FATAL: ' . $msg);
    fatal_json_response($msg);
});

/**
 * @param array<string, mixed> $extra
 */
function mail_failure_response(
    ?string $corsOrigin,
    string $userMessage,
    string $technicalDetail,
    bool $fileLogEnabled,
    array $extra = []
): never {
    $detail = sanitize_mail_detail($technicalDetail);
    contact_log($fileLogEnabled, 'ERROR', $userMessage, array_merge(['detail' => $detail], $extra));
    json_response(500, [
        'ok'      => false,
        'message' => $userMessage,
        'detail'  => $detail,
    ], $corsOrigin);
}

/** TASK 6 — Block SMTP header injection via name/email fields */
function contains_header_injection(string $s): bool
{
    return strpbrk($s, "\r\n") !== false;
}

function rate_limit_allow(string $ip, array $config): bool
{
    $max    = (int) ($config['rate_limit_max'] ?? 8);
    $window = (int) ($config['rate_limit_window_seconds'] ?? 900);
    if ($max < 1) {
        $max = 8;
    }
    if ($window < 60) {
        $window = 900;
    }

    $dir = __DIR__ . '/data/ratelimit';
    if (!is_dir($dir) && !mkdir($dir, 0750, true) && !is_dir($dir)) {
        return false;
    }

    $key  = hash('sha256', $ip . '|contact');
    $path = $dir . '/' . $key . '.json';
    $now  = time();

    $count        = 0;
    $windowStart  = $now;
    $lockPath     = $path . '.lock';
    $fh           = fopen($lockPath, 'cb');
    if ($fh === false) {
        return false;
    }
    if (!flock($fh, LOCK_EX)) {
        fclose($fh);
        return false;
    }

    try {
        if (is_readable($path)) {
            $raw = file_get_contents($path);
            $row = is_string($raw) ? json_decode($raw, true) : null;
            if (is_array($row) && isset($row['window_start'], $row['count'])) {
                $windowStart = (int) $row['window_start'];
                $count       = (int) $row['count'];
                if ($now - $windowStart >= $window) {
                    $windowStart = $now;
                    $count       = 0;
                }
            }
        }
        if ($count >= $max) {
            return false;
        }
        $count++;
        $payload = api_json_encode(['window_start' => $windowStart, 'count' => $count]);
        file_put_contents($path, $payload, LOCK_EX);
    } finally {
        flock($fh, LOCK_UN);
        fclose($fh);
    }

    return true;
}

function verify_recaptcha(string $secret, string $token, string $remoteIp): bool
{
    $secret = trim($secret);
    $token  = trim($token);
    if ($secret === '' || $token === '' || !preg_match(RECAPTCHA_TOKEN_RX, $token)) {
        return false;
    }

    $post = http_build_query([
        'secret'   => $secret,
        'response' => $token,
        'remoteip' => $remoteIp,
    ], '', '&', PHP_QUERY_RFC3986);

    if (function_exists('curl_init')) {
        $ch = curl_init(RECAPTCHA_VERIFY);
        if ($ch === false) {
            return false;
        }
        curl_setopt_array($ch, [
            CURLOPT_POST               => true,
            CURLOPT_POSTFIELDS         => $post,
            CURLOPT_RETURNTRANSFER     => true,
            CURLOPT_CONNECTTIMEOUT     => 5,
            CURLOPT_TIMEOUT            => 8,
            CURLOPT_HTTPHEADER         => ['Content-Type: application/x-www-form-urlencoded'],
        ]);
        if (defined('CURLOPT_PROTOCOLS') && defined('CURLPROTO_HTTPS')) {
            curl_setopt($ch, CURLOPT_PROTOCOLS, CURLPROTO_HTTPS);
        }
        if (defined('CURLOPT_REDIR_PROTOCOLS') && defined('CURLPROTO_HTTPS')) {
            curl_setopt($ch, CURLOPT_REDIR_PROTOCOLS, CURLPROTO_HTTPS);
        }
        $raw = curl_exec($ch);
        curl_close($ch);
        if ($raw === false || !is_string($raw)) {
            return false;
        }
    } else {
        $ctx = stream_context_create([
            'http' => [
                'method'  => 'POST',
                'header'  => "Content-Type: application/x-www-form-urlencoded\r\nContent-Length: " . strlen($post) . "\r\n",
                'content' => $post,
                'timeout' => 8,
            ],
        ]);
        $raw = @file_get_contents(RECAPTCHA_VERIFY, false, $ctx);
        if ($raw === false || !is_string($raw)) {
            return false;
        }
    }

    $data = json_decode($raw, true);
    return is_array($data) && !empty($data['success']);
}

// ── Config (needed for OPTIONS + POST) ───────────────────────────────────────
$configPath = __DIR__ . '/config.php';
if (!is_readable($configPath)) {
    json_response(500, [
        'ok'      => false,
        'message' => 'Service is not configured.',
        'detail'  => 'Missing public_html/api/config.php — copy from config.php.example.',
    ], null);
}

/** @var array<string, mixed> $config */
$config = require $configPath;

[$corsOrigin, $corsErr] = resolve_cors_origin($config);

// ── TASK 6 — CORS preflight ──────────────────────────────────────────────────
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    $configured = trim((string) ($config['cors_allow_origin'] ?? ''));
    if ($configured === '') {
        json_response(405, ['ok' => false, 'message' => 'Method not allowed.'], null);
    }
    if ($corsOrigin === null) {
        error_log('[contact.php] CORS preflight rejected: ' . ($corsErr ?? 'unknown'));
        send_security_headers();
        header('Content-Type: application/json; charset=utf-8');
        http_response_code(403);
        echo api_json_encode(['ok' => false, 'message' => 'Forbidden.']);
        exit;
    }
    send_security_headers();
    header('Access-Control-Allow-Origin: ' . $corsOrigin);
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    header('Access-Control-Max-Age: 86400');
    header('Vary: Origin');
    http_response_code(204);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    json_response(405, ['ok' => false, 'message' => 'Method not allowed.'], $corsOrigin);
}

// ── TASK 6 — Require JSON Content-Type ───────────────────────────────────────
$contentType = $_SERVER['CONTENT_TYPE'] ?? $_SERVER['HTTP_CONTENT_TYPE'] ?? '';
if (!is_string($contentType) || stripos($contentType, 'application/json') === false) {
    json_response(415, ['ok' => false, 'message' => 'Content-Type must be application/json.'], $corsOrigin);
}

$smtpHost     = (string) ($config['smtp_host'] ?? 'localhost');
$smtpPort     = (int) ($config['smtp_port'] ?? 465);
$smtpSecure   = (string) ($config['smtp_secure'] ?? 'ssl');
$smtpAuth     = (bool) ($config['smtp_auth'] ?? true);
$smtpUser     = (string) ($config['smtp_username'] ?? '');
$smtpPass     = (string) ($config['smtp_password'] ?? '');
$mailFrom     = (string) ($config['mail_from'] ?? '');
$mailFromName = (string) ($config['mail_from_name'] ?? 'Gearpoint CRM Website');
$mailTo       = (string) ($config['mail_to'] ?? '');
$recaptchaSec = (string) ($config['recaptcha_secret_key'] ?? '');
$maxJsonBytes = (int) ($config['max_json_bytes'] ?? DEFAULT_MAX_JSON);
if ($maxJsonBytes < 4096) {
    $maxJsonBytes = DEFAULT_MAX_JSON;
}
if ($maxJsonBytes > 524288) {
    $maxJsonBytes = 524288;
}

if ($smtpPass === '' || $smtpPass === 'YOUR_SMTP_PASSWORD_HERE'
    || $recaptchaSec === '' || $recaptchaSec === 'YOUR_RECAPTCHA_SECRET_KEY_HERE') {
    error_log('[contact.php] Missing or placeholder SMTP password or reCAPTCHA secret in config.php');
    json_response(500, [
        'ok'      => false,
        'message' => 'Service is not configured.',
        'detail'  => 'Edit api/config.php: set smtp_password and recaptcha_secret_key.',
    ], $corsOrigin);
}

if ($mailFrom === '' || !filter_var($mailFrom, FILTER_VALIDATE_EMAIL)
    || $mailTo === '' || !filter_var($mailTo, FILTER_VALIDATE_EMAIL)) {
    error_log('[contact.php] Invalid mail_from or mail_to in config.php');
    json_response(500, [
        'ok'      => false,
        'message' => 'Service is not configured.',
        'detail'  => 'Invalid mail_from or mail_to in api/config.php.',
    ], $corsOrigin);
}

if (contains_header_injection($mailFromName)) {
    error_log('[contact.php] mail_from_name contains newline in config.php');
    json_response(500, [
        'ok'      => false,
        'message' => 'Service is not configured.',
        'detail'  => 'Invalid mail_from_name in api/config.php.',
    ], $corsOrigin);
}

$mailLogEnabled = (bool) ($config['mail_log_enabled'] ?? true);
$autoloadPath   = __DIR__ . '/vendor/autoload.php';
if (!is_readable($autoloadPath)) {
    contact_log($mailLogEnabled, 'ERROR', 'vendor/autoload.php is missing');
    json_response(500, [
        'ok'      => false,
        'message' => 'Mail system is not installed on the server.',
        'detail'  => 'Upload the api/vendor/ folder or run: cd api && composer install --no-dev',
    ], $corsOrigin);
}
require_once $autoloadPath;

contact_log($mailLogEnabled, 'INFO', 'contact.php POST request started', [
    'ip' => client_ip(),
]);

$ip = client_ip();

// ── JSON body + size limit ───────────────────────────────────────────────────
$rawBody = file_get_contents('php://input');
if ($rawBody === false || $rawBody === '') {
    json_response(400, ['ok' => false, 'message' => 'Empty request body.'], $corsOrigin);
}
if (strlen($rawBody) > $maxJsonBytes) {
    json_response(413, ['ok' => false, 'message' => 'Request body is too large.'], $corsOrigin);
}

$data = api_json_decode($rawBody);
if ($data === null) {
    error_log('[contact.php] JSON parse error: ' . json_last_error_msg());
    json_response(400, ['ok' => false, 'message' => 'Invalid JSON.'], $corsOrigin);
}

// TASK 6 — Only read expected keys (ignore extra JSON fields)
$data = array_intersect_key($data, array_flip(JSON_INPUT_KEYS));

// ── Honeypot ─────────────────────────────────────────────────────────────────
$hp = $data['website'] ?? '';
if (is_string($hp) && trim($hp) !== '') {
    json_response(400, ['ok' => false, 'message' => 'Unable to process your request.'], $corsOrigin);
}

// ── reCAPTCHA ────────────────────────────────────────────────────────────────
$recaptchaToken = $data['recaptchaToken'] ?? '';
if (!is_string($recaptchaToken) || trim($recaptchaToken) === '') {
    json_response(400, [
        'ok'      => false,
        'message' => 'Please complete the security verification.',
        'errors'  => ['recaptcha' => 'Security verification is required.'],
    ], $corsOrigin);
}

if (!verify_recaptcha($recaptchaSec, $recaptchaToken, $ip)) {
    json_response(400, [
        'ok'      => false,
        'message' => 'Security verification failed. Please try again.',
        'errors'  => ['recaptcha' => 'Security verification failed.'],
    ], $corsOrigin);
}

// ── Rate limit (after reCAPTCHA) ─────────────────────────────────────────────
if (!rate_limit_allow($ip, $config)) {
    json_response(429, ['ok' => false, 'message' => 'Too many requests. Please try again later.'], $corsOrigin);
}

// ── Fields ───────────────────────────────────────────────────────────────────
$name        = sanitize_line((string) ($data['name'] ?? ''), MAX_NAME);
$email       = sanitize_line((string) ($data['email'] ?? ''), MAX_EMAIL);
$message     = sanitize_line((string) ($data['message'] ?? ''), MAX_MESSAGE);
$phone       = sanitize_line((string) ($data['phone'] ?? ''), MAX_PHONE);
$requestType = sanitize_line((string) ($data['requestType'] ?? ''), MAX_REQUEST_TYPE);

$errors = [];
if ($name === '') {
    $errors['name'] = 'Name is required.';
}
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'A valid email is required.';
}
if ($message === '') {
    $errors['message'] = 'Message is required.';
}

if (contains_header_injection($name) || contains_header_injection($email)) {
    error_log('[contact.php] Header injection attempt in name/email');
    json_response(400, ['ok' => false, 'message' => 'Invalid input.'], $corsOrigin);
}

if ($requestType !== '' && !in_array($requestType, ALLOWED_REQUEST_TYPES, true)) {
    $errors['requestType'] = 'Invalid request type.';
}

if ($errors !== []) {
    json_response(400, [
        'ok'      => false,
        'message' => 'Please correct the errors below.',
        'errors'  => $errors,
    ], $corsOrigin);
}

// ── PHPMailer ────────────────────────────────────────────────────────────────
$mailDebugSmtp = (bool) ($config['mail_debug_smtp'] ?? false);

contact_log($mailLogEnabled, 'INFO', 'Contact submission accepted, sending mail', [
    'to'   => $mailTo,
    'from' => $mailFrom,
    'ip'   => $ip,
]);

$safeName        = htmlspecialchars($name, ENT_QUOTES | ENT_HTML5, 'UTF-8');
$safeEmail       = htmlspecialchars($email, ENT_QUOTES | ENT_HTML5, 'UTF-8');
$safeMessage     = nl2br(htmlspecialchars($message, ENT_QUOTES | ENT_HTML5, 'UTF-8'));
$safePhone       = htmlspecialchars($phone, ENT_QUOTES | ENT_HTML5, 'UTF-8');
$safeRequestType = htmlspecialchars($requestType, ENT_QUOTES | ENT_HTML5, 'UTF-8');

$htmlBody = '<p><strong>Name:</strong> ' . $safeName . '</p>'
    . '<p><strong>Email:</strong> ' . $safeEmail . '</p>';
if ($phone !== '') {
    $htmlBody .= '<p><strong>Phone:</strong> ' . $safePhone . '</p>';
}
if ($requestType !== '') {
    $htmlBody .= '<p><strong>Request type:</strong> ' . $safeRequestType . '</p>';
}
$htmlBody .= '<p><strong>Message:</strong></p><p>' . $safeMessage . '</p>';

$plainLines = [
    'Name: ' . $name,
    'Email: ' . $email,
];
if ($phone !== '') {
    $plainLines[] = 'Phone: ' . $phone;
}
if ($requestType !== '') {
    $plainLines[] = 'Request type: ' . $requestType;
}
$plainLines[] = '';
$plainLines[] = 'Message:';
$plainLines[] = $message;
$altBody      = implode("\n", $plainLines);

$mailer = new PHPMailer(true);

try {
    $mailer->isSMTP();
    $mailer->Host       = $smtpHost;
    $mailer->Port       = $smtpPort;
    $mailer->SMTPAuth   = $smtpAuth;
    $mailer->Username   = $smtpUser;
    $mailer->Password   = $smtpPass;
    $mailer->SMTPSecure = $smtpSecure === 'tls' ? PHPMailer::ENCRYPTION_STARTTLS : PHPMailer::ENCRYPTION_SMTPS;
    $mailer->Timeout    = 30;

    $mailer->CharSet    = 'UTF-8';
    $mailer->SMTPDebug  = $mailDebugSmtp ? SMTP::DEBUG_SERVER : SMTP::DEBUG_OFF;
    if ($mailDebugSmtp) {
        $mailer->Debugoutput = static function (string $str, int $level) use ($mailLogEnabled): void {
            contact_log($mailLogEnabled, 'SMTP', trim($str), ['level' => $level]);
        };
    }

    $mailer->Subject    = 'New contact form — Gearpoint CRM Website';
    $mailer->isHTML(true);
    $mailer->Body       = $htmlBody;
    $mailer->AltBody    = $altBody;

    $mailer->setFrom($mailFrom, $mailFromName);
    $mailer->addAddress($mailTo);
    $mailer->addReplyTo($email, $name);

    $sent = $mailer->send();

    if (!$sent) {
        mail_failure_response(
            $corsOrigin,
            'Your message could not be sent. Please try again or email us directly.',
            (string) $mailer->ErrorInfo,
            $mailLogEnabled,
            ['phase' => 'send_returned_false', 'host' => $smtpHost, 'port' => $smtpPort]
        );
    }

    contact_log($mailLogEnabled, 'INFO', 'PHPMailer send() returned true', [
        'to'       => $mailTo,
        'reply_to' => $email,
        'error_info' => $mailer->ErrorInfo !== '' ? $mailer->ErrorInfo : null,
    ]);
} catch (MailerException $e) {
    mail_failure_response(
        $corsOrigin,
        'Your message could not be sent. Please try again or email us directly.',
        $e->getMessage() . ($mailer->ErrorInfo !== '' ? ' — ' . $mailer->ErrorInfo : ''),
        $mailLogEnabled,
        ['phase' => 'MailerException', 'host' => $smtpHost, 'port' => $smtpPort]
    );
} catch (Throwable $e) {
    mail_failure_response(
        $corsOrigin,
        'Your message could not be sent. Please try again or email us directly.',
        $e->getMessage(),
        $mailLogEnabled,
        ['phase' => get_class($e)]
    );
}

json_response(200, [
    'ok'      => true,
    'message' => 'Thank you. Your message has been sent.',
], $corsOrigin);
