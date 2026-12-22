<?php
declare(strict_types=1);

require_once __DIR__ . '/validate.php';
require_once __DIR__ . '/score.php';

function ceg_boot(): void
{
    ini_set('display_errors', '0');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');
    header('Referrer-Policy: no-referrer');
}

function ceg_config(): array
{
    static $config = null;
    if ($config !== null) {
        return $config;
    }
    $candidates = array_filter([
        getenv('CEG_CONFIG') ?: null,
        dirname(__DIR__, 3) . '/ceg-private/config.php',
        dirname(__DIR__, 2) . '/ceg-private/config.php',
    ]);
    foreach ($candidates as $path) {
        if (is_file($path)) {
            $loaded = require $path;
            if (is_array($loaded)) {
                $config = $loaded;
                return $config;
            }
        }
    }
    if (PHP_SAPI !== 'cli-server') {
        $config = [
            'unconfigured' => true,
            'app_env' => 'production',
            'allowed_origin' => 'https://completeenergygroup.com.au',
            'lead_secret' => '',
            'otp_required' => true,
            'turnstile_secret' => '',
            'sms_provider' => 'log',
            'db_dsn' => '',
            'notify_email' => '',
            'mail_from' => 'designs@completeenergygroup.com.au',
            'storage_path' => '',
            'retention_days' => 730,
        ];
        return $config;
    }
    $config = require dirname(__DIR__) . '/config.example.php';
    $config['app_env'] = 'local';
    $config['otp_required'] = false;
    return $config;
}

function ceg_json(int $status, array $body): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($body, JSON_UNESCAPED_SLASHES);
    exit;
}

function ceg_origin_ok(): bool
{
    $allowed = rtrim((string) ceg_config()['allowed_origin'], '/');
    $site = strtolower((string) ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? ''));
    if ($site !== '' && $site !== 'same-origin') {
        return false;
    }
    $origin = rtrim((string) ($_SERVER['HTTP_ORIGIN'] ?? ''), '/');
    if ($origin === '' || $origin === 'null') {
        $origin = ceg_origin_from_url((string) ($_SERVER['HTTP_REFERER'] ?? ''));
    }
    if ($origin === '') {
        return false;
    }
    if ((ceg_config()['app_env'] ?? '') === 'local' && preg_match('#^https?://(localhost|127\.0\.0\.1)(:\d+)?$#', $origin) === 1) {
        return true;
    }
    return hash_equals($allowed, $origin);
}

function ceg_origin_from_url(string $url): string
{
    $parts = parse_url($url);
    if (!is_array($parts) || empty($parts['scheme']) || empty($parts['host'])) {
        return '';
    }
    $origin = strtolower($parts['scheme'] . '://' . $parts['host']);
    return isset($parts['port']) ? $origin . ':' . $parts['port'] : $origin;
}

function ceg_issue_token(): string
{
    $payload = rtrim(strtr(base64_encode(json_encode([
        'exp' => time() + 1200,
        'n' => bin2hex(random_bytes(8)),
    ], JSON_THROW_ON_ERROR)), '+/', '-_'), '=');
    return $payload . '.' . hash_hmac('sha256', $payload, ceg_secret());
}

function ceg_token_ok(string $token): bool
{
    $parts = explode('.', $token, 2);
    if (count($parts) !== 2) {
        return false;
    }
    $expected = hash_hmac('sha256', $parts[0], ceg_secret());
    if (!hash_equals($expected, $parts[1])) {
        return false;
    }
    $json = base64_decode(strtr($parts[0], '-_', '+/'), true);
    if ($json === false) {
        return false;
    }
    $data = json_decode($json, true);
    return is_array($data) && isset($data['exp']) && (int) $data['exp'] >= time();
}

function ceg_secret(): string
{
    $secret = (string) (ceg_config()['lead_secret'] ?? '');
    if ($secret === '' || $secret === 'replace-with-a-long-random-string') {
        if ((ceg_config()['app_env'] ?? 'local') === 'production') {
            ceg_json(503, ['ok' => false, 'error' => 'Lead service is not configured.']);
        }
        return 'local-only-secret';
    }
    return $secret;
}

function ceg_body(): array
{
    $raw = file_get_contents('php://input', false, null, 0, 20001);
    if ($raw === false || strlen($raw) > 20000) {
        ceg_json(413, ['ok' => false, 'error' => 'Payload too large.']);
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        ceg_json(400, ['ok' => false, 'error' => 'Send JSON.']);
    }
    return $data;
}

