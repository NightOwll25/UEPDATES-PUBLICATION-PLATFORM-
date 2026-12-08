#!/usr/bin/env bash
# Stops only the services that lan-up.sh started itself (it records their
# Windows PIDs in deploy/windows-lan/logs/). Anything that was already running
# when lan-up.sh started is left alone, including MySQL started by the Local app.
#
# Each PID is checked against the command line that service is expected to have,
# so a port that was reused by another program is never killed.

set -uo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=lan.conf.sh
source "$HERE/lan.conf.sh"

stopped=0

stop_service() {
  local name=$1 port=$2 marker=$3
  local pid_file="$LOG_DIR/$name.pid" pid command_line

  [ -f "$pid_file" ] || return 0
  pid="$(tr -d ' \r\n' <"$pid_file")"
  rm -f "$pid_file"

  if [ -z "$pid" ]; then
    printf '%s: no PID recorded, left running\n' "$name"
    return 0
  fi

  command_line="$(process_command_line "$pid")"

  case "$command_line" in
    *"$marker"*)
      # /T also ends child processes; // spelling survives Git Bash path conversion.
      taskkill //F //T //PID "$pid" >/dev/null 2>&1
      printf 'stopped %s (pid %s)\n' "$name" "$pid"
      stopped=1
      ;;
    "")
      printf '%s: pid %s already gone\n' "$name" "$pid"
      ;;
    *)
      printf '%s: pid %s is now a different program, left running\n' "$name" "$pid"
      ;;
  esac
}

stop_service frontend "$FRONTEND_PORT" "$FRONTEND_MARKER"
stop_service wordpress "$WP_PORT" "$WP_MARKER"
stop_service mysql "$MYSQL_PORT" "$MYSQL_MARKER"

if [ "$stopped" -eq 0 ]; then
  echo "nothing was stopped: no service started by lan-up.sh is still running"
fi

sleep 1
if port_listening "$FRONTEND_PORT"; then
  echo "note: something still listens on $FRONTEND_PORT (not started by these scripts)"
fi
if port_listening "$WP_PORT"; then
  echo "note: something still listens on $WP_PORT (not started by these scripts)"
fi
