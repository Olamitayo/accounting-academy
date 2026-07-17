#!/bin/sh
# Local dev Meilisearch — single binary at ~/.local/bin/meilisearch,
# data in .meilidata/. Mirrors production (Railway) behaviour incl. auth.
#
#   npm run search:start
#   npm run search:stop
set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BIN="$HOME/.local/bin/meilisearch"
DATA="$ROOT/.meilidata"
PIDFILE="$DATA/meilisearch.pid"
PORT=7700

# Read the master key from .env so app and server always agree.
KEY=$(grep '^MEILISEARCH_API_KEY=' "$ROOT/.env" | cut -d'"' -f2)
if [ -z "$KEY" ]; then
  echo "MEILISEARCH_API_KEY is not set in .env" >&2
  exit 1
fi

case "$1" in
  start)
    if [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
      echo "Meilisearch already running on port $PORT."
      exit 0
    fi
    mkdir -p "$DATA"
    nohup "$BIN" \
      --db-path "$DATA/db" \
      --http-addr "127.0.0.1:$PORT" \
      --master-key "$KEY" \
      --no-analytics \
      >"$DATA/server.log" 2>&1 &
    echo $! > "$PIDFILE"
    sleep 1
    if kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
      echo "Ready: http://localhost:$PORT"
    else
      echo "Failed to start — see .meilidata/server.log" >&2
      exit 1
    fi
    ;;
  stop)
    if [ -f "$PIDFILE" ]; then
      kill "$(cat "$PIDFILE")" 2>/dev/null || true
      rm -f "$PIDFILE"
      echo "Meilisearch stopped."
    else
      echo "Not running."
    fi
    ;;
  *)
    echo "usage: $0 {start|stop}" >&2
    exit 1
    ;;
esac
