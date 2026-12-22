<?php
declare(strict_types=1);

require __DIR__ . '/lib/bootstrap.php';
ceg_boot();

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    ceg_json(405, ['ok' => false, 'error' => 'Use POST.']);
}
if (!ceg_origin_ok()) {
    ceg_json(403, ['ok' => false, 'error' => 'This form only accepts requests from the site.']);
}

$data = ceg_body();
if (!ceg_token_ok((string) ($data['token'] ?? ''))) {
    ceg_json(400, ['ok' => false, 'error' => 'The form token expired. Reload the page.']);
}
if (trim((string) ($data['company_website'] ?? '')) !== '') {
    ceg_json(200, ['ok' => true, 'otpRequired' => false]);
}
$started = (int) ($data['startedAt'] ?? 0);
if ($started < 1 || (int) (microtime(true) * 1000) - $started < 4000) {
    ceg_json(400, ['ok' => false, 'error' => 'The form was submitted too quickly.']);
}
if (!ceg_turnstile_ok((string) ($data['turnstile'] ?? ''))) {
    ceg_json(400, ['ok' => false, 'error' => 'The bot check failed.']);
}
if (empty($data['consent'])) {
    ceg_json(400, ['ok' => false, 'error' => 'Consent is required.']);
}

$name = trim((string) ($data['name'] ?? ''));
$email = strtolower(trim((string) ($data['email'] ?? '')));
$phone = ceg_normalise_phone((string) ($data['phone'] ?? ''));
$state = strtoupper(trim((string) ($data['state'] ?? '')));
$postcode = trim((string) ($data['postcode'] ?? ''));
$suburb = trim((string) ($data['suburb'] ?? ''));
$owner = (string) ($data['owner_status'] ?? '');
$roof = (string) ($data['roof_type'] ?? '');
$timeline = (string) ($data['timeline'] ?? '');
$interest = (string) ($data['interest'] ?? '');
$message = trim((string) ($data['message'] ?? ''));
$billRaw = trim((string) ($data['quarterly_bill'] ?? ''));

if (strlen($name) < 2 || strlen($name) > 80) {
    ceg_json(400, ['ok' => false, 'error' => 'Enter your name.']);
}
if (!$phone || $phone['kind'] === 'service') {
    ceg_json(400, ['ok' => false, 'error' => 'Enter an Australian mobile or landline.']);
}
if (!ceg_email_ok($email) || ceg_disposable_email($email)) {
    ceg_json(400, ['ok' => false, 'error' => 'Use a real email address.']);
}
if (!ceg_suburb_matches($suburb, $postcode, $state)) {
    ceg_json(400, ['ok' => false, 'error' => 'The suburb, postcode and state do not match.']);
}
$choices = [
    'owner status' => [$owner, ['owner', 'renter', 'unsure']],
    'roof' => [$roof, ['tile', 'metal', 'flat', 'ground', 'not-applicable', 'unsure']],
    'timeline' => [$timeline, ['now', 'three-months', 'this-year', 'researching']],
    'interest' => [$interest, ['solar', 'battery', 'commercial', 'off-grid', 'ev', 'brokerage', 'maintenance', 'unsure']],
];
foreach ($choices as $label => [$value, $allowed]) {
    if (!in_array($value, $allowed, true)) {
        ceg_json(400, ['ok' => false, 'error' => 'Choose a valid ' . $label . '.']);
    }
}
if (strlen($message) > 500) {
    ceg_json(400, ['ok' => false, 'error' => 'Keep the note under 500 characters.']);
}
$bill = null;
if ($billRaw !== '') {
    if (!preg_match('/^\d{1,5}$/', $billRaw)) {
        ceg_json(400, ['ok' => false, 'error' => 'The bill figure looks wrong.']);
    }
    $bill = (int) $billRaw;
}

$ipHash = ceg_ip_hash();
if (!ceg_rate_limit('lead|' . $ipHash, 5, 3600) || !ceg_rate_limit('lead|' . $phone['e164'], 3, 86400)) {
    $supportPhone = trim((string) (ceg_config()['support_phone'] ?? ''));
    $fallback = $supportPhone !== '' ? 'Call ' . $supportPhone . '.' : 'Please call us instead.';
    ceg_json(429, ['ok' => false, 'error' => 'Too many enquiries from this network. ' . $fallback]);
}

$mxOk = ceg_has_mx($email);
$scored = ceg_score([
    'owner_status' => $owner,
    'quarterly_bill' => $bill,
    'timeline' => $timeline,
    'phone_kind' => $phone['kind'],
    'message_links' => preg_match_all('/https?:\/\//i', $message),
], $mxOk);

