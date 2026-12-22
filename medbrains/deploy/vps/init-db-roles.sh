#!/bin/sh
# Idempotent creation and password sync for PostgreSQL RLS roles:
#   - medbrains_app           (HTTP requests; Row-Level Security enforced)
#   - medbrains_outbox_worker (background passes; crosses tenants)
# Never prints passwords.
set -eu

: "${PGHOST:=postgres}"
: "${PGPORT:=5432}"
: "${PGDATABASE:=medbrains}"
: "${PGUSER:=medbrains}"
: "${POSTGRES_PASSWORD:?POSTGRES_PASSWORD is required}"
: "${DB_APP_PASSWORD:?DB_APP_PASSWORD is required}"
: "${DB_WORKER_PASSWORD:?DB_WORKER_PASSWORD is required}"

export PGPASSWORD="$POSTGRES_PASSWORD"

psql -h "$PGHOST" -p "$PGPORT" -U "$PGUSER" -d "$PGDATABASE" \
  -v ON_ERROR_STOP=1 \
  -v app_pw="$DB_APP_PASSWORD" \
  -v worker_pw="$DB_WORKER_PASSWORD" <<'SQL'
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'medbrains_app') THEN
    CREATE ROLE medbrains_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'medbrains_outbox_worker') THEN
    CREATE ROLE medbrains_outbox_worker LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE;
  END IF;
END
$$;

ALTER ROLE medbrains_app LOGIN PASSWORD :'app_pw';
ALTER ROLE medbrains_outbox_worker LOGIN PASSWORD :'worker_pw';
SQL

echo "[db-roles-init] verified medbrains_app and medbrains_outbox_worker"

