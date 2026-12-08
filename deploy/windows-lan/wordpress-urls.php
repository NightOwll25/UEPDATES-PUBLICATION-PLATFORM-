<?php
/*
 * Points WordPress at the LAN origin browsers actually use.
 *
 * WordPress derives every admin URL, media URL and post permalink from
 * wp_options.home / wp_options.siteurl. This site was created with
 * http://uepdates.development, which a phone cannot resolve, so the CMS
 * redirects devices there and featured images break until both rows name the
 * LAN address. Post content that hard-codes an old origin is rewritten too so
 * inline links keep working.
 *
 * Usage: php wordpress-urls.php http://10.185.118.83:8080 [state-file]
 *
 * Safe to run repeatedly: it only replaces origins it knows about (the
 * previously applied origin from the state file, and the old dev hostname).
 */

$origin = rtrim((string) ($argv[1] ?? ''), '/');
$stateFile = (string) ($argv[2] ?? '');

if (!preg_match('#^https?://[A-Za-z0-9.\-]+(:\d+)?$#', $origin)) {
    fwrite(STDERR, "Usage: php wordpress-urls.php http://<LAN-IP>:<port> [state-file]\n");
    exit(1);
}

// Mirrors app/public/wp-config.php. Local's MySQL listens on its own port.
$dbHost = getenv('DB_HOST') ?: '127.0.0.1';
$dbPort = (int) (getenv('DB_PORT') ?: 10005);
$dbName = getenv('DB_NAME') ?: 'local';
$dbUser = getenv('DB_USER') ?: 'root';
$dbPass = getenv('DB_PASSWORD') ?: 'root';

$mysqli = @new mysqli($dbHost, $dbUser, $dbPass, $dbName, $dbPort);

if ($mysqli->connect_errno) {
    fwrite(STDERR, "Database connection failed: {$mysqli->connect_error}\n");
    exit(1);
}

$mysqli->set_charset('utf8');

$previous = '';

if ($stateFile && is_file($stateFile)) {
    $previous = trim((string) file_get_contents($stateFile));
}

// Old origins to migrate away from: wherever the site pointed last time, plus
// the Local development hostname the site was installed with.
$candidates = array_values(array_unique(array_filter(
    array($previous, 'http://uepdates.development', 'https://uepdates.development'),
    static fn ($value) => $value !== '' && $value !== $origin
)));

echo "Target origin: {$origin}\n";

// 1. The two options every URL is generated from.
$optionNames = array('home', 'siteurl');
$stmt = $mysqli->prepare('UPDATE wp_options SET option_value = ? WHERE option_name = ?');

foreach ($optionNames as $optionName) {
    $stmt->bind_param('ss', $origin, $optionName);
    $stmt->execute();
    printf("wp_options.%s: %d row(s) updated\n", $optionName, $stmt->affected_rows);
}

$stmt->close();

// 2. Hard-coded links inside post content.
foreach ($candidates as $old) {
    $like = '%' . $old . '%';
    $stmt = $mysqli->prepare('UPDATE wp_posts SET post_content = REPLACE(post_content, ?, ?) WHERE post_content LIKE ?');
    $stmt->bind_param('sss', $old, $origin, $like);
    $stmt->execute();
    printf("wp_posts.post_content: %d row(s) moved from %s\n", $stmt->affected_rows, $old);
    $stmt->close();
}

// 3. Report anything still pointing elsewhere so it is visible rather than
// silently broken. GUIDs are intentionally left alone (WordPress never uses
// them to build links), but a stale one usually means an old import.
$checks = array(
    'wp_posts.post_content' => 'SELECT COUNT(*) FROM wp_posts WHERE post_content REGEXP \'https?://[^"]*:(8080|[0-9]{2,5})/\' AND post_content NOT LIKE ?',
    'wp_posts.guid (not rewritten)' => 'SELECT COUNT(*) FROM wp_posts WHERE guid NOT LIKE ?',
);

foreach ($checks as $label => $sql) {
    $stmt = $mysqli->prepare($sql);
    $like = '%' . $origin . '%';
    $stmt->bind_param('s', $like);
    $stmt->execute();
    $stmt->bind_result($count);
    $stmt->fetch();
    $stmt->close();
    printf("%s referencing another host: %d\n", $label, (int) $count);
}

if ($stateFile) {
    file_put_contents($stateFile, $origin . PHP_EOL);
    echo "State file written: {$stateFile}\n";
}

$mysqli->close();
