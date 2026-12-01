<?php
declare(strict_types=1);

/**
 * Hostinger Shared Hosting (PHP 8+) REST API
 * Supports ZERO-CONFIG automatic JSON file storage out of the box (no MySQL required),
 * or MySQL PDO automatically if `api/config.php` is present with database credentials.
 */

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');

$configPath = __DIR__ . '/config.php';
/** @var array<string, string> $config */
$config = is_file($configPath) ? (array)(require $configPath) : [];

$allowedOrigin = trim((string)($config['allowed_origin'] ?? ''));
$reqOrigin = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
if ($allowedOrigin !== '' && $reqOrigin !== '') {
    $origins = array_map('trim', explode(',', $allowedOrigin));
    if (in_array($reqOrigin, $origins, true)) {
        header('Access-Control-Allow-Origin: ' . $reqOrigin);
        header('Access-Control-Allow-Headers: Content-Type, Authorization');
        header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
    }
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$uploadDir = rtrim((string)($config['upload_dir'] ?? (__DIR__ . '/uploads')), '/\\');
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0750, true);
}

$useMysql = !empty($config['db_name']) && !empty($config['db_user']) && ($config['db_pass'] ?? '') !== 'CHANGE_THIS_DB_PASSWORD';

function getSessionSecret(array $config, string $uploadDir): string
{
    $configured = trim((string)($config['session_secret'] ?? ''));
    if (strlen($configured) >= 16) {
        return $configured;
    }
    $secretFile = $uploadDir . '/.session_secret';
    if (is_file($secretFile)) {
        $stored = trim((string)file_get_contents($secretFile));
        if (strlen($stored) >= 32) {
            return $stored;
        }
    }
    $generated = bin2hex(random_bytes(32));
    file_put_contents($secretFile, $generated, LOCK_EX);
    @chmod($secretFile, 0600);
    return $generated;
}

$sessionSecret = getSessionSecret($config, $uploadDir);

function getPdo(array $config): PDO
{
    $host = (string)($config['db_host'] ?? 'localhost');
    $name = (string)($config['db_name'] ?? '');
    $user = (string)($config['db_user'] ?? '');
    $pass = (string)($config['db_pass'] ?? '');
    $dsn = "mysql:host={$host};dbname={$name};charset=utf8mb4";
    return new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
}

function jsonDbPath(string $uploadDir): string
{
    return $uploadDir . '/db.json';
}

function readJsonDb(string $uploadDir): array
{
    $path = jsonDbPath($uploadDir);
    if (!is_file($path)) {
        return ['enquiries' => [], 'newsletter' => [], 'admin' => null, 'users' => [], 'siteContent' => null];
    }
    $raw = file_get_contents($path);
    $parsed = $raw !== false ? json_decode($raw, true) : null;
    if (!is_array($parsed)) {
        return ['enquiries' => [], 'newsletter' => [], 'admin' => null, 'users' => [], 'siteContent' => null];
    }
    return [
        'enquiries' => is_array($parsed['enquiries'] ?? null) ? $parsed['enquiries'] : [],
        'newsletter' => is_array($parsed['newsletter'] ?? null) ? $parsed['newsletter'] : [],
        'admin' => is_array($parsed['admin'] ?? null) ? $parsed['admin'] : null,
        'users' => is_array($parsed['users'] ?? null) ? $parsed['users'] : [],
        'siteContent' => is_array($parsed['siteContent'] ?? null) ? $parsed['siteContent'] : null,
    ];
}

function mutateJsonDb(string $uploadDir, callable $callback): mixed
{
    $lockFile = $uploadDir . '/db.lock';
    $fp = fopen($lockFile, 'c+');
    if ($fp === false) {
        throw new RuntimeException('Unable to lock local database file.');
    }
    try {
        flock($fp, LOCK_EX);
        $state = readJsonDb($uploadDir);
        $result = $callback($state);
        $path = jsonDbPath($uploadDir);
        $tmp = $path . '.' . bin2hex(random_bytes(4)) . '.tmp';
        file_put_contents($tmp, json_encode($state, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
        @chmod($tmp, 0600);
        rename($tmp, $path);
        return $result;
    } finally {
        flock($fp, LOCK_UN);
        fclose($fp);
    }
}

function respond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES);
    exit;
}

function readJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function base64UrlEncode(string $data): string
{
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64UrlDecode(string $data): string|false
{
    $remainder = strlen($data) % 4;
    if ($remainder !== 0) {
        $data .= str_repeat('=', 4 - $remainder);
    }
    return base64_decode(strtr($data, '-_', '+/'), true);
}

function generateRecoveryCode(): string
{
    return strtoupper(bin2hex(random_bytes(2))) . '-' . strtoupper(bin2hex(random_bytes(2)));
}

function hashCodeSha256(string $code): string
{
    return hash('sha256', strtoupper(trim($code)));
}

function maskEmailAddress(string $email): string
{
    $clean = strtolower(trim($email));
    $atIdx = strpos($clean, '@');
    if ($atIdx === false || $atIdx <= 0) {
        return '';
    }
    $local = substr($clean, 0, $atIdx);
    $domain = substr($clean, $atIdx + 1);
    $visible = strlen($local) >= 3 ? substr($local, 0, 2) : substr($local, 0, 1);
    return $visible . '***@' . $domain;
}

function createToken(string $email, string $secret, int $ttlSeconds = 43200, string $role = 'admin', string $fullName = ''): string
{
    $payload = json_encode([
        'sub' => $email,
        'role' => $role,
        'name' => $fullName !== '' ? $fullName : null,
        'exp' => time() + $ttlSeconds,
        'jti' => bin2hex(random_bytes(8)),
    ], JSON_THROW_ON_ERROR);
    $encoded = base64UrlEncode($payload);
    $sig = base64UrlEncode(hash_hmac('sha256', $encoded, $secret, true));
    return $encoded . '.' . $sig;
}

function verifyToken(?string $token, string $secret): ?array
{
    if ($token === null || $token === '') {
        return null;
    }
    $parts = explode('.', $token);
    if (count($parts) !== 2) {
        return null;
    }
    [$encoded, $providedSig] = $parts;
    $expectedSig = base64UrlEncode(hash_hmac('sha256', $encoded, $secret, true));
    if (!hash_equals($expectedSig, $providedSig)) {
        return null;
    }
    $decoded = base64UrlDecode($encoded);
    if ($decoded === false) {
        return null;
    }
    $payload = json_decode($decoded, true);
    $role = (string)($payload['role'] ?? '');
    if (
        !is_array($payload) ||
        empty($payload['sub']) ||
        !in_array($role, ['admin', 'client'], true) ||
        !isset($payload['exp']) ||
        (int)$payload['exp'] < time()
    ) {
        return null;
    }
    return [
        'email' => (string)$payload['sub'],
        'role' => $role,
        'fullName' => isset($payload['name']) ? (string)$payload['name'] : null,
    ];
}

function extractBearerToken(): ?string
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if ($header === '' && function_exists('getallheaders')) {
        $headers = getallheaders();
        foreach ($headers as $k => $v) {
            if (strtolower((string)$k) === 'authorization') {
                $header = (string)$v;
                break;
            }
        }
    }
    if (!str_starts_with($header, 'Bearer ')) {
        return null;
    }
    return trim(substr($header, 7));
}

function requireAuth(string $secret): array
{
    $session = verifyToken(extractBearerToken(), $secret);
    if ($session === null) {
        respond(401, ['error' => 'Authentication required.']);
    }
    return $session;
}

function requireAdmin(string $secret): string
{
    $session = requireAuth($secret);
    if ($session['role'] !== 'admin') {
        respond(403, ['error' => 'Admin privileges required.']);
    }
    return $session['email'];
}

function detectMimeFromBytes(string $bytes): ?string
{
    if (strlen($bytes) < 12) {
        return null;
    }
    if (str_starts_with($bytes, "\xFF\xD8\xFF")) {
        return 'image/jpeg';
    }
    if (str_starts_with($bytes, "\x89PNG\r\n\x1A\n")) {
        return 'image/png';
    }
    if (substr($bytes, 0, 4) === 'RIFF' && substr($bytes, 8, 4) === 'WEBP') {
        return 'image/webp';
    }
    return null;
}

function formatUuidV4(): string
{
    $bytes = random_bytes(16);
    $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40);
    $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($bytes), 4));
}

