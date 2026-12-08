<?php
/*
 * auto_prepend_file for PHP's built-in web server (Windows LAN test only).
 *
 * The built-in server handles one request at a time. WordPress normally fires
 * wp-cron.php over HTTP on page loads; that self-request would occupy the only
 * worker and stall every other device until it times out. Disabling the HTTP
 * cron trigger keeps the LAN test responsive (do the same on a real deployment
 * with a system cron job, see deploy/wordpress-cron.txt).
 */

if (!defined('DISABLE_WP_CRON')) {
    define('DISABLE_WP_CRON', true);
}
