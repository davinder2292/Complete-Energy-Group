<?php
declare(strict_types=1);

require dirname(__DIR__) . '/lib/validate.php';
require dirname(__DIR__) . '/lib/score.php';

$failures = 0;
function check(bool $condition, string $message): void
{
    global $failures;
    if (!$condition) {
        fwrite(STDERR, $message . PHP_EOL);
        $failures++;
    }
}

$mobile = ceg_normalise_phone('0412 345 678');
check($mobile !== null && $mobile['e164'] === '+61412345678' && $mobile['kind'] === 'mobile', 'mobile');
$landline = ceg_normalise_phone('+61 2 9000 0000');
check($landline !== null && $landline['e164'] === '+61290000000', 'landline');
$service = ceg_normalise_phone('1300 123 456');
check($service !== null && $service['kind'] === 'service', 'service number');
check(ceg_normalise_phone('12345') === null, 'reject short');
check(ceg_postcode_matches_state('2000', 'NSW'), '2000 NSW');
check(!ceg_postcode_matches_state('2000', 'VIC'), '2000 is not VIC');
check(ceg_suburb_matches('Sydney', '2000', 'NSW'), 'Sydney 2000');
check(!ceg_suburb_matches('Sydney', '3000', 'VIC'), 'Sydney is not 3000');
check(ceg_disposable_email('a@mailinator.com'), 'disposable');
check(!ceg_disposable_email('a@example.com'), 'example is not disposable');
$hot = ceg_score([
    'owner_status' => 'owner',
    'quarterly_bill' => 800,
    'timeline' => 'now',
    'phone_kind' => 'mobile',
    'message_links' => 0,
], true);
check($hot['tier'] === 'hot', 'hot tier');

if ($failures > 0) {
    fwrite(STDERR, $failures . " failed\n");
    exit(1);
}
fwrite(STDOUT, "php smoke ok\n");
