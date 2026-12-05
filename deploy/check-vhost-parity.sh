#!/bin/sh
# Catches drift between a vhost's TLS server block and the plain-HTTP variant
# that ships, commented, at the end of the same file.
#
#   sh deploy/check-vhost-parity.sh                 # both vhosts
#   sh deploy/check-vhost-parity.sh path/to.conf    # one file
#
# Exit status 0 when every pair matches, 1 when one has drifted. Comments and
# blank lines are ignored, so prose can move freely.
set -u

# Lines that are supposed to differ: TLS listeners, certificate directives,
# HSTS (never sent over plain HTTP) and the HTTPS FastCGI flag.
normalize() {
  grep -vE '^[[:space:]]*(#|$)|^[[:space:]]*listen |^[[:space:]]*ssl_|Strict-Transport-Security|^[[:space:]]*fastcgi_param HTTPS on;' || true
}

status=0

check() {
  file=$1
  dir=$(mktemp -d) || exit 1

  # The active TLS block is the second `server` block; the variant is the only
  # block between the BEGIN/END markers.
  awk '/^server \{/ { n++ } n == 2' "$file" | normalize > "$dir/tls"
  sed -n '/^# >>> BEGIN plain-HTTP variant/,/^# <<< END plain-HTTP variant/p' "$file" \
    | sed -e '1d;$d' -e 's/^# \?$//' -e 's/^# //' | normalize > "$dir/http"

  if diff -u "$dir/tls" "$dir/http" > "$dir/diff"; then
    echo "ok   $file"
  else
    echo "FAIL $file — TLS block and port-80 variant disagree:"
    sed -e '1,2d' "$dir/diff"
    status=1
  fi

  rm -rf "$dir"
}

if [ "$#" -gt 0 ]; then
  for file in "$@"; do check "$file"; done
else
  for file in deploy/nginx/cms.uep.edu.ph.conf deploy/nginx/uepdates.uep.edu.ph.conf; do
    check "$file"
  done
fi

exit "$status"