function formatEnquiryRow(array $row, array $images): array
{
    return [
        'id' => (string)$row['id'],
        'fullName' => (string)$row['full_name'],
        'email' => (string)$row['email'],
        'phone' => (string)$row['phone'],
        'location' => (string)$row['location'],
        'area' => (string)$row['area'],
        'surveyDate' => (string)$row['survey_date'],
        'serviceRequired' => (string)$row['service_required'],
        'propertyType' => (string)$row['property_type'],
        'message' => (string)$row['message'],
        'status' => (string)$row['status'],
        'images' => array_map(static fn(array $img) => [
            'filename' => (string)$img['filename'],
            'originalName' => (string)$img['original_name'],
            'mimeType' => (string)$img['mime_type'],
            'sizeBytes' => (int)$img['size_bytes'],
        ], $images),
        'createdAt' => gmdate('c', strtotime((string)$row['created_at']) ?: time()),
        'updatedAt' => gmdate('c', strtotime((string)$row['updated_at']) ?: time()),
    ];
}

$method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET'));
$routeParam = isset($_GET['__route']) ? (string)$_GET['__route'] : '';
if ($routeParam !== '') {
    $route = '/' . ltrim($routeParam, '/');
} else {
    $uriPath = (string)(parse_url((string)($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH) ?: '/');
    $route = preg_replace('#^/api#', '', $uriPath) ?: '/';
}
$route = $route === '' ? '/' : $route;

$pdo = null;
if ($useMysql) {
    try {
        $pdo = getPdo($config);
    } catch (Throwable) {
        respond(500, ['error' => 'Database connection failed. Check api/config.php credentials.']);
    }
}

if ($method === 'GET' && $route === '/health') {
    respond(200, [
        'ok' => true,
        'storage' => $useMysql ? 'mysql' : 'json',
        'service' => "LAALDEEN & SON'S / Tiles Crafts PHP API",
    ]);
}

// POST /api/enquiries
if ($method === 'POST' && $route === '/enquiries') {
    $body = readJsonBody();
    $fullName = trim((string)($body['fullName'] ?? ''));
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $phone = trim((string)($body['phone'] ?? ''));
    $location = trim((string)($body['location'] ?? ''));
    $area = trim((string)($body['area'] ?? ''));
    $surveyDate = trim((string)($body['surveyDate'] ?? ''));
    $serviceRequired = trim((string)($body['serviceRequired'] ?? ''));
    $propertyType = trim((string)($body['propertyType'] ?? ''));
    $message = trim((string)($body['message'] ?? ''));
    $images = is_array($body['images'] ?? null) ? $body['images'] : [];

    if (strlen($fullName) < 2) {
        respond(400, ['error' => 'Please enter your full name.']);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respond(400, ['error' => 'Please enter a valid email address.']);
    }
    if (strlen(preg_replace('/\D+/', '', $phone) ?? '') < 10) {
        respond(400, ['error' => 'Please enter a valid phone number.']);
    }
    if ($location === '') {
        respond(400, ['error' => 'Please specify the project location.']);
    }
    if ($serviceRequired === '') {
        respond(400, ['error' => 'Please select a service.']);
    }
    if (count($images) > 5) {
        respond(400, ['error' => 'Maximum 5 images allowed per enquiry.']);
    }

    $mimeToExt = [
        'image/jpeg' => '.jpg',
        'image/png' => '.png',
        'image/webp' => '.webp',
    ];
    $savedImages = [];
    $writtenFiles = [];

    try {
        foreach ($images as $img) {
            if (!is_array($img) || !is_string($img['dataBase64'] ?? null)) {
                throw new RuntimeException('Invalid image attachment payload.');
            }
            $rawB64 = preg_replace('#^data:image/[a-zA-Z0-9+.-]+;base64,#', '', $img['dataBase64']) ?? '';
            $bytes = base64_decode($rawB64, true);
            if ($bytes === false || strlen($bytes) === 0 || strlen($bytes) > 5 * 1024 * 1024) {
                throw new RuntimeException('Each image must be between 1 byte and 5 MB.');
            }
            $detected = detectMimeFromBytes($bytes);
            if ($detected === null || !isset($mimeToExt[$detected])) {
                throw new RuntimeException('Only valid JPG, PNG, or WebP images are accepted.');
            }
            $ext = $mimeToExt[$detected];
            $safeName = formatUuidV4() . $ext;
            $realUploadDir = realpath($uploadDir);
            if ($realUploadDir === false) {
                throw new RuntimeException('Upload storage directory unavailable.');
            }
            $targetPath = $realUploadDir . DIRECTORY_SEPARATOR . $safeName;
            file_put_contents($targetPath, $bytes, LOCK_EX);
            $writtenFiles[] = $targetPath;
            $savedImages[] = [
                'filename' => $safeName,
                'originalName' => substr(basename((string)($img['name'] ?? ('upload' . $ext))), 0, 120),
                'mimeType' => $detected,
                'sizeBytes' => strlen($bytes),
            ];
        }

        $id = 'TC-' . random_int(100000, 999999);
        $nowIso = gmdate('c');
        $record = [
            'id' => $id,
            'fullName' => substr($fullName, 0, 120),
            'email' => substr($email, 0, 160),
            'phone' => substr($phone, 0, 40),
            'location' => substr($location, 0, 160),
            'area' => substr($area, 0, 80),
            'surveyDate' => substr($surveyDate, 0, 40),
            'serviceRequired' => substr($serviceRequired, 0, 160),
            'propertyType' => substr($propertyType, 0, 60),
            'message' => substr($message, 0, 2000),
            'status' => 'New',
            'images' => $savedImages,
            'createdAt' => $nowIso,
            'updatedAt' => $nowIso,
        ];

        if ($pdo !== null) {
            $pdo->beginTransaction();
            $stmt = $pdo->prepare(
                'INSERT INTO enquiries (id, full_name, email, phone, location, area, survey_date, service_required, property_type, message, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([
                $record['id'],
                $record['fullName'],
                $record['email'],
                $record['phone'],
                $record['location'],
                $record['area'],
                $record['surveyDate'],
                $record['serviceRequired'],
                $record['propertyType'],
                $record['message'],
                'New',
            ]);
            if (count($savedImages) > 0) {
                $imgStmt = $pdo->prepare(
                    'INSERT INTO enquiry_images (enquiry_id, filename, original_name, mime_type, size_bytes)
                     VALUES (?, ?, ?, ?, ?)'
                );
                foreach ($savedImages as $imgMeta) {
                    $imgStmt->execute([
                        $id,
                        $imgMeta['filename'],
                        $imgMeta['originalName'],
                        $imgMeta['mimeType'],
                        $imgMeta['sizeBytes'],
                    ]);
                }
            }
            $pdo->commit();
        } else {
            mutateJsonDb($uploadDir, static function (array &$state) use ($record): void {
                array_unshift($state['enquiries'], $record);
            });
        }

        respond(201, ['enquiry' => $record]);
    } catch (Throwable $e) {
        if ($pdo !== null && $pdo->inTransaction()) {
            $pdo->rollBack();
        }
        foreach ($writtenFiles as $path) {
            if (is_file($path)) {
                @unlink($path);
            }
        }
        respond(400, ['error' => $e->getMessage() ?: 'Unable to save enquiry.']);
    }
}

// POST /api/newsletter
if ($method === 'POST' && $route === '/newsletter') {
    $body = readJsonBody();
    $email = strtolower(trim((string)($body['email'] ?? '')));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respond(400, ['error' => 'Please enter a valid email address.']);
    }

    if ($pdo !== null) {
        $check = $pdo->prepare('SELECT email, subscribed_at FROM newsletter_subscribers WHERE email = ? LIMIT 1');
        $check->execute([$email]);
        $existing = $check->fetch();
        if ($existing) {
            respond(201, [
                'record' => [
                    'email' => (string)$existing['email'],
                    'subscribedAt' => gmdate('c', strtotime((string)$existing['subscribed_at']) ?: time()),
                ],
                'alreadySubscribed' => true,
            ]);
        }

        $ins = $pdo->prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)');
        $ins->execute([substr($email, 0, 160)]);
        respond(201, [
            'record' => ['email' => $email, 'subscribedAt' => gmdate('c')],
            'alreadySubscribed' => false,
        ]);
    }

    $result = mutateJsonDb($uploadDir, static function (array &$state) use ($email): array {
        foreach ($state['newsletter'] as $entry) {
            if (($entry['email'] ?? '') === $email) {
                return ['record' => $entry, 'alreadySubscribed' => true];
            }
        }
        $record = ['email' => substr($email, 0, 160), 'subscribedAt' => gmdate('c')];
        array_unshift($state['newsletter'], $record);
        return ['record' => $record, 'alreadySubscribed' => false];
    });
    respond(201, $result);
}

