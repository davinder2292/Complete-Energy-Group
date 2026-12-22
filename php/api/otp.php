<?php
declare(strict_types=1);

require __DIR__ . '/lib/bootstrap.php';
ceg_boot();

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST' || !ceg_origin_ok()) {
    ceg_json(403, ['ok' => false, 'error' => 'Request refused.']);
}
$data = ceg_body();
if (!ceg_token_ok((string) ($data['token'] ?? ''))) {
    ceg_json(400, ['ok' => false, 'error' => 'The form token expired. Reload the page.']);
}
$leadRef = (string) ($data['leadRef'] ?? '');
$code = ceg_digits((string) ($data['code'] ?? ''));
if (!preg_match('/^[a-f0-9]{32}$/', $leadRef) || !preg_match('/^\d{6}$/', $code)) {
    ceg_json(400, ['ok' => false, 'error' => 'Enter the six-digit code.']);
}
if (!ceg_rate_limit('otp|' . ceg_ip_hash(), 8, 3600)) {
    ceg_json(429, ['ok' => false, 'error' => 'Too many code attempts.']);
}

$hash = hash_hmac('sha256', $code, ceg_secret());
$pdo = ceg_pdo();
if ($pdo instanceof PDO) {
    $statement = $pdo->prepare('SELECT * FROM otp_challenges WHERE lead_public_id = :id AND used = 0 ORDER BY id DESC LIMIT 1');
    $statement->execute(['id' => $leadRef]);
    $row = $statement->fetch();
    if (!$row || strtotime($row['expires_at'] . ' UTC') < time() || (int) $row['attempts'] >= 5) {
        ceg_json(400, ['ok' => false, 'error' => 'That code has expired.']);
    }
    $pdo->prepare('UPDATE otp_challenges SET attempts = attempts + 1 WHERE id = :id')->execute(['id' => $row['id']]);
    if (!hash_equals($row['code_hash'], $hash)) {
        ceg_json(400, ['ok' => false, 'error' => 'That code was not accepted.']);
    }
    $pdo->prepare('UPDATE otp_challenges SET used = 1 WHERE id = :id')->execute(['id' => $row['id']]);
    $pdo->prepare('UPDATE leads SET otp_verified = 1, status = :status WHERE public_id = :id')->execute([
        'status' => 'qualified',
        'id' => $leadRef,
    ]);
    $leadStatement = $pdo->prepare('SELECT * FROM leads WHERE public_id = :id');
    $leadStatement->execute(['id' => $leadRef]);
    $lead = $leadStatement->fetch();
    if (is_array($lead)) {
        ceg_notify($lead);
    }
    ceg_json(200, ['ok' => true]);
}

$file = ceg_storage() . '/otp.jsonl';
$lines = is_file($file) ? (file($file, FILE_IGNORE_NEW_LINES) ?: []) : [];
$updated = false;
$rewritten = [];
foreach ($lines as $line) {
    $row = json_decode($line, true);
    if (!is_array($row) || $row['lead_public_id'] !== $leadRef || !empty($row['used'])) {
        $rewritten[] = $line;
        continue;
    }
    $row['attempts'] = (int) $row['attempts'] + 1;
    if (strtotime($row['expires_at'] . ' UTC') < time() || $row['attempts'] > 5) {
        $rewritten[] = json_encode($row);
        continue;
    }
    if (!hash_equals($row['code_hash'], $hash)) {
        $rewritten[] = json_encode($row);
        file_put_contents($file, implode("\n", $rewritten) . "\n", LOCK_EX);
        ceg_json(400, ['ok' => false, 'error' => 'That code was not accepted.']);
    }
    $row['used'] = 1;
    $rewritten[] = json_encode($row);
    $updated = true;
}
if (!$updated) {
    ceg_json(400, ['ok' => false, 'error' => 'That code has expired.']);
}
file_put_contents($file, implode("\n", $rewritten) . "\n", LOCK_EX);
$leadsFile = ceg_storage() . '/leads.jsonl';
$leadLines = is_file($leadsFile) ? (file($leadsFile, FILE_IGNORE_NEW_LINES) ?: []) : [];
$newLeads = [];
foreach ($leadLines as $line) {
    $lead = json_decode($line, true);
    if (is_array($lead) && $lead['public_id'] === $leadRef) {
        $lead['otp_verified'] = 1;
        $lead['status'] = 'qualified';
        ceg_notify($lead);
        $line = json_encode($lead);
    }
    $newLeads[] = $line;
}
file_put_contents($leadsFile, implode("\n", $newLeads) . "\n", LOCK_EX);
ceg_json(200, ['ok' => true]);
