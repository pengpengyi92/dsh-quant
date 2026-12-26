$ErrorActionPreference = 'Stop'
$db = 'database/dsh_quant_catalog.sqlite'
if (-not (Get-Command sqlite3 -ErrorAction SilentlyContinue)) { throw 'sqlite3 CLI is required' }
Remove-Item $db, "$db-wal", "$db-shm" -Force -ErrorAction SilentlyContinue
Get-Content database/schema.sql -Raw | sqlite3 $db
Get-Content database/seed.sql -Raw | sqlite3 $db
sqlite3 $db "PRAGMA integrity_check; SELECT collection, COUNT(*) FROM catalog_entry GROUP BY collection ORDER BY collection;"
