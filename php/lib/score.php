<?php
declare(strict_types=1);

function ceg_score(array $lead, bool $mxOk): array
{
    $score = 0;
    if ($lead['owner_status'] === 'owner') {
        $score += 30;
    }
    if ($lead['owner_status'] === 'renter') {
        $score -= 25;
    }
    if ($lead['quarterly_bill'] !== null) {
        $score += 15;
    }
    if (in_array($lead['timeline'], ['now', 'three-months'], true)) {
        $score += 20;
    }
    if ($lead['phone_kind'] === 'mobile') {
        $score += 10;
    }
    if ($lead['message_links'] > 0) {
        $score -= 30;
    }
    if (!$mxOk) {
        $score -= 20;
    }
    $tier = 'quarantine';
    if ($score >= 60) {
        $tier = 'hot';
    } elseif ($score >= 35) {
        $tier = 'warm';
    }
    return ['score' => $score, 'tier' => $tier];
}