// Public Client Auth: GET /api/auth/status (strictly client session state — no Admin hints)
if ($method === 'GET' && $route === '/auth/status') {
    $session = verifyToken(extractBearerToken(), $sessionSecret);
    $isClient = $session !== null && $session['role'] === 'client';
    respond(200, [
        'authenticated' => $isClient,
        'email' => $isClient ? $session['email'] : null,
        'role' => $isClient ? 'client' : null,
        'fullName' => $isClient ? $session['fullName'] : null,
    ]);
}

// Public Client Auth: POST /api/auth/register (strictly creates 'client' accounts)
if ($method === 'POST' && $route === '/auth/register') {
    $body = readJsonBody();
    $fullName = trim((string)($body['fullName'] ?? ''));
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $password = (string)($body['password'] ?? '');

    if (strlen($fullName) < 2) {
        respond(400, ['error' => 'Please enter your full name.']);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respond(400, ['error' => 'Please enter a valid email address.']);
    }
    if (strlen($password) < 8) {
        respond(400, ['error' => 'Password must be at least 8 characters.']);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $recoveryCode = generateRecoveryCode();
    $recoveryHash = hashCodeSha256($recoveryCode);
    $cfgEmail = strtolower(trim((string)($config['admin_email'] ?? '')));

    $regResult = mutateJsonDb($uploadDir, static function (array &$state) use ($fullName, $email, $hash, $recoveryHash, $cfgEmail): array {
        if ($cfgEmail !== '' && hash_equals($cfgEmail, $email)) {
            return [
                'ok' => false,
                'error' => 'This email is reserved. Please use a different email for a Client account.',
            ];
        }
        if (is_array($state['admin'] ?? null) && strtolower((string)($state['admin']['email'] ?? '')) === $email) {
            return ['ok' => false, 'error' => 'An account with this email already exists. Please sign in.'];
        }
        $users = is_array($state['users'] ?? null) ? $state['users'] : [];
        foreach ($users as $u) {
            if (strtolower((string)($u['email'] ?? '')) === $email) {
                return ['ok' => false, 'error' => 'An account with this email already exists. Please sign in.'];
            }
        }
        $now = gmdate('c');
        $users[] = [
            'id' => 'USR-' . bin2hex(random_bytes(6)),
            'fullName' => substr($fullName, 0, 120),
            'email' => substr($email, 0, 160),
            'role' => 'client',
            'passwordHash' => $hash,
            'recoveryCodeHash' => $recoveryHash,
            'createdAt' => $now,
        ];
        $state['users'] = $users;
        return ['ok' => true];
    });

    if (!$regResult['ok']) {
        respond(400, ['error' => $regResult['error']]);
    }

    $token = createToken($email, $sessionSecret, 43200, 'client', $fullName);
    respond(201, [
        'token' => $token,
        'email' => $email,
        'role' => 'client',
        'fullName' => $fullName,
        'recoveryCode' => $recoveryCode,
    ]);
}

// Public Client Auth: POST /api/auth/login (strictly client accounts — Admin signs in via /api/admin/auth/login)
if ($method === 'POST' && $route === '/auth/login') {
    $body = readJsonBody();
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $password = (string)($body['password'] ?? '');
    $cfgEmail = strtolower(trim((string)($config['admin_email'] ?? '')));

    if ($cfgEmail !== '' && hash_equals($cfgEmail, $email) && empty($state['admin']['overridesEnv'])) {
        respond(401, ['error' => 'Invalid email or password.']);
    }

    $state = readJsonDb($uploadDir);
    if (is_array($state['admin'] ?? null) && strtolower((string)($state['admin']['email'] ?? '')) === $email) {
        respond(401, ['error' => 'Invalid email or password.']);
    }
    $users = is_array($state['users'] ?? null) ? $state['users'] : [];
    foreach ($users as $u) {
        if (
            strtolower((string)($u['email'] ?? '')) === $email &&
            ($u['role'] ?? '') === 'client' &&
            password_verify($password, (string)($u['passwordHash'] ?? ''))
        ) {
            $fullName = (string)($u['fullName'] ?? '');
            respond(200, [
                'token' => createToken((string)$u['email'], $sessionSecret, 43200, 'client', $fullName),
                'email' => (string)$u['email'],
                'role' => 'client',
                'fullName' => $fullName,
            ]);
        }
    }
    respond(401, ['error' => 'Invalid email or password.']);
}

// Public Client Auth: POST /api/auth/forgot-password
if ($method === 'POST' && $route === '/auth/forgot-password') {
    $body = readJsonBody();
    $email = strtolower(trim((string)($body['email'] ?? '')));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respond(400, ['error' => 'Please enter a valid email address.']);
    }

    $issued = mutateJsonDb($uploadDir, static function (array &$state) use ($email): array {
        $users = is_array($state['users'] ?? null) ? $state['users'] : [];
        foreach ($users as &$u) {
            if (strtolower((string)($u['email'] ?? '')) === $email && ($u['role'] ?? '') === 'client') {
                $code = generateRecoveryCode();
                $u['resetCodeHash'] = hashCodeSha256($code);
                $u['resetCodeExpiresAt'] = gmdate('c', time() + 900);
                $state['users'] = $users;
                return ['created' => true, 'code' => $code];
            }
        }
        return ['created' => false];
    });

    $emailSent = false;
    if (!empty($issued['created']) && !empty($issued['code'])) {
        $subject = "LAALDEEN & SON'S — Password Reset Code";
        $msgBody = "Your password reset code is: {$issued['code']}\n\nThis code expires in 15 minutes.";
        $emailSent = @mail($email, $subject, $msgBody, "Content-Type: text/plain; charset=UTF-8");
    }

    respond(200, [
        'ok' => true,
        'emailSent' => $emailSent,
        'message' => $emailSent
            ? 'If an account exists for that email, a 15-minute reset code has been sent.'
            : 'Reset request processed. Enter your email, your personal Recovery Code (saved at signup), and a new password below.',
    ]);
}

// Public Client Auth: POST /api/auth/reset-password
if ($method === 'POST' && $route === '/auth/reset-password') {
    $body = readJsonBody();
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $code = strtoupper(trim((string)($body['code'] ?? '')));
    $newPassword = (string)($body['newPassword'] ?? '');

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respond(400, ['error' => 'Please enter a valid email address.']);
    }
    if ($code === '') {
        respond(400, ['error' => 'Please enter your recovery or reset code.']);
    }
    if (strlen($newPassword) < 8) {
        respond(400, ['error' => 'New password must be at least 8 characters.']);
    }

    $providedHash = hashCodeSha256($code);
    $newHash = password_hash($newPassword, PASSWORD_DEFAULT);

    $res = mutateJsonDb($uploadDir, static function (array &$state) use ($email, $providedHash, $newHash): array {
        $users = is_array($state['users'] ?? null) ? $state['users'] : [];
        foreach ($users as &$u) {
            if (strtolower((string)($u['email'] ?? '')) === $email && ($u['role'] ?? '') === 'client') {
                $recoveryOk = !empty($u['recoveryCodeHash']) && hash_equals((string)$u['recoveryCodeHash'], $providedHash);
                $expiresAt = strtotime((string)($u['resetCodeExpiresAt'] ?? '')) ?: 0;
                $resetOk = !empty($u['resetCodeHash']) && $expiresAt >= time() && hash_equals((string)$u['resetCodeHash'], $providedHash);

                if (!$recoveryOk && !$resetOk) {
                    return ['ok' => false, 'error' => 'Invalid or expired recovery/reset code.'];
                }

                $u['passwordHash'] = $newHash;
                $u['resetCodeHash'] = null;
                $u['resetCodeExpiresAt'] = null;
                $state['users'] = $users;
                return ['ok' => true];
            }
        }
        return ['ok' => false, 'error' => 'Invalid email or recovery/reset code.'];
    });

    if (!$res['ok']) {
        respond(400, ['error' => $res['error']]);
    }
    respond(200, ['ok' => true, 'message' => 'Password updated successfully. You can now sign in.']);
}

if ($method === 'POST' && $route === '/auth/logout') {
    respond(200, ['ok' => true]);
}

