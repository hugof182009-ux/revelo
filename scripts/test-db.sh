#!/usr/bin/env bash
# Applique les migrations sur un Postgres 16 jetable et lance les tests pgTAP de supabase/tests.
# Usage : scripts/test-db.sh   (nécessite postgresql-16 et postgresql-16-pgtap)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BIN=/usr/lib/postgresql/16/bin
DIR="$(mktemp -d)"
PORT=54329
RUN=(); [ "$(id -u)" = 0 ] && RUN=(runuser -u postgres --) && chown postgres "$DIR"

"${RUN[@]}" "$BIN/initdb" -D "$DIR/data" -U postgres -A trust >/dev/null
"${RUN[@]}" "$BIN/pg_ctl" -D "$DIR/data" -o "-p $PORT -k $DIR" -l "$DIR/log" start >/dev/null
trap '"${RUN[@]}" "$BIN/pg_ctl" -D "$DIR/data" stop -m fast >/dev/null; rm -rf "$DIR"' EXIT

PSQL=(psql -X -q -v ON_ERROR_STOP=1 -h "$DIR" -p "$PORT" -U postgres -d postgres)
"${PSQL[@]}" -c "alter database postgres set search_path = public, extensions" >/dev/null
"${PSQL[@]}" -f "$ROOT/scripts/supabase-shim.sql" >/dev/null
for f in "$ROOT"/supabase/migrations/*.sql; do "${PSQL[@]}" -f "$f" >/dev/null; done

status=0
for t in "$ROOT"/supabase/tests/*.sql; do
  out="$("${PSQL[@]}" -t -A -f "$t")"
  echo "$out"
  if grep -q "^not ok" <<<"$out" || ! grep -q "^1\.\." <<<"$out"; then status=1; fi
  grep -q "Looks like" <<<"$out" && status=1
done
[ "$status" = 0 ] && echo "Base : tous les tests passent." || echo "Base : des tests échouent."
exit "$status"
