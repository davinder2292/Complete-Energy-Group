<?php
declare(strict_types=1);

require dirname(__DIR__) . '/lib/bootstrap.php';

$days = (int) (ceg_config()['retention_days'] ?? 730);
$pdo = ceg_pdo();
if ($pdo instanceof PDO) {
    $statement = $pdo->prepare('DELETE FROM leads WHERE status <> :status AND created_at < DATE_SUB(UTC_TIMESTAMP(), INTERVAL :days DAY)');
    $statement->bindValue('status', 'qualified');
    $statement->bindValue('days', $days, PDO::PARAM_INT);
    $statement->execute();
    echo "purged database rows\n";
    exit(0);
}

$file = ceg_storage() . '/leads.jsonl';
if (!is_file($file)) {
    echo "nothing to purge\n";
    exit(0);
}
$kept = [];
foreach (file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [] as $line) {
    $lead = json_decode($line, true);
    if (!is_array($lead)) {
        continue;
    }
    $created = strtotime(($lead['created_at'] ?? '') . ' UTC');
    $qualified = ($lead['status'] ?? '') === 'qualified';
    if ($qualified || ($created !== false && $created > time() - $days * 86400)) {
        $kept[] = json_encode($lead);
    }
}
file_put_contents($file, $kept === [] ? '' : implode("\n", $kept) . "\n", LOCK_EX);
echo "purged file store\n";
