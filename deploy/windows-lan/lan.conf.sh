#!/usr/bin/env bash
# Shared settings for the Windows LAN test stack (sourced by lan-up.sh / lan-down.sh).
#
# This harness exists only to make the multi-device test repeatable. Nothing in
# it is used by a real deployment: those run under nginx + php-fpm + systemd as
# described in deploy/nginx/, deploy/systemd/ and deploy/frontend.env.example.
#
# Everything below describes THIS laptop; edit the paths if the site moves.

# --- Address other devices will use -----------------------------------------
# Leave empty to auto-detect the LAN IPv4 of the active adapter. Set it to pin
# an address (for example when using a static Ethernet address for Phase 2):
#   LAN_IP=192.168.50.1 ./lan-up.sh
LAN_IP="${LAN_IP:-}"

# --- Ports ------------------------------------------------------------------
# The frontend is what devices type (http://<LAN_IP>:4173). WordPress must be
# reachable on its own port because the browser calls /wp-json/ directly.
WP_PORT="${WP_PORT:-8080}"
FRONTEND_PORT="${FRONTEND_PORT:-4173}"
MYSQL_PORT="${MYSQL_PORT:-10006}"

# --- Local (Flywheel "Local") site ------------------------------------------
LOCAL_APP="C:/Users/HP/AppData/Roaming/Local"
LOCAL_RUN="$LOCAL_APP/run/Meqw7aU6D"

WP_ROOT="C:/Users/HP/Local Sites/uepdates/app/public"
PHP_BIN="$LOCAL_APP/lightning-services/php-8.2.29+0/bin/win64/php.exe"
PHP_INI="$LOCAL_RUN/conf/php/php.ini"
MYSQLD_BIN="$LOCAL_APP/lightning-services/mysql-8.4.0+2/bin/win64/bin/mysqld.exe"
MYSQL_CNF="$LOCAL_RUN/conf/mysql/my.cnf"

# Database credentials, kept in step with app/public/wp-config.php. Local's
# MySQL listens on MYSQL_PORT, not 3306 (3306 is a different server).
DB_NAME="${DB_NAME:-local}"
DB_USER="${DB_USER:-root}"
DB_PASSWORD="${DB_PASSWORD:-root}"

# --- Frontend ---------------------------------------------------------------
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FRONTEND_ROOT="$(cd "$HERE/../.." && pwd)"
LOG_DIR="$HERE/logs"
STATE_FILE="$HERE/logs/lan-origin.txt"

mkdir -p "$LOG_DIR"

# URL of each service as other devices see it.
wp_origin() { echo "http://${LAN_IP}:${WP_PORT}"; }
site_origin() { echo "http://${LAN_IP}:${FRONTEND_PORT}"; }

# Picks the first non-loopback, non-virtual IPv4 address. Wi-Fi or Ethernet,
# whichever is up, is what the phone or the second laptop must be able to reach.
detect_lan_ip() {
  powershell.exe -NoProfile -Command "Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { \$_.IPAddress -notlike '127.*' -and \$_.IPAddress -notlike '169.254.*' -and \$_.InterfaceAlias -notmatch 'Loopback|VMware|vEthernet|Bluetooth' } | Sort-Object InterfaceIndex | Select-Object -First 1 -ExpandProperty IPAddress" | tr -d '\r'
}

port_listening() {
  netstat -ano | grep -q ":$1 .*LISTENING"
}

# Windows PID of whatever listens on a port. netstat reports Windows PIDs,
# while bash's $! is an MSYS pid that taskkill cannot use, so record this one.
port_owner_pid() {
  netstat -ano | grep ":$1 .*LISTENING" | awk '{print $5}' | head -n 1 | tr -d '\r'
}

# Windows command line of a PID; empty when the process no longer exists.
# Used before killing, so a port reused by something else is never touched.
process_command_line() {
  powershell.exe -NoProfile -Command "(Get-CimInstance Win32_Process -Filter 'ProcessId=$1' -ErrorAction SilentlyContinue).CommandLine" 2>/dev/null | tr -d '\r'
}

# Text expected in each service's command line, used to confirm ownership.
MYSQL_MARKER="Meqw7aU6D"
WP_MARKER="windows-lan/router.php"
FRONTEND_MARKER="server.mjs"

# Wait for a TCP port to accept connections; prints nothing, returns 1 on timeout.
wait_for_port() {
  local port=$1 deadline=$((SECONDS + ${2:-45}))
  while [ "$SECONDS" -lt "$deadline" ]; do
    port_listening "$port" && return 0
    sleep 1
  done
  return 1
}

wait_for_http() {
  local url=$1 deadline=$((SECONDS + ${2:-45}))
  while [ "$SECONDS" -lt "$deadline" ]; do
    if curl -fsS -o /dev/null "$url" 2>/dev/null; then return 0; fi
    sleep 1
  done
  return 1
}
