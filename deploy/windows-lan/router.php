<?php
/*
 * Router for PHP's built-in web server (Windows LAN test only).
 *
 * PHP's built-in server has no rewrite rules, so /wp-json/... and the pretty
 * permalinks that the frontend hard-codes would 404. This router serves real
 * files (uploads, wp-admin assets) and sends everything else to WordPress.
 *
 * The document root is passed in by lan-up.sh so this file stays portable.
 */

$docroot = rtrim(getenv('UEPDATES_WP_ROOT') ?: 'C:/Users/HP/Local Sites/uepdates/app/public', '/');
$uri = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/');
$file = $docroot . $uri;

// Real file or directory: let the built-in server handle it.
if ($uri !== '/' && (is_file($file) || is_dir($file))) {
    return false;
}

$_SERVER['SCRIPT_NAME'] = '/index.php';
$_SERVER['PHP_SELF'] = '/index.php';
$_SERVER['SCRIPT_FILENAME'] = $docroot . '/index.php';
require $docroot . '/index.php';