function ceg_storage(): string
{
    $configured = (string) (ceg_config()['storage_path'] ?? '');
    $path = $configured !== '' ? $configured : dirname(__DIR__, 3) . '/ceg-private/storage';
    if (!is_dir($path) && !mkdir($path, 0700, true) && !is_dir($path)) {
        $path = sys_get_temp_dir() . '/ceg-leads';
        if (!is_dir($path)) {
            mkdir($path, 0700, true);
        }
    }
    return $path;
}

function ceg_rate_limit(string $bucket, int $limit, int $window): bool
{
    $file = ceg_storage() . '/' . hash('sha256', $bucket) . '.json';
    $now = time();
    $hits = [];
    if (is_file($file)) {
        $decoded = json_decode((string) file_get_contents($file), true);
        if (is_array($decoded)) {
            $hits = array_values(array_filter($decoded, static fn ($ts) => is_int($ts) && $ts > $now - $window));
        }
    }
    if (count($hits) >= $limit) {
        return false;
    }
    $hits[] = $now;
    file_put_contents($file, json_encode($hits), LOCK_EX);
    return true;
}

function ceg_ip_hash(): string
{
    $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
    return hash('sha256', $ip . '|' . ceg_secret());
}

function ceg_pdo(): ?PDO
{
    $dsn = (string) (ceg_config()['db_dsn'] ?? '');
    if ($dsn === '') {
        return null;
    }
    $pdo = new PDO($dsn, (string) ceg_config()['db_user'], (string) ceg_config()['db_pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    return $pdo;
}

function ceg_turnstile_ok(string $token): bool
{
    $secret = (string) (ceg_config()['turnstile_secret'] ?? '');
    if ($secret === '') {
        return (ceg_config()['app_env'] ?? 'local') !== 'production';
    }
    if ($token === '') {
        return false;
    }
    $payload = http_build_query([
        'secret' => $secret,
        'response' => $token,
        'remoteip' => (string) ($_SERVER['REMOTE_ADDR'] ?? ''),
    ]);
    $context = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
            'content' => $payload,
            'timeout' => 8,
        ],
    ]);
    $raw = file_get_contents('https://challenges.cloudflare.com/turnstile/v0/siteverify', false, $context);
    if ($raw === false) {
        return false;
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) && !empty($decoded['success']);
}

function ceg_send_sms(string $phone, string $code): void
{
    $config = ceg_config();
    if (($config['sms_provider'] ?? 'log') !== 'http' || ($config['sms_endpoint'] ?? '') === '') {
        file_put_contents(ceg_storage() . '/sms.log', date('c') . " {$phone} code-issued\n", FILE_APPEND | LOCK_EX);
        return;
    }
    $payload = json_encode([
        'to' => $phone,
        'body' => "Complete Energy Group code {$code}. It expires in 10 minutes.",
    ], JSON_THROW_ON_ERROR);
    $context = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/json\r\nAuthorization: Bearer " . ($config['sms_api_key'] ?? '') . "\r\n",
            'content' => $payload,
            'timeout' => 8,
        ],
    ]);
    file_get_contents((string) $config['sms_endpoint'], false, $context);
}

function ceg_notify(array $lead): void
{
    $to = (string) (ceg_config()['notify_email'] ?? '');
    if ($to === '' || empty($lead['otp_verified']) || !in_array($lead['tier'], ['hot', 'warm'], true)) {
        return;
    }
    $from = (string) ceg_config()['mail_from'];
    $subject = 'Design enquiry ' . $lead['tier'] . ' ' . $lead['public_id'];
    $lines = [
        'A verified design enquiry was lodged.',
        'Reference: ' . $lead['public_id'],
        'Name: ' . $lead['name'],
        'Phone: ' . $lead['phone_e164'],
        'Email: ' . $lead['email'],
        'Place: ' . $lead['suburb'] . ' ' . $lead['state'] . ' ' . $lead['postcode'],
        'Owner: ' . $lead['owner_status'],
        'Interest: ' . $lead['interest'],
        'Timeline: ' . $lead['timeline'],
        'Score: ' . $lead['score'] . ' (' . $lead['tier'] . ')',
    ];
    mail($to, $subject, implode("\n", $lines), "From: {$from}\r\nContent-Type: text/plain; charset=UTF-8");
}
