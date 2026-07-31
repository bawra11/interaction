#!/usr/bin/env bash
# Pack IVAF source for Hostinger stage.ivaf.in deploy.
# Writes /tmp/ivaf-stage.zip including a temporary .env.production (not committed).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

ENV_SRC="${1:-.env.local}"
OUT="${2:-/tmp/ivaf-stage.zip}"
STAGE_URL="${STAGE_URL:-https://stage.ivaf.in}"

if [[ ! -f "$ENV_SRC" ]]; then
  echo "error: missing $ENV_SRC" >&2
  exit 1
fi

# Extract needed keys without printing values
get_env() {
  local key="$1"
  local line
  line="$(grep -E "^${key}=" "$ENV_SRC" | tail -n1 || true)"
  if [[ -z "$line" ]]; then
    echo "error: $key missing from $ENV_SRC" >&2
    exit 1
  fi
  printf '%s\n' "${line#*=}" | sed -e 's/^"//' -e 's/"$//' -e "s/^'//" -e "s/'$//"
}

URL="$(get_env NEXT_PUBLIC_SUPABASE_URL)"
ANON="$(get_env NEXT_PUBLIC_SUPABASE_ANON_KEY)"
SERVICE="$(get_env SUPABASE_SERVICE_ROLE_KEY)"

TMP_ENV="$(mktemp)"
trap 'rm -f "$TMP_ENV"' EXIT

cat >"$TMP_ENV" <<EOF
NEXT_PUBLIC_SUPABASE_URL=$URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=$ANON
SUPABASE_SERVICE_ROLE_KEY=$SERVICE
NEXT_PUBLIC_SITE_URL=$STAGE_URL
EOF

rm -f "$OUT"
zip -rq "$OUT" . \
  -x 'node_modules/*' \
  -x '.next/*' \
  -x 'graphify-out/*' \
  -x '.git/*' \
  -x '.env' \
  -x '.env.local' \
  -x '.env*.local' \
  -x 'scripts/fixtures/*' \
  -x 'certificates/*' \
  -x '.DS_Store' \
  -x '*.log'

# Add production env into archive root as both .env and .env.production
(
  cd "$(dirname "$TMP_ENV")"
  cp "$TMP_ENV" .env.production
  cp "$TMP_ENV" .env
  zip -qj "$OUT" .env.production .env
  rm -f .env.production .env
)

ls -lh "$OUT"
echo "packed $OUT for $STAGE_URL"
