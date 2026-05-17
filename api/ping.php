<?php
/**
 * Server diagnostics — open in browser: https://yourdomain.com/api/ping.php
 * Remove or protect this file after debugging.
 */
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$apiDir   = __DIR__;
$logsDir  = $apiDir . '/logs';
$vendor   = $apiDir . '/vendor/autoload.php';
$config   = $apiDir . '/config.php';

if (!is_dir($logsDir)) {
    @mkdir($logsDir, 0750, true);
}

$checks = [
    'php_version'        => PHP_VERSION,
    'contact_php'        => is_readable($apiDir . '/contact.php'),
    'config_php'         => is_readable($config),
    'vendor_autoload'    => is_readable($vendor),
    'logs_dir_exists'    => is_dir($logsDir),
    'logs_dir_writable'  => is_dir($logsDir) && is_writable($logsDir),
    'contact_log_exists' => is_file($logsDir . '/contact.log'),
];

$ok = $checks['contact_php'] && $checks['config_php'] && $checks['vendor_autoload'];

http_response_code($ok ? 200 : 500);
$flags = JSON_UNESCAPED_SLASHES;
if (defined('JSON_PRETTY_PRINT')) {
    $flags |= JSON_PRETTY_PRINT;
}
echo json_encode([
    'ok'      => $ok,
    'message' => $ok
        ? 'API folder looks correctly installed.'
        : 'Missing required files — see checks.',
    'checks'  => $checks,
    'hint'    => $checks['vendor_autoload']
        ? null
        : 'Upload api/vendor/ or run: cd api && composer install --no-dev',
], $flags);
