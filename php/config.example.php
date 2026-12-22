<?php
declare(strict_types=1);

/**
 * Copy this file to the private directory outside the web root:
 *   ../ceg-private/config.php
 * Never commit the real file.
 */
return [
    'app_env' => 'local',
    'allowed_origin' => 'https://completeenergygroup.com.au',
    'lead_secret' => 'replace-with-a-long-random-string',
    'turnstile_secret' => '',
    'otp_required' => true,
    'sms_provider' => 'log',
    'sms_endpoint' => '',
    'sms_username' => '',
    'sms_api_key' => '',
    'db_dsn' => '',
    'db_user' => '',
    'db_pass' => '',
    'notify_email' => '',
    'support_phone' => '',
    'mail_from' => 'designs@completeenergygroup.com.au',
    'storage_path' => '',
    'retention_days' => 730,
];
