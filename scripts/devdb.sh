#!/bin/sh
# Local dev PostgreSQL — real Postgres 18 binaries from embedded-postgres,
# running as your user with data in .pgdata/. No Docker or admin needed.
# (The embedded build ships no psql/createdb, so DB creation goes through
# node + pg.)
#
#   npm run db:start   initialize (first run) and start on port 5502
#   npm run db:stop    stop the server
set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PGBIN="$ROOT/node_modules/@embedded-postgres/darwin-arm64/native/bin"
DATA="$ROOT/.pgdata"
PORT=5502
DB=accounting_scholar

export LC_ALL=en_US.UTF-8

case "$1" in
  start)
    if [ ! -d "$DATA" ]; then
      echo "Initializing database cluster in .pgdata ..."
      "$PGBIN/initdb" -D "$DATA" -U postgres -A trust -E UTF8 >/dev/null
    fi
    if "$PGBIN/pg_ctl" -D "$DATA" status >/dev/null 2>&1; then
      echo "Postgres already running on port $PORT."
    else
      "$PGBIN/pg_ctl" -D "$DATA" -l "$DATA/server.log" \
        -o "-p $PORT -k $DATA" start
    fi
    node -e "
      const { Client } = require('pg');
      (async () => {
        const c = new Client({ host: 'localhost', port: $PORT, user: 'postgres', database: 'postgres' });
        await c.connect();
        const r = await c.query(\"SELECT 1 FROM pg_database WHERE datname='$DB'\");
        if (!r.rowCount) await c.query('CREATE DATABASE $DB');
        await c.end();
      })().catch(e => { console.error(e.message); process.exit(1); });
    "
    echo "Ready: postgresql://postgres@localhost:$PORT/$DB"
    ;;
  stop)
    "$PGBIN/pg_ctl" -D "$DATA" stop
    ;;
  *)
    echo "usage: $0 {start|stop}" >&2
    exit 1
    ;;
esac
