<?php
declare(strict_types=1);

require __DIR__ . '/lib/bootstrap.php';
ceg_boot();

if (!ceg_origin_ok()) {
    ceg_json(403, ['ok' => false, 'error' => 'This form only accepts requests from the site.']);
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    ceg_json(405, ['ok' => false, 'error' => 'Use GET.']);
}
ceg_json(200, ['ok' => true, 'token' => ceg_issue_token()]);
