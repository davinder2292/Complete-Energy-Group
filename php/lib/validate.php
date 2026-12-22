<?php
declare(strict_types=1);

function ceg_digits(string $raw): string
{
    return preg_replace('/\D+/', '', $raw) ?? '';
}

function ceg_normalise_phone(string $raw): ?array
{
    $digits = ceg_digits($raw);
    if (str_starts_with($digits, '61')) {
        $digits = '0' . substr($digits, 2);
    }
    if (preg_match('/^04\d{8}$/', $digits) === 1) {
        return ['e164' => '+61' . substr($digits, 1), 'kind' => 'mobile'];
    }
    if (preg_match('/^0[2378]\d{8}$/', $digits) === 1) {
        return ['e164' => '+61' . substr($digits, 1), 'kind' => 'landline'];
    }
    if (preg_match('/^1[38]00\d{6}$/', $digits) === 1 || preg_match('/^13\d{4}$/', $digits) === 1) {
        return ['e164' => '+61' . $digits, 'kind' => 'service'];
    }
    return null;
}

function ceg_postcode_matches_state(string $postcode, string $state): bool
{
    if (preg_match('/^\d{4}$/', $postcode) !== 1) {
        return false;
    }
    $n = (int) $postcode;
    $ranges = [
        'ACT' => [[200, 299], [2600, 2618], [2900, 2920]],
        'NSW' => [[1000, 2599], [2619, 2899], [2921, 2999]],
        'NT' => [[800, 899], [900, 999]],
        'QLD' => [[4000, 4999], [9000, 9999]],
        'SA' => [[5000, 5999]],
        'TAS' => [[7000, 7999]],
        'VIC' => [[3000, 3999], [8000, 8999]],
        'WA' => [[6000, 6999]],
    ];
    if (!isset($ranges[$state])) {
        return false;
    }
    foreach ($ranges[$state] as [$start, $end]) {
        if ($n >= $start && $n <= $end) {
            return true;
        }
    }
    return false;
}

function ceg_normalise_suburb(string $value): string
{
    $value = strtoupper(trim($value));
    $value = preg_replace('/[^A-Z0-9]+/', ' ', $value) ?? '';
    return trim(preg_replace('/\s+/', ' ', $value) ?? '');
}

function ceg_suburb_matches(string $suburb, string $postcode, string $state): bool
{
    $needle = ceg_normalise_suburb($suburb);
    if ($needle === '' || !ceg_postcode_matches_state($postcode, $state)) {
        return false;
    }
    $index = ceg_postcode_index();
    $rows = $index[$postcode] ?? [];
    foreach ($rows as $row) {
        if ($row['state'] === $state && $row['suburb'] === $needle) {
            return true;
        }
    }
    return false;
}

function ceg_postcode_index(): array
{
    static $index = null;
    if ($index !== null) {
        return $index;
    }
    $index = [];
    $path = dirname(__DIR__) . '/data/postcodes.csv';
    $handle = fopen($path, 'rb');
    if ($handle === false) {
        return $index;
    }
    fgetcsv($handle, null, ',', '"', '');
    while (($row = fgetcsv($handle, null, ',', '"', '')) !== false) {
        if (count($row) < 3) {
            continue;
        }
        $index[$row[0]][] = ['suburb' => ceg_normalise_suburb($row[1]), 'state' => $row[2]];
    }
    fclose($handle);
    return $index;
}

function ceg_disposable_email(string $email): bool
{
    $domain = strtolower(substr(strrchr($email, '@') ?: '', 1));
    if ($domain === '') {
        return true;
    }
    $lines = file(dirname(__DIR__) . '/data/disposable.txt', FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [];
    return in_array($domain, array_map('strtolower', $lines), true);
}

function ceg_email_ok(string $email): bool
{
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false && strlen($email) <= 120;
}

function ceg_has_mx(string $email): bool
{
    $domain = substr(strrchr($email, '@') ?: '', 1);
    if ($domain === '') {
        return false;
    }
    return checkdnsrr($domain, 'MX') || checkdnsrr($domain, 'A');
}