// Dedicated Admin Auth: GET /api/admin/auth/status
if ($method === 'GET' && $route === '/admin/auth/status') {
    $envPass = trim((string)($config['admin_passcode'] ?? ''));
    $session = verifyToken(extractBearerToken(), $sessionSecret);
    $isAdmin = $session !== null && $session['role'] === 'admin';
    $state = readJsonDb($uploadDir);
    $hasEnvOverride = is_array($state['admin'] ?? null) && !empty($state['admin']['overridesEnv']);

    if ($envPass !== '' && !$hasEnvOverride) {
        $envEmail = strtolower(trim((string)($config['admin_email'] ?? '')));
        respond(200, [
            'needsSetup' => false,
            'configuredByEnv' => true,
            'overriddenFromEnv' => false,
            'hasEnvEmail' => $envEmail !== '',
            'authenticated' => $isAdmin,
            'email' => $isAdmin ? $session['email'] : null,
            'role' => $isAdmin ? 'admin' : null,
        ]);
    }

    $hasAdmin = false;
    if ($pdo !== null) {
        $count = (int)$pdo->query('SELECT COUNT(*) FROM admin_users')->fetchColumn();
        $hasAdmin = $count > 0;
    }
    if (!$hasAdmin) {
        if (is_array($state['admin'] ?? null) && !empty($state['admin']['email'])) {
            $hasAdmin = true;
        } else {
            $users = is_array($state['users'] ?? null) ? $state['users'] : [];
            foreach ($users as $u) {
                if (($u['role'] ?? '') === 'admin') {
                    $hasAdmin = true;
                    break;
                }
            }
        }
    }

    respond(200, [
        'needsSetup' => !$hasAdmin,
        'configuredByEnv' => false,
        'overriddenFromEnv' => ($envPass !== '' && $hasEnvOverride),
        'hasEnvEmail' => false,
        'authenticated' => $isAdmin,
        'email' => $isAdmin ? $session['email'] : null,
        'role' => $isAdmin ? 'admin' : null,
    ]);
}

