#!/usr/bin/env bash
# Runs the migrations and the SQL tests in supabase/tests against a throw-away database
# on a plain PostgreSQL 15+ server (CI service container, or a local install).
#
#   DATABASE_URL=postgres://user:pass@localhost:5432/postgres npm run test:db
#
# The database named in DATABASE_URL is only used to create and drop a temporary database.
set -euo pipefail
cd "$(dirname "$0")/.."

: "${DATABASE_URL:?Set DATABASE_URL to a PostgreSQL server you can create databases on}"
db="borrow_buddy_test_$$"
base="${DATABASE_URL%/*}"
url="$base/$db"

psql -q "$DATABASE_URL" -c "create database $db"
trap 'psql -q "$DATABASE_URL" -c "drop database if exists $db with (force)"' EXIT

run() {
  local out
  out=$(psql -q -X -t -v ON_ERROR_STOP=1 "$url" -f "$1" 2>&1) || { echo "$out"; echo "FAILED in $1"; exit 1; }
  if [ -n "$out" ]; then echo "$out" | grep -v "^\s*$" | sed 's/^psql:[^ ]* NOTICE:  /  /'; fi
}

run supabase/tests/00_stub_supabase.sql
for f in supabase/migrations/*.sql; do run "$f"; done
run supabase/tests/helpers.sql
for f in supabase/tests/*.test.sql; do
  echo "--- $f"
  run "$f"
done
echo "All database tests passed."
