<?php
declare(strict_types=1);

/**
 * Copy this file to `api/config.php` on Hostinger and fill in your hPanel MySQL details.
 * Never commit `api/config.php` with live credentials.
 */
return [
    // Hostinger MySQL credentials (from hPanel -> Databases -> Management)
    'db_host' => 'localhost',
    'db_name' => 'u123456789_laaldeen',
    'db_user' => 'u123456789_admin',
    'db_pass' => 'CHANGE_THIS_DB_PASSWORD',

    // Optional: set a strong admin passcode here to lock /sign-in directly via config,
    // or leave empty to claim your admin password once from /sign-in on first visit.
    'admin_email' => 'admin@laaldeenandsons.com',
    'admin_passcode' => '',

    // Strongly recommended: generate a 64-char random hex secret for HMAC session tokens.
    'session_secret' => '',

    // Optional comma-separated origins for CORS if hosting API on a subdomain
    'allowed_origin' => '',

    // Upload storage path (default keeps uploads in api/uploads protected by .htaccess)
    'upload_dir' => __DIR__ . '/uploads',
];