// Dedicated Admin Auth: POST /api/admin/auth/setup
if ($method === 'POST' && $route === '/admin/auth/setup') {
    $envPass = trim((string)($config['admin_passcode'] ?? ''));
    if ($envPass !== '') {
        respond(403, ['error' => 'Admin password is already configured via server config.']);
    }

    $body = readJsonBody();
    $identifier = strtolower(trim((string)($body['identifier'] ?? $body['email'] ?? '')));
    $password = (string)($body['password'] ?? '');
    if (strlen($identifier) < 3 || !preg_match('/^[a-z0-9._@-]{3,160}$/', $identifier)) {
        respond(403, ['error' => 'Admin username or email must be at least 3 characters (letters, numbers, ., _, -, @ only).']);
    }
    if (strlen($password) < 8) {
        respond(403, ['error' => 'Admin password must be at least 8 characters.']);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $recoveryCode = generateRecoveryCode();
    $recoveryHash = hashCodeSha256($recoveryCode);

    if ($pdo !== null) {
        $pdo->beginTransaction();
        $existing = (int)$pdo->query('SELECT COUNT(*) FROM admin_users FOR UPDATE')->fetchColumn();
        if ($existing > 0) {
            $pdo->rollBack();
            respond(403, ['error' => 'Admin account has already been claimed.']);
        }
        $ins = $pdo->prepare('INSERT INTO admin_users (email, password_hash) VALUES (?, ?)');
        $ins->execute([$identifier, $hash]);
        $pdo->commit();
    }

    $claimed = mutateJsonDb($uploadDir, static function (array &$state) use ($identifier, $hash, $recoveryHash): array {
        $users = is_array($state['users'] ?? null) ? $state['users'] : [];
        foreach ($users as $u) {
            if (($u['role'] ?? '') === 'admin') {
                return ['ok' => false, 'error' => 'Admin account has already been claimed.'];
            }
            if (strtolower((string)($u['email'] ?? '')) === $identifier) {
                return ['ok' => false, 'error' => 'This username or email is already used by a Client account. Please choose a separate Admin username.'];
            }
        }
        if ($state['admin'] !== null) {
            return ['ok' => false, 'error' => 'Admin account has already been claimed.'];
        }
        $now = gmdate('c');
        $state['admin'] = [
            'email' => $identifier,
            'passwordHash' => $hash,
            'recoveryCodeHash' => $recoveryHash,
            'claimedAt' => $now,
            'updatedAt' => $now,
        ];
        return ['ok' => true];
    });
    if (!$claimed['ok']) {
        respond(403, ['error' => $claimed['error']]);
    }

    $token = createToken($identifier, $sessionSecret, 43200, 'admin', 'Portal Owner');
    respond(201, [
        'token' => $token,
        'email' => $identifier,
        'role' => 'admin',
        'fullName' => 'Portal Owner',
        'recoveryCode' => $recoveryCode,
    ]);
}

// Dedicated Admin Auth: POST /api/admin/auth/login
if ($method === 'POST' && $route === '/admin/auth/login') {
    $body = readJsonBody();
    $identifier = strtolower(trim((string)($body['identifier'] ?? $body['email'] ?? '')));
    $password = (string)($body['password'] ?? '');
    $envPass = trim((string)($config['admin_passcode'] ?? ''));

    if ($identifier === '' || $password === '') {
        respond(401, ['error' => 'Invalid Admin username/email or password.']);
    }

    $state = readJsonDb($uploadDir);
    $hasEnvOverride = is_array($state['admin'] ?? null) && !empty($state['admin']['overridesEnv']);

    if ($pdo !== null) {
        $stmt = $pdo->prepare('SELECT email, password_hash FROM admin_users WHERE LOWER(email) = ? LIMIT 1');
        $stmt->execute([$identifier]);
        $admin = $stmt->fetch();
        if ($admin && password_verify($password, (string)$admin['password_hash'])) {
            respond(200, [
                'token' => createToken((string)$admin['email'], $sessionSecret, 43200, 'admin', 'Portal Owner'),
                'email' => (string)$admin['email'],
                'role' => 'admin',
                'fullName' => 'Portal Owner',
            ]);
        }
    }

    $admin = $state['admin'];
    if (is_array($admin) && strtolower((string)($admin['email'] ?? '')) === $identifier) {
        if (password_verify($password, (string)($admin['passwordHash'] ?? ''))) {
            respond(200, [
                'token' => createToken((string)$admin['email'], $sessionSecret, 43200, 'admin', 'Portal Owner'),
                'email' => (string)$admin['email'],
                'role' => 'admin',
                'fullName' => 'Portal Owner',
            ]);
        }
        if ($hasEnvOverride) {
            respond(401, ['error' => 'Invalid Admin username/email or password.']);
        }
    }

    $users = is_array($state['users'] ?? null) ? $state['users'] : [];
    foreach ($users as $u) {
        if (
            ($u['role'] ?? '') === 'admin' &&
            strtolower((string)($u['email'] ?? '')) === $identifier &&
            password_verify($password, (string)($u['passwordHash'] ?? ''))
        ) {
            respond(200, [
                'token' => createToken((string)$u['email'], $sessionSecret, 43200, 'admin', 'Portal Owner'),
                'email' => (string)$u['email'],
                'role' => 'admin',
                'fullName' => 'Portal Owner',
            ]);
        }
    }

    if ($envPass !== '' && !$hasEnvOverride) {
        $cfgEmail = strtolower(trim((string)($config['admin_email'] ?? '')));
        if ($cfgEmail !== '') {
            if (hash_equals($cfgEmail, $identifier) && hash_equals($envPass, $password)) {
                respond(200, [
                    'token' => createToken($cfgEmail, $sessionSecret, 43200, 'admin', 'Portal Owner'),
                    'email' => $cfgEmail,
                    'role' => 'admin',
                    'fullName' => 'Portal Owner',
                ]);
            }
            respond(401, ['error' => 'Invalid Admin username/email or password.']);
        }
        if (hash_equals($envPass, $password)) {
            respond(200, [
                'token' => createToken($identifier, $sessionSecret, 43200, 'admin', 'Portal Owner'),
                'email' => $identifier,
                'role' => 'admin',
                'fullName' => 'Portal Owner',
            ]);
        }
    }

    respond(401, ['error' => 'Invalid Admin username/email or password.']);
}

// Dedicated Admin Auth: POST /api/admin/auth/reset-password
if ($method === 'POST' && $route === '/admin/auth/reset-password') {
    $envPass = trim((string)($config['admin_passcode'] ?? ''));

    $body = readJsonBody();
    $identifier = strtolower(trim((string)($body['identifier'] ?? $body['email'] ?? '')));
    $code = strtoupper(trim((string)($body['code'] ?? '')));
    $newPassword = (string)($body['newPassword'] ?? '');

    if ($identifier === '' || $code === '') {
        respond(400, ['error' => 'Please enter your Admin username/email and Recovery Code.']);
    }
    if (strlen($newPassword) < 8) {
        respond(400, ['error' => 'New password must be at least 8 characters.']);
    }

    $providedHash = hashCodeSha256($code);
    $newHash = password_hash($newPassword, PASSWORD_DEFAULT);

    $res = mutateJsonDb($uploadDir, static function (array &$state) use ($identifier, $providedHash, $newHash, $envPass): array {
        if (
            is_array($state['admin'] ?? null) &&
            strtolower((string)($state['admin']['email'] ?? '')) === $identifier &&
            !empty($state['admin']['recoveryCodeHash']) &&
            hash_equals((string)$state['admin']['recoveryCodeHash'], $providedHash)
        ) {
            $state['admin']['passwordHash'] = $newHash;
            if ($envPass !== '') {
                $state['admin']['overridesEnv'] = true;
            }
            $state['admin']['updatedAt'] = gmdate('c');
            $users = is_array($state['users'] ?? null) ? $state['users'] : [];
            foreach ($users as &$u) {
                if (($u['role'] ?? '') === 'admin' && strtolower((string)($u['email'] ?? '')) === $identifier) {
                    $u['passwordHash'] = $newHash;
                }
            }
            $state['users'] = $users;
            return ['ok' => true];
        }
        $users = is_array($state['users'] ?? null) ? $state['users'] : [];
        foreach ($users as &$u) {
            if (
                ($u['role'] ?? '') === 'admin' &&
                strtolower((string)($u['email'] ?? '')) === $identifier &&
                !empty($u['recoveryCodeHash']) &&
                hash_equals((string)$u['recoveryCodeHash'], $providedHash)
            ) {
                $u['passwordHash'] = $newHash;
                $state['users'] = $users;
                if (is_array($state['admin'] ?? null) && strtolower((string)($state['admin']['email'] ?? '')) === $identifier) {
                    $state['admin']['passwordHash'] = $newHash;
                    if ($envPass !== '') {
                        $state['admin']['overridesEnv'] = true;
                    }
                    $state['admin']['updatedAt'] = gmdate('c');
                }
                return ['ok' => true];
            }
        }
        return ['ok' => false, 'error' => 'Invalid Admin username/email or Recovery Code.'];
    });

    if (!$res['ok']) {
        respond(400, ['error' => $res['error']]);
    }
    if ($pdo !== null) {
        $upd = $pdo->prepare('UPDATE admin_users SET password_hash = ? WHERE LOWER(email) = ?');
        $upd->execute([$newHash, $identifier]);
    }
    respond(200, ['ok' => true, 'message' => 'Admin password updated successfully. You can now sign in.']);
}

// Dedicated Admin Auth: PUT /api/admin/auth/credentials
if ($method === 'PUT' && $route === '/admin/auth/credentials') {
    $actingEmail = strtolower(trim(requireAdmin($sessionSecret)));
    $envPass = trim((string)($config['admin_passcode'] ?? ''));
    $cfgEmail = strtolower(trim((string)($config['admin_email'] ?? '')));

    $body = readJsonBody();
    $currentPassword = (string)($body['currentPassword'] ?? '');
    $newIdentifier = strtolower(trim((string)($body['newIdentifier'] ?? $body['identifier'] ?? $body['email'] ?? '')));
    $newPassword = (string)($body['newPassword'] ?? '');

    if ($currentPassword === '') {
        respond(400, ['error' => 'Please enter your current Admin password.']);
    }
    if (strlen($newIdentifier) < 3 || !preg_match('/^[a-z0-9._@-]{3,160}$/', $newIdentifier)) {
        respond(400, ['error' => 'Admin username or email must be at least 3 characters (letters, numbers, ., _, -, @ only).']);
    }
    if ($newPassword !== '' && strlen($newPassword) < 8) {
        respond(400, ['error' => 'New Admin password must be at least 8 characters.']);
    }

    $res = mutateJsonDb($uploadDir, static function (array &$state) use ($actingEmail, $currentPassword, $newIdentifier, $newPassword, $envPass, $cfgEmail): array {
        $verified = false;
        $existingHash = '';
        $existingClaimedAt = gmdate('c');
        $existingRecoveryHash = null;
        $hasEnvOverride = is_array($state['admin'] ?? null) && !empty($state['admin']['overridesEnv']);

        $users = is_array($state['users'] ?? null) ? $state['users'] : [];
        $actingUserIdx = -1;
        foreach ($users as $idx => $u) {
            if (($u['role'] ?? '') === 'admin' && strtolower((string)($u['email'] ?? '')) === $actingEmail) {
                $actingUserIdx = $idx;
                break;
            }
        }

        if (is_array($state['admin'] ?? null) && strtolower((string)($state['admin']['email'] ?? '')) === $actingEmail) {
            $existingHash = (string)($state['admin']['passwordHash'] ?? '');
            $verified = password_verify($currentPassword, $existingHash);
            $existingClaimedAt = (string)($state['admin']['claimedAt'] ?? gmdate('c'));
            $existingRecoveryHash = $state['admin']['recoveryCodeHash'] ?? null;
        } elseif ($actingUserIdx !== -1) {
            $existingHash = (string)($users[$actingUserIdx]['passwordHash'] ?? '');
            $verified = password_verify($currentPassword, $existingHash);
            $existingClaimedAt = (string)($users[$actingUserIdx]['createdAt'] ?? gmdate('c'));
            $existingRecoveryHash = $users[$actingUserIdx]['recoveryCodeHash'] ?? null;
        }

        if (!$verified && $envPass !== '' && !$hasEnvOverride) {
            $matchesEnvAdmin = ($cfgEmail === '') || hash_equals($cfgEmail, $actingEmail);
            if ($matchesEnvAdmin && hash_equals($envPass, $currentPassword)) {
                $verified = true;
                if (is_array($state['admin'] ?? null) && strtolower((string)($state['admin']['email'] ?? '')) === $actingEmail) {
                    $existingClaimedAt = (string)($state['admin']['claimedAt'] ?? gmdate('c'));
                    $existingRecoveryHash = $state['admin']['recoveryCodeHash'] ?? null;
                }
            }
        }

        if (!$verified) {
            return ['ok' => false, 'error' => 'Current Admin password is incorrect.'];
        }

        foreach ($users as $u) {
            $uLower = strtolower((string)($u['email'] ?? ''));
            if ($uLower === $newIdentifier && $uLower !== $actingEmail) {
                return ['ok' => false, 'error' => 'Another account already uses this username or email. Choose a unique Admin ID.'];
            }
        }

        $nextHash = $newPassword !== ''
            ? password_hash($newPassword, PASSWORD_DEFAULT)
            : ($existingHash !== '' ? $existingHash : password_hash($currentPassword, PASSWORD_DEFAULT));

        $issuedRecoveryCode = null;
        $nextRecoveryHash = $existingRecoveryHash;
        if (empty($nextRecoveryHash)) {
            $issuedRecoveryCode = generateRecoveryCode();
            $nextRecoveryHash = hashCodeSha256($issuedRecoveryCode);
        }

        $now = gmdate('c');
        $isPrimaryOrEnvAdmin =
            (is_array($state['admin'] ?? null) && strtolower((string)($state['admin']['email'] ?? '')) === $actingEmail) ||
            ($actingUserIdx === -1 && $envPass !== '') ||
            (!is_array($state['admin'] ?? null) && $actingUserIdx === -1);

        if ($isPrimaryOrEnvAdmin) {
            $state['admin'] = [
                'email' => $newIdentifier,
                'passwordHash' => $nextHash,
                'recoveryCodeHash' => $nextRecoveryHash,
                'overridesEnv' => ($envPass !== '') || $hasEnvOverride,
                'claimedAt' => $existingClaimedAt,
                'updatedAt' => $now,
            ];
        }

        if ($actingUserIdx !== -1) {
            $users[$actingUserIdx]['email'] = $newIdentifier;
            $users[$actingUserIdx]['passwordHash'] = $nextHash;
            if (empty($users[$actingUserIdx]['recoveryCodeHash']) && !empty($nextRecoveryHash)) {
                $users[$actingUserIdx]['recoveryCodeHash'] = $nextRecoveryHash;
            }
        }
        $state['users'] = $users;

        return [
            'ok' => true,
            'nextHash' => $nextHash,
            'recoveryCode' => $issuedRecoveryCode,
        ];
    });

    if (!$res['ok']) {
        respond(400, ['error' => $res['error']]);
    }

    if ($pdo !== null) {
        $stmt = $pdo->prepare('SELECT id FROM admin_users WHERE LOWER(email) = ? LIMIT 1');
        $stmt->execute([$actingEmail]);
        $row = $stmt->fetch();
        if ($row) {
            $upd = $pdo->prepare('UPDATE admin_users SET email = ?, password_hash = ? WHERE id = ?');
            $upd->execute([$newIdentifier, $res['nextHash'], $row['id']]);
        } elseif ($envPass !== '') {
            $ins = $pdo->prepare(
                'INSERT INTO admin_users (email, password_hash) VALUES (?, ?)
                 ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)'
            );
            $ins->execute([$newIdentifier, $res['nextHash']]);
        }
    }

    $token = createToken($newIdentifier, $sessionSecret, 43200, 'admin', 'Portal Owner');
    $responsePayload = [
        'ok' => true,
        'token' => $token,
        'email' => $newIdentifier,
        'role' => 'admin',
        'message' => 'Admin username/email and password updated successfully.',
    ];
    if (!empty($res['recoveryCode'])) {
        $responsePayload['recoveryCode'] = $res['recoveryCode'];
    }
    respond(200, $responsePayload);
}

