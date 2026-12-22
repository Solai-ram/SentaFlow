#!/bin/sh
set -eu

: "${PGHOST:=postgres}"
: "${PGPORT:=5432}"
: "${POSTGRES_DB:=medbrains}"
: "${POSTGRES_USER:=medbrains}"
: "${BACKUP_SCHEDULE:=0 2 * * *}"
: "${BACKUP_KEEP_DAYS:=14}"
: "${BACKUP_RECIPIENTS_FILE:=/run/secrets/backup_recipients.txt}"

run_backup() {
  if [ ! -s "$BACKUP_RECIPIENTS_FILE" ]; then
    echo "ERROR: $BACKUP_RECIPIENTS_FILE missing or empty; refusing unencrypted backup" >&2
    return 1
  fi

  ts="$(date -u +%Y%m%dT%H%M%SZ)"
  work="/tmp/medbrains-backup-$ts"
  mkdir -p "$work"
  trap 'rm -rf "$work"' EXIT

  echo "[backup] dumping PostgreSQL ($POSTGRES_DB)..."
  PGPASSWORD="$POSTGRES_PASSWORD" pg_dump \
    -h "$PGHOST" -p "$PGPORT" -U "$POSTGRES_USER" -d "$POSTGRES_DB" \
    -Fc -f "$work/db.dump"

  echo "[backup] archiving objects..."
  tar -C /data/objects -cf "$work/objects.tar" .

  echo "[backup] sealing with age..."
  age -R "$BACKUP_RECIPIENTS_FILE" -o "$work/db.dump.age" "$work/db.dump"
  age -R "$BACKUP_RECIPIENTS_FILE" -o "$work/objects.tar.age" "$work/objects.tar"
  rm -f "$work/db.dump" "$work/objects.tar"

  if [ -n "${BACKUP_S3_BUCKET:-}" ]; then
    ep_flag=""
    if [ -n "${BACKUP_S3_ENDPOINT:-}" ]; then
      ep_flag="--endpoint-url $BACKUP_S3_ENDPOINT"
    fi
    prefix="${BACKUP_S3_PREFIX:-medbrains/nightly}"
    # shellcheck disable=SC2086
    aws $ep_flag s3 cp "$work/db.dump.age" "s3://${BACKUP_S3_BUCKET}/${prefix}/${ts}/db.dump.age"
    # shellcheck disable=SC2086
    aws $ep_flag s3 cp "$work/objects.tar.age" "s3://${BACKUP_S3_BUCKET}/${prefix}/${ts}/objects.tar.age"
    echo "[backup] uploaded s3://${BACKUP_S3_BUCKET}/${prefix}/${ts}/"
  else
    mkdir -p /backups
    cp "$work/db.dump.age" "/backups/${ts}-db.dump.age"
    cp "$work/objects.tar.age" "/backups/${ts}-objects.tar.age"
    find /backups -type f -name '*.age' -mtime +"$BACKUP_KEEP_DAYS" -delete
    echo "[backup] saved locally to /backups/${ts}-*.age"
  fi
}

if [ "${1:-}" = "--once" ]; then
  run_backup
  exit 0
fi

echo "$BACKUP_SCHEDULE /usr/local/bin/backup-entrypoint.sh --once >> /proc/1/fd/1 2>> /proc/1/fd/2" > /etc/crontabs/root
echo "[backup] scheduler started ($BACKUP_SCHEDULE)"
exec crond -f -l 8

