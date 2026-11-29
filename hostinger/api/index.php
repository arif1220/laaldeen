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
        header('Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS');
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
        return ['enquiries' => [], 'newsletter' => [], 'admin' => null];
    }
    $raw = file_get_contents($path);
    $parsed = $raw !== false ? json_decode($raw, true) : null;
    if (!is_array($parsed)) {
        return ['enquiries' => [], 'newsletter' => [], 'admin' => null];
    }
    return [
        'enquiries' => is_array($parsed['enquiries'] ?? null) ? $parsed['enquiries'] : [],
        'newsletter' => is_array($parsed['newsletter'] ?? null) ? $parsed['newsletter'] : [],
        'admin' => is_array($parsed['admin'] ?? null) ? $parsed['admin'] : null,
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

function createToken(string $email, string $secret, int $ttlSeconds = 43200): string
{
    $payload = json_encode([
        'sub' => $email,
        'role' => 'admin',
        'exp' => time() + $ttlSeconds,
        'jti' => bin2hex(random_bytes(8)),
    ], JSON_THROW_ON_ERROR);
    $encoded = base64UrlEncode($payload);
    $sig = base64UrlEncode(hash_hmac('sha256', $encoded, $secret, true));
    return $encoded . '.' . $sig;
}

function verifyToken(?string $token, string $secret): ?string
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
    if (
        !is_array($payload) ||
        empty($payload['sub']) ||
        ($payload['role'] ?? '') !== 'admin' ||
        !isset($payload['exp']) ||
        (int)$payload['exp'] < time()
    ) {
        return null;
    }
    return (string)$payload['sub'];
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

function requireAdmin(string $secret): string
{
    $email = verifyToken(extractBearerToken(), $secret);
    if ($email === null) {
        respond(401, ['error' => 'Authentication required.']);
    }
    return $email;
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
$uriPath = (string)(parse_url((string)($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH) ?: '/');
$route = preg_replace('#^/api#', '', $uriPath) ?: '/';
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

// GET /api/auth/status
if ($method === 'GET' && $route === '/auth/status') {
    $envPass = trim((string)($config['admin_passcode'] ?? ''));
    $sessionEmail = verifyToken(extractBearerToken(), $sessionSecret);

    if ($envPass !== '') {
        respond(200, [
            'needsSetup' => false,
            'configuredByEnv' => true,
            'authenticated' => $sessionEmail !== null,
            'email' => $sessionEmail,
        ]);
    }

    if ($pdo !== null) {
        $count = (int)$pdo->query('SELECT COUNT(*) FROM admin_users')->fetchColumn();
    } else {
        $state = readJsonDb($uploadDir);
        $count = $state['admin'] !== null ? 1 : 0;
    }

    respond(200, [
        'needsSetup' => $count === 0,
        'configuredByEnv' => false,
        'authenticated' => $sessionEmail !== null,
        'email' => $sessionEmail,
    ]);
}

// POST /api/auth/setup
if ($method === 'POST' && $route === '/auth/setup') {
    $envPass = trim((string)($config['admin_passcode'] ?? ''));
    if ($envPass !== '') {
        respond(403, ['error' => 'Admin password is already configured via server config.']);
    }

    $body = readJsonBody();
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $password = (string)($body['password'] ?? '');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respond(403, ['error' => 'Please provide a valid admin email address.']);
    }
    if (strlen($password) < 8) {
        respond(403, ['error' => 'Admin password must be at least 8 characters.']);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);

    if ($pdo !== null) {
        $pdo->beginTransaction();
        $existing = (int)$pdo->query('SELECT COUNT(*) FROM admin_users FOR UPDATE')->fetchColumn();
        if ($existing > 0) {
            $pdo->rollBack();
            respond(403, ['error' => 'Admin account has already been claimed.']);
        }
        $ins = $pdo->prepare('INSERT INTO admin_users (email, password_hash) VALUES (?, ?)');
        $ins->execute([$email, $hash]);
        $pdo->commit();
    } else {
        $claimed = mutateJsonDb($uploadDir, static function (array &$state) use ($email, $hash): bool {
            if ($state['admin'] !== null) {
                return false;
            }
            $state['admin'] = [
                'email' => $email,
                'passwordHash' => $hash,
                'claimedAt' => gmdate('c'),
            ];
            return true;
        });
        if (!$claimed) {
            respond(403, ['error' => 'Admin account has already been claimed.']);
        }
    }

    $token = createToken($email, $sessionSecret);
    respond(201, ['token' => $token, 'email' => $email]);
}

// POST /api/auth/login
if ($method === 'POST' && $route === '/auth/login') {
    $body = readJsonBody();
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $password = (string)($body['password'] ?? '');
    $envPass = trim((string)($config['admin_passcode'] ?? ''));

    if ($envPass !== '') {
        $cfgEmail = strtolower(trim((string)($config['admin_email'] ?? 'admin@laaldeenandsons.com')));
        if (($email === '' || hash_equals($cfgEmail, $email)) && hash_equals($envPass, $password)) {
            respond(200, [
                'token' => createToken($cfgEmail, $sessionSecret),
                'email' => $cfgEmail,
            ]);
        }
        respond(401, ['error' => 'Invalid email or password.']);
    }

    if ($pdo !== null) {
        $stmt = $pdo->prepare('SELECT email, password_hash FROM admin_users WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        $admin = $stmt->fetch();
        if (!$admin || !password_verify($password, (string)$admin['password_hash'])) {
            respond(401, ['error' => 'Invalid email or password.']);
        }
        respond(200, [
            'token' => createToken((string)$admin['email'], $sessionSecret),
            'email' => (string)$admin['email'],
        ]);
    }

    $state = readJsonDb($uploadDir);
    $admin = $state['admin'];
    if (
        !$admin ||
        strtolower((string)($admin['email'] ?? '')) !== $email ||
        !password_verify($password, (string)($admin['passwordHash'] ?? ''))
    ) {
        respond(401, ['error' => 'Invalid email or password.']);
    }
    respond(200, [
        'token' => createToken((string)$admin['email'], $sessionSecret),
        'email' => (string)$admin['email'],
    ]);
}

if ($method === 'POST' && $route === '/auth/logout') {
    respond(200, ['ok' => true]);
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

respond(404, ['error' => 'API route not found.']);