// Client: GET /api/client/enquiries
if ($method === 'GET' && $route === '/client/enquiries') {
    $session = requireAuth($sessionSecret);
    $userEmail = strtolower($session['email']);
    if ($pdo !== null) {
        $stmt = $pdo->prepare('SELECT * FROM enquiries WHERE LOWER(email) = ? ORDER BY created_at DESC');
        $stmt->execute([$userEmail]);
        $rows = $stmt->fetchAll();
        $result = [];
        foreach ($rows as $row) {
            $imgStmt = $pdo->prepare('SELECT * FROM enquiry_images WHERE enquiry_id = ? ORDER BY id ASC');
            $imgStmt->execute([(string)$row['id']]);
            $result[] = formatEnquiryRow($row, $imgStmt->fetchAll());
        }
        respond(200, ['enquiries' => $result]);
    }
    $state = readJsonDb($uploadDir);
    $filtered = array_values(array_filter(
        $state['enquiries'],
        static fn(array $e) => strtolower((string)($e['email'] ?? '')) === $userEmail
    ));
    respond(200, ['enquiries' => $filtered]);
}

// Admin: GET /api/admin/enquiries
if ($method === 'GET' && $route === '/admin/enquiries') {
    requireAdmin($sessionSecret);
    if ($pdo !== null) {
        $rows = $pdo->query('SELECT * FROM enquiries ORDER BY created_at DESC')->fetchAll();
        $imgRows = $pdo->query('SELECT * FROM enquiry_images ORDER BY id ASC')->fetchAll();
        $byEnquiry = [];
        foreach ($imgRows as $img) {
            $byEnquiry[(string)$img['enquiry_id']][] = $img;
        }
        $result = [];
        foreach ($rows as $row) {
            $id = (string)$row['id'];
            $result[] = formatEnquiryRow($row, $byEnquiry[$id] ?? []);
        }
        respond(200, ['enquiries' => $result]);
    }
    $state = readJsonDb($uploadDir);
    respond(200, ['enquiries' => $state['enquiries']]);
}

// Admin: PATCH / DELETE /api/admin/enquiries/:id
if (preg_match('#^/admin/enquiries/([A-Za-z0-9-]+)$#', $route, $matches)) {
    requireAdmin($sessionSecret);
    $id = $matches[1];

    if ($method === 'PATCH') {
        $body = readJsonBody();
        $status = (string)($body['status'] ?? '');
        $validStatuses = ['New', 'Survey Scheduled', 'Quoted', 'Completed'];
        if (!in_array($status, $validStatuses, true)) {
            respond(400, ['error' => 'Invalid status value.']);
        }

        if ($pdo !== null) {
            $upd = $pdo->prepare('UPDATE enquiries SET status = ? WHERE id = ?');
            $upd->execute([$status, $id]);
            $fetch = $pdo->prepare('SELECT * FROM enquiries WHERE id = ? LIMIT 1');
            $fetch->execute([$id]);
            $row = $fetch->fetch();
            if (!$row) {
                respond(404, ['error' => 'Enquiry not found.']);
            }
            $imgStmt = $pdo->prepare('SELECT * FROM enquiry_images WHERE enquiry_id = ? ORDER BY id ASC');
            $imgStmt->execute([$id]);
            respond(200, ['enquiry' => formatEnquiryRow($row, $imgStmt->fetchAll())]);
        }

        $updated = mutateJsonDb($uploadDir, static function (array &$state) use ($id, $status): ?array {
            foreach ($state['enquiries'] as &$item) {
                if (($item['id'] ?? '') === $id) {
                    $item['status'] = $status;
                    $item['updatedAt'] = gmdate('c');
                    return $item;
                }
            }
            return null;
        });
        if ($updated === null) {
            respond(404, ['error' => 'Enquiry not found.']);
        }
        respond(200, ['enquiry' => $updated]);
    }

    if ($method === 'DELETE') {
        $files = [];
        if ($pdo !== null) {
            $imgStmt = $pdo->prepare('SELECT filename FROM enquiry_images WHERE enquiry_id = ?');
            $imgStmt->execute([$id]);
            $files = $imgStmt->fetchAll();

            $del = $pdo->prepare('DELETE FROM enquiries WHERE id = ?');
            $del->execute([$id]);
            if ($del->rowCount() === 0) {
                respond(404, ['error' => 'Enquiry not found.']);
            }
        } else {
            $deletedInfo = mutateJsonDb($uploadDir, static function (array &$state) use ($id): ?array {
                foreach ($state['enquiries'] as $idx => $item) {
                    if (($item['id'] ?? '') === $id) {
                        $imgs = is_array($item['images'] ?? null) ? $item['images'] : [];
                        array_splice($state['enquiries'], $idx, 1);
                        return $imgs;
                    }
                }
                return null;
            });
            if ($deletedInfo === null) {
                respond(404, ['error' => 'Enquiry not found.']);
            }
            $files = $deletedInfo;
        }

        $realUploadDir = realpath($uploadDir);
        if ($realUploadDir !== false) {
            foreach ($files as $f) {
                $clean = basename((string)($f['filename'] ?? ''));
                if (preg_match('/^[a-f0-9-]+\.(jpg|png|webp)$/i', $clean)) {
                    $target = realpath($realUploadDir . DIRECTORY_SEPARATOR . $clean);
                    if ($target !== false && str_starts_with($target, $realUploadDir . DIRECTORY_SEPARATOR) && is_file($target)) {
                        @unlink($target);
                    }
                }
            }
        }
        respond(200, ['ok' => true]);
    }
}

// Admin: GET /api/admin/newsletter
if ($method === 'GET' && $route === '/admin/newsletter') {
    requireAdmin($sessionSecret);
    if ($pdo !== null) {
        $rows = $pdo->query('SELECT email, subscribed_at FROM newsletter_subscribers ORDER BY subscribed_at DESC')->fetchAll();
        $subs = array_map(static fn(array $r) => [
            'email' => (string)$r['email'],
            'subscribedAt' => gmdate('c', strtotime((string)$r['subscribed_at']) ?: time()),
        ], $rows);
        respond(200, ['subscribers' => $subs]);
    }
    $state = readJsonDb($uploadDir);
    respond(200, ['subscribers' => $state['newsletter']]);
}

// Admin: GET /api/admin/uploads/:filename
if ($method === 'GET' && preg_match('#^/admin/uploads/([a-f0-9-]+\.(?:jpg|png|webp))$#i', $route, $matches)) {
    requireAdmin($sessionSecret);
    $clean = basename($matches[1]);
    $realUploadDir = realpath($uploadDir);
    if ($realUploadDir === false) {
        respond(404, ['error' => 'File not found.']);
    }
    $resolved = realpath($realUploadDir . DIRECTORY_SEPARATOR . $clean);
    if ($resolved === false || !str_starts_with($resolved, $realUploadDir . DIRECTORY_SEPARATOR) || !is_file($resolved)) {
        respond(404, ['error' => 'File not found.']);
    }
    $ext = strtolower(pathinfo($resolved, PATHINFO_EXTENSION));
    $mimeMap = ['jpg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp'];
    header('Content-Type: ' . ($mimeMap[$ext] ?? 'application/octet-stream'));
    header('Content-Length: ' . (string)filesize($resolved));
    readfile($resolved);
    exit;
}

