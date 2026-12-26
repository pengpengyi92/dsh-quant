#!/usr/bin/env sh
set -eu
DB="database/dsh_quant_catalog.sqlite"
command -v sqlite3 >/dev/null 2>&1 || { echo "sqlite3 CLI is required" >&2; exit 1; }
rm -f "$DB" "$DB-wal" "$DB-shm"
sqlite3 "$DB" < database/schema.sql
sqlite3 "$DB" < database/seed.sql
sqlite3 "$DB" "PRAGMA integrity_check; SELECT collection, COUNT(*) FROM catalog_entry GROUP BY collection ORDER BY collection;"
