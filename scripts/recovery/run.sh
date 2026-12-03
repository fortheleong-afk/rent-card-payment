#!/usr/bin/env bash
# Starts a private socket-only fixture cluster. Requires PostgreSQL 16+ and OpenSSL.
set -euo pipefail
umask 077
cd "$(dirname "$0")/../.."
work=$(mktemp -d /tmp/divercity-recovery.XXXXXXXX)
export PGHOST="$work" PGUSER=postgres PGPORT=5432
unset PGSERVICE PGSERVICEFILE PGOPTIONS PGDATABASE PGPASSWORD PGPASSFILE
started=0
cleanup() {
  if [[ $started == 1 ]]; then pg_ctl -D "$work/pg" -m fast -w stop >/dev/null; fi
  rm -rf -- "$work"
}
trap cleanup EXIT
initdb -U postgres -D "$work/pg" --no-locale -E UTF8 -A trust >/dev/null
pg_ctl -D "$work/pg" -l "$work/server.log" -o "-k $work -c listen_addresses=''" -w start >/dev/null
started=1
createdb drill_source
createdb drill_restored
sql=(psql -XqAt -v ON_ERROR_STOP=1)
for file in supabase/tests/local_platform.sql supabase/schema.sql supabase/migrations/*.sql; do
  "${sql[@]}" -d drill_source -f "$file" >/dev/null
done

sample=public/sample-lease.pdf
digest=$(openssl dgst -sha256 -r "$sample" | cut -d' ' -f1)
bytes=$(wc -c < "$sample" | tr -d ' ')
"${sql[@]}" -d drill_source -v file_digest="$digest" -v file_bytes="$bytes" -f scripts/recovery/seed.sql >/dev/null
object_path=$("${sql[@]}" -d drill_source -c 'select contract_file_path from public.rent_applications')
mkdir -p "$work/source/$(dirname "$object_path")" "$work/restored"
cp "$sample" "$work/source/$object_path"
openssl rand -hex 32 > "$work/key"
tar -C "$work/source" -cf - . | openssl enc -aes-256-cbc -salt -pbkdf2 -pass "file:$work/key" -out "$work/contracts.enc"
pg_dump -Fc -d drill_source -f "$work/database.dump"
pg_restore --exit-on-error --single-transaction -d drill_restored "$work/database.dump"
openssl enc -d -aes-256-cbc -pbkdf2 -pass "file:$work/key" -in "$work/contracts.enc" | tar -C "$work/restored" -xf -
cmp "$sample" "$work/restored/$object_path"

for table in public.rent_applications public.application_status_history public.notifications storage.objects divercity_private.review_email_outbox; do
  query="select row_to_json(r) from $table r order by id"
  "${sql[@]}" -d drill_source -c "$query" > "$work/expected"
  "${sql[@]}" -d drill_restored -c "$query" > "$work/actual"
  test -s "$work/expected"
  cmp "$work/expected" "$work/actual"
done
"${sql[@]}" -d drill_restored -f scripts/recovery/check.sql >/dev/null
echo 'Recovery passed: application, history, notification, lease bytes, access policies and scoped mail queue.'