function ensureCmsTable(PDO $pdo): void
{
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS `site_content` (
          `id` VARCHAR(32) NOT NULL,
          `content_json` LONGTEXT NOT NULL,
          `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
          PRIMARY KEY (`id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
}

// Public: GET /api/content
if ($method === 'GET' && $route === '/content') {
    if ($pdo !== null) {
        ensureCmsTable($pdo);
        $stmt = $pdo->prepare('SELECT content_json FROM site_content WHERE id = ? LIMIT 1');
        $stmt->execute(['main']);
        $raw = $stmt->fetchColumn();
        $decoded = is_string($raw) ? json_decode($raw, true) : null;
        respond(200, ['content' => is_array($decoded) ? $decoded : null]);
    }
    $state = readJsonDb($uploadDir);
    respond(200, ['content' => $state['siteContent'] ?? null]);
}

// Public: GET /api/media/:filename (strictly cms- prefixed public CMS assets)
if ($method === 'GET' && preg_match('#^/media/(cms-[a-f0-9-]+\.(?:jpg|png|webp))$#i', $route, $matches)) {
    $clean = basename($matches[1]);
    $realUploadDir = realpath($uploadDir);
    if ($realUploadDir === false) {
        respond(404, ['error' => 'Media file not found.']);
    }
    $resolved = realpath($realUploadDir . DIRECTORY_SEPARATOR . $clean);
    if ($resolved === false || !str_starts_with($resolved, $realUploadDir . DIRECTORY_SEPARATOR) || !is_file($resolved)) {
        respond(404, ['error' => 'Media file not found.']);
    }
    $ext = strtolower(pathinfo($resolved, PATHINFO_EXTENSION));
    $mimeMap = ['jpg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp'];
    header('Content-Type: ' . ($mimeMap[$ext] ?? 'application/octet-stream'));
    header('Cache-Control: public, max-age=31536000, immutable');
    header('Content-Length: ' . (string)filesize($resolved));
    readfile($resolved);
    exit;
}

// Admin: PUT /api/admin/content
if ($method === 'PUT' && $route === '/admin/content') {
    requireAdmin($sessionSecret);
    $body = readJsonBody();
    $payload = isset($body['content']) && is_array($body['content']) ? $body['content'] : $body;
    if (!is_array($payload)) {
        respond(400, ['error' => 'Invalid content payload.']);
    }
    if ($pdo !== null) {
        ensureCmsTable($pdo);
        $json = json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        if ($json === false) {
            respond(400, ['error' => 'Unable to encode content JSON.']);
        }
        $stmt = $pdo->prepare(
            'INSERT INTO site_content (id, content_json) VALUES (?, ?)
             ON DUPLICATE KEY UPDATE content_json = VALUES(content_json)'
        );
        $stmt->execute(['main', $json]);
        respond(200, ['content' => $payload]);
    }
    mutateJsonDb($uploadDir, static function (array &$state) use ($payload): void {
        $state['siteContent'] = $payload;
    });
    respond(200, ['content' => $payload]);
}

// Admin: POST /api/admin/content/reset
if ($method === 'POST' && $route === '/admin/content/reset') {
    requireAdmin($sessionSecret);
    if ($pdo !== null) {
        ensureCmsTable($pdo);
        $stmt = $pdo->prepare('DELETE FROM site_content WHERE id = ?');
        $stmt->execute(['main']);
        respond(200, ['content' => null]);
    }
    mutateJsonDb($uploadDir, static function (array &$state): void {
        $state['siteContent'] = null;
    });
    respond(200, ['content' => null]);
}

// Admin: POST /api/admin/media
if ($method === 'POST' && $route === '/admin/media') {
    requireAdmin($sessionSecret);
    $body = readJsonBody();
    if (!is_string($body['dataBase64'] ?? null)) {
        respond(400, ['error' => 'Invalid image payload.']);
    }
    $rawB64 = preg_replace('#^data:image/[a-zA-Z0-9+.-]+;base64,#', '', $body['dataBase64']) ?? '';
    $bytes = base64_decode($rawB64, true);
    if ($bytes === false || strlen($bytes) === 0 || strlen($bytes) > 5 * 1024 * 1024) {
        respond(400, ['error' => 'Image must be between 1 byte and 5 MB.']);
    }
    $detected = detectMimeFromBytes($bytes);
    $mimeToExt = [
        'image/jpeg' => '.jpg',
        'image/png' => '.png',
        'image/webp' => '.webp',
    ];
    if ($detected === null || !isset($mimeToExt[$detected])) {
        respond(400, ['error' => 'Only valid JPG, PNG, or WebP images are accepted.']);
    }
    $ext = $mimeToExt[$detected];
    $safeName = 'cms-' . formatUuidV4() . $ext;
    $realUploadDir = realpath($uploadDir);
    if ($realUploadDir === false) {
        respond(500, ['error' => 'Upload directory unavailable.']);
    }
    $targetPath = $realUploadDir . DIRECTORY_SEPARATOR . $safeName;
    file_put_contents($targetPath, $bytes, LOCK_EX);
    respond(201, [
        'filename' => $safeName,
        'url' => '/api/media/' . $safeName,
        'originalName' => substr(basename((string)($body['name'] ?? ('media' . $ext))), 0, 120),
        'mimeType' => $detected,
        'sizeBytes' => strlen($bytes),
    ]);
}

// Admin: GET /api/admin/users
if ($method === 'GET' && $route === '/admin/users') {
    requireAdmin($sessionSecret);
    $envPass = trim((string)($config['admin_passcode'] ?? ''));
    $state = readJsonDb($uploadDir);
    $hasEnvOverride = is_array($state['admin'] ?? null) && !empty($state['admin']['overridesEnv']);
    $configuredByEnv = $envPass !== '' && !$hasEnvOverride;
    $envEmail = $configuredByEnv ? strtolower(trim((string)($config['admin_email'] ?? ''))) : '';
    $rawUsers = is_array($state['users'] ?? null) ? $state['users'] : [];
    $list = [];
    $seen = [];

    if ($envEmail !== '') {
        $seen[$envEmail] = true;
        $matched = null;
        foreach ($rawUsers as $u) {
            if (strtolower((string)($u['email'] ?? '')) === $envEmail) {
                $matched = $u;
                break;
            }
        }
        $list[] = [
            'id' => (string)($matched['id'] ?? 'ENV-ADMIN'),
            'fullName' => (string)($matched['fullName'] ?? 'Portal Owner'),
            'email' => $envEmail,
            'role' => 'admin',
            'createdAt' => (string)($matched['createdAt'] ?? gmdate('c', 0)),
            'isEnvAdmin' => true,
        ];
    }

    foreach ($rawUsers as $u) {
        $lower = strtolower((string)($u['email'] ?? ''));
        if ($lower === '' || isset($seen[$lower])) {
            continue;
        }
        $seen[$lower] = true;
        $list[] = [
            'id' => (string)($u['id'] ?? ''),
            'fullName' => (string)($u['fullName'] ?? ''),
            'email' => (string)($u['email'] ?? ''),
            'role' => (($u['role'] ?? 'client') === 'admin') ? 'admin' : 'client',
            'createdAt' => (string)($u['createdAt'] ?? gmdate('c')),
        ];
    }

    if (is_array($state['admin'] ?? null)) {
        $adminEmail = strtolower((string)($state['admin']['email'] ?? ''));
        if ($adminEmail !== '' && !isset($seen[$adminEmail])) {
            $list[] = [
                'id' => 'LEGACY-ADMIN',
                'fullName' => 'Portal Owner',
                'email' => (string)$state['admin']['email'],
                'role' => 'admin',
                'createdAt' => (string)($state['admin']['claimedAt'] ?? gmdate('c')),
            ];
        }
    }

    respond(200, [
        'users' => $list,
        'configuredByEnv' => $configuredByEnv,
        'envAdminEmail' => $envEmail !== '' ? $envEmail : null,
    ]);
}

// Admin: POST /api/admin/users
if ($method === 'POST' && $route === '/admin/users') {
    requireAdmin($sessionSecret);
    $body = readJsonBody();
    $fullName = trim((string)($body['fullName'] ?? ''));
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $password = (string)($body['password'] ?? '');
    $role = (($body['role'] ?? 'client') === 'admin') ? 'admin' : 'client';

    if (strlen($fullName) < 2) {
        respond(400, ['error' => "Please enter the user's full name (at least 2 characters)."]);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respond(400, ['error' => 'Please enter a valid email address.']);
    }
    if (strlen($password) < 8) {
        respond(400, ['error' => 'Password must be at least 8 characters.']);
    }

    $envPass = trim((string)($config['admin_passcode'] ?? ''));
    $rawEnvEmail = $envPass !== '' ? strtolower(trim((string)($config['admin_email'] ?? ''))) : '';
    $hash = password_hash($password, PASSWORD_DEFAULT);
    $recoveryCode = generateRecoveryCode();
    $recoveryHash = hashCodeSha256($recoveryCode);

    $res = mutateJsonDb($uploadDir, static function (array &$state) use ($fullName, $email, $role, $hash, $recoveryHash, $rawEnvEmail): array {
        $envEmail = !empty($state['admin']['overridesEnv']) ? '' : $rawEnvEmail;
        if ($envEmail !== '' && hash_equals($envEmail, $email)) {
            return ['ok' => false, 'error' => 'This email is already configured as the server environment Admin.'];
        }
        $users = is_array($state['users'] ?? null) ? $state['users'] : [];
        foreach ($users as $u) {
            if (strtolower((string)($u['email'] ?? '')) === $email) {
                return ['ok' => false, 'error' => 'A user with this email already exists.'];
            }
        }
        if (is_array($state['admin'] ?? null) && strtolower((string)($state['admin']['email'] ?? '')) === $email) {
            return ['ok' => false, 'error' => 'A user with this email already exists.'];
        }
        $now = gmdate('c');
        $record = [
            'id' => 'USR-' . bin2hex(random_bytes(6)),
            'fullName' => substr($fullName, 0, 120),
            'email' => substr($email, 0, 160),
            'role' => $role,
            'passwordHash' => $hash,
            'recoveryCodeHash' => $recoveryHash,
            'createdAt' => $now,
        ];
        array_unshift($users, $record);
        $state['users'] = $users;
        return [
            'ok' => true,
            'user' => [
                'id' => $record['id'],
                'fullName' => $record['fullName'],
                'email' => $record['email'],
                'role' => $record['role'],
                'createdAt' => $record['createdAt'],
            ],
        ];
    });

    if (!$res['ok']) {
        respond(400, ['error' => $res['error']]);
    }
    respond(201, ['user' => $res['user'], 'recoveryCode' => $recoveryCode]);
}

// Admin: PATCH / DELETE /api/admin/users/:id
if (preg_match('#^/admin/users/([A-Za-z0-9-]+)$#', $route, $matches)) {
    $actingEmail = strtolower(trim(requireAdmin($sessionSecret)));
    $id = $matches[1];
    $envPass = trim((string)($config['admin_passcode'] ?? ''));
    $rawEnvEmail = $envPass !== '' ? strtolower(trim((string)($config['admin_email'] ?? ''))) : '';

    if ($method === 'PATCH') {
        $body = readJsonBody();
        $role = (string)($body['role'] ?? '');
        if (!in_array($role, ['admin', 'client'], true)) {
            respond(400, ['error' => 'Role must be admin or client.']);
        }
        $res = mutateJsonDb($uploadDir, static function (array &$state) use ($id, $role, $actingEmail, $envPass, $rawEnvEmail): array {
            $envConfigured = ($envPass !== '') && empty($state['admin']['overridesEnv']);
            $envEmail = $envConfigured ? $rawEnvEmail : '';
            $users = is_array($state['users'] ?? null) ? $state['users'] : [];
            $foundIdx = -1;
            foreach ($users as $idx => $u) {
                if ((string)($u['id'] ?? '') === $id) {
                    $foundIdx = $idx;
                    break;
                }
            }
            if ($foundIdx === -1) {
                return ['ok' => false, 'error' => 'User account not found.'];
            }
            $target = $users[$foundIdx];
            $targetLower = strtolower((string)($target['email'] ?? ''));
            if ($envEmail !== '' && hash_equals($envEmail, $targetLower) && $role !== 'admin') {
                return ['ok' => false, 'error' => 'The server environment Admin account cannot be demoted.'];
            }
            if ($actingEmail !== '' && hash_equals($actingEmail, $targetLower) && $role !== 'admin') {
                return ['ok' => false, 'error' => 'You cannot remove your own active Admin access.'];
            }
            if (($target['role'] ?? '') === 'admin' && $role === 'client' && !$envConfigured) {
                $otherAdmin = false;
                foreach ($users as $idx => $u) {
                    if ($idx !== $foundIdx && ($u['role'] ?? '') === 'admin') {
                        $otherAdmin = true;
                        break;
                    }
                }
                if (!$otherAdmin && is_array($state['admin'] ?? null) && strtolower((string)($state['admin']['email'] ?? '')) !== $targetLower) {
                    $otherAdmin = true;
                }
                if (!$otherAdmin) {
                    return ['ok' => false, 'error' => 'Cannot demote the only Admin account.'];
                }
            }
            $users[$foundIdx]['role'] = $role;
            $state['users'] = $users;
            if ($role === 'client' && is_array($state['admin'] ?? null) && strtolower((string)($state['admin']['email'] ?? '')) === $targetLower) {
                $state['admin'] = null;
            }
            return [
                'ok' => true,
                'user' => [
                    'id' => (string)$users[$foundIdx]['id'],
                    'fullName' => (string)$users[$foundIdx]['fullName'],
                    'email' => (string)$users[$foundIdx]['email'],
                    'role' => $role,
                    'createdAt' => (string)$users[$foundIdx]['createdAt'],
                ],
            ];
        });
        if (!$res['ok']) {
            respond(400, ['error' => $res['error']]);
        }
        respond(200, ['user' => $res['user']]);
    }

    if ($method === 'DELETE') {
        $res = mutateJsonDb($uploadDir, static function (array &$state) use ($id, $actingEmail, $envPass, $rawEnvEmail): array {
            $envConfigured = ($envPass !== '') && empty($state['admin']['overridesEnv']);
            $envEmail = $envConfigured ? $rawEnvEmail : '';
            $users = is_array($state['users'] ?? null) ? $state['users'] : [];
            $foundIdx = -1;
            foreach ($users as $idx => $u) {
                if ((string)($u['id'] ?? '') === $id) {
                    $foundIdx = $idx;
                    break;
                }
            }
            if ($foundIdx === -1) {
                return ['ok' => false, 'error' => 'User account not found.'];
            }
            $target = $users[$foundIdx];
            $targetLower = strtolower((string)($target['email'] ?? ''));
            if ($envEmail !== '' && hash_equals($envEmail, $targetLower)) {
                return ['ok' => false, 'error' => 'The server environment Admin account cannot be deleted here.'];
            }
            if ($actingEmail !== '' && hash_equals($actingEmail, $targetLower)) {
                return ['ok' => false, 'error' => 'You cannot delete your own active Admin account.'];
            }
            if (($target['role'] ?? '') === 'admin' && !$envConfigured) {
                $otherAdmin = false;
                foreach ($users as $idx => $u) {
                    if ($idx !== $foundIdx && ($u['role'] ?? '') === 'admin') {
                        $otherAdmin = true;
                        break;
                    }
                }
                if (!$otherAdmin && is_array($state['admin'] ?? null) && strtolower((string)($state['admin']['email'] ?? '')) !== $targetLower) {
                    $otherAdmin = true;
                }
                if (!$otherAdmin) {
                    return ['ok' => false, 'error' => 'Cannot delete the only remaining Admin account.'];
                }
            }
            array_splice($users, $foundIdx, 1);
            $state['users'] = $users;
            if (is_array($state['admin'] ?? null) && strtolower((string)($state['admin']['email'] ?? '')) === $targetLower) {
                $state['admin'] = null;
            }
            return ['ok' => true];
        });
        if (!$res['ok']) {
            respond(400, ['error' => $res['error']]);
        }
        respond(200, ['ok' => true]);
    }
}

respond(404, ['error' => 'API route not found.']);