$publicId = bin2hex(random_bytes(16));
$otpRequired = (bool) (ceg_config()['otp_required'] ?? true);
$lead = [
    'public_id' => $publicId,
    'created_at' => gmdate('Y-m-d H:i:s'),
    'name' => $name,
    'email' => $email,
    'phone_e164' => $phone['e164'],
    'postcode' => $postcode,
    'suburb' => $suburb,
    'state' => $state,
    'owner_status' => $owner,
    'roof_type' => $roof,
    'quarterly_bill' => $bill,
    'timeline' => $timeline,
    'interest' => $interest,
    'message' => $message,
    'consent' => 1,
    'score' => $scored['score'],
    'tier' => $scored['tier'],
    'otp_verified' => $otpRequired ? 0 : 1,
    'status' => 'new',
    'ip_hash' => $ipHash,
    'user_agent' => substr((string) ($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 180),
];

if (ceg_duplicate($lead)) {
    ceg_json(200, ['ok' => true, 'otpRequired' => false]);
}
ceg_save_lead($lead);
if ($otpRequired && $phone['kind'] === 'mobile') {
    $code = (string) random_int(100000, 999999);
    ceg_save_otp($publicId, $phone['e164'], $code);
    ceg_send_sms($phone['e164'], $code);
    ceg_json(200, ['ok' => true, 'otpRequired' => true, 'leadRef' => $publicId]);
}
if (!$otpRequired) {
    ceg_notify($lead);
}
ceg_json(200, ['ok' => true, 'otpRequired' => false]);

function ceg_duplicate(array $lead): bool
{
    $pdo = ceg_pdo();
    if ($pdo instanceof PDO) {
        $statement = $pdo->prepare('SELECT id FROM leads WHERE (phone_e164 = :phone OR email = :email) AND created_at > DATE_SUB(UTC_TIMESTAMP(), INTERVAL 30 DAY) LIMIT 1');
        $statement->execute(['phone' => $lead['phone_e164'], 'email' => $lead['email']]);
        return (bool) $statement->fetchColumn();
    }
    foreach (ceg_file_leads() as $existing) {
        $created = strtotime($existing['created_at'] . ' UTC');
        if ($created !== false && $created > time() - 30 * 86400 && ($existing['phone_e164'] === $lead['phone_e164'] || $existing['email'] === $lead['email'])) {
            return true;
        }
    }
    return false;
}

function ceg_save_lead(array $lead): void
{
    $pdo = ceg_pdo();
    if ($pdo instanceof PDO) {
        $statement = $pdo->prepare('INSERT INTO leads (public_id, created_at, name, email, phone_e164, postcode, suburb, state, owner_status, roof_type, quarterly_bill, timeline, interest, message, consent, score, tier, otp_verified, status, ip_hash, user_agent) VALUES (:public_id, :created_at, :name, :email, :phone_e164, :postcode, :suburb, :state, :owner_status, :roof_type, :quarterly_bill, :timeline, :interest, :message, :consent, :score, :tier, :otp_verified, :status, :ip_hash, :user_agent)');
        $statement->execute($lead);
        return;
    }
    if ((ceg_config()['app_env'] ?? 'local') === 'production') {
        ceg_json(503, ['ok' => false, 'error' => 'Enquiry storage is not configured.']);
    }
    $file = ceg_storage() . '/leads.jsonl';
    file_put_contents($file, json_encode($lead) . "\n", FILE_APPEND | LOCK_EX);
}

function ceg_file_leads(): array
{
    $file = ceg_storage() . '/leads.jsonl';
    if (!is_file($file)) {
        return [];
    }
    $rows = [];
    foreach (file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [] as $line) {
        $decoded = json_decode($line, true);
        if (is_array($decoded)) {
            $rows[] = $decoded;
        }
    }
    return $rows;
}

function ceg_save_otp(string $publicId, string $phone, string $code): void
{
    $hash = hash_hmac('sha256', $code, ceg_secret());
    $expires = gmdate('Y-m-d H:i:s', time() + 600);
    $pdo = ceg_pdo();
    if ($pdo instanceof PDO) {
        $statement = $pdo->prepare('INSERT INTO otp_challenges (lead_public_id, phone_e164, code_hash, expires_at) VALUES (:id, :phone, :hash, :expires)');
        $statement->execute(['id' => $publicId, 'phone' => $phone, 'hash' => $hash, 'expires' => $expires]);
        return;
    }
    $file = ceg_storage() . '/otp.jsonl';
    file_put_contents($file, json_encode([
        'lead_public_id' => $publicId,
        'phone_e164' => $phone,
        'code_hash' => $hash,
        'expires_at' => $expires,
        'attempts' => 0,
        'used' => 0,
    ]) . "\n", FILE_APPEND | LOCK_EX);
}
