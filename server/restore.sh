#!/usr/bin/env sh
# BAYAAN PMS — drop/recreate PostgreSQL and apply Prisma migrations
#
# Usage (from repo root or backend/):
#   sh backend/restore.sh
#
# Docker (production compose):
#   docker compose exec backend npx prisma migrate deploy
#
# Docker (dev compose):
#   docker compose -f docker-compose.dev.yml exec backend npx prisma migrate deploy
#
# Env:
#   DATABASE_URL   (preferred, from backend/.env)
#   or DB_HOST DB_PORT DB_USER DB_NAME DB_PASSWORD
#   CONFIRM=yes    skip interactive prompt
#   SEED=yes       run prisma/seed.js after migrate

set -e

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)

if [ -f "$SCRIPT_DIR/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  . "$SCRIPT_DIR/.env"
  set +a
fi

DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_USER="${DB_USER:-postgres}"
DB_NAME="${DB_NAME:-apartment}"
DB_PASSWORD="${DB_PASSWORD:-}"
CONFIRM="${CONFIRM:-}"
SEED="${SEED:-}"

info() { echo "[INFO] $1"; }
warn() { echo "[WARN] $1"; }
die()  { echo "[ERROR] $1" >&2; exit 1; }

command -v psql >/dev/null 2>&1 || die "psql not found. Install PostgreSQL client tools, or run migrations via Docker (see header)."
command -v npx >/dev/null 2>&1 || die "npx not found. Install Node.js in backend/ first."

if [ -n "$DATABASE_URL" ]; then
  # postgresql://user:pass@host:port/dbname?schema=public
  WITHOUT_PROTO=${DATABASE_URL#*://}
  USERINFO=${WITHOUT_PROTO%%@*}
  HOSTPART=${WITHOUT_PROTO#*@}
  DB_USER=${USERINFO%%:*}
  DB_PASSWORD=${USERINFO#*:}
  HOSTPORT=${HOSTPART%%/*}
  DB_HOST=${HOSTPORT%%:*}
  PORTBIT=${HOSTPORT#*:}
  if [ "$PORTBIT" != "$HOSTPORT" ]; then
    DB_PORT=$PORTBIT
  fi
  DBPATH=${HOSTPART#*/}
  DB_NAME=${DBPATH%%\?*}
fi

[ -n "$DB_PASSWORD" ] || die "Database password is empty. Set DATABASE_URL in backend/.env or DB_PASSWORD."

export PGPASSWORD="$DB_PASSWORD"
PSQL="psql -h $DB_HOST -p $DB_PORT -U $DB_USER"

info "Target: $DB_USER@$DB_HOST:$DB_PORT/$DB_NAME"

if [ "$CONFIRM" != "yes" ]; then
  printf "This will DROP and recreate database '%s'. Continue? (yes/no): " "$DB_NAME"
  read -r ANSWER
  [ "$ANSWER" = "yes" ] || { warn "Aborted."; exit 0; }
fi

info "Terminating open connections..."
$PSQL -d postgres -v ON_ERROR_STOP=1 -c \
  "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '$DB_NAME' AND pid <> pg_backend_pid();" \
  >/dev/null 2>&1 || true

info "Dropping database (if exists)..."
$PSQL -d postgres -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS \"$DB_NAME\";"

info "Creating database..."
$PSQL -d postgres -v ON_ERROR_STOP=1 -c "CREATE DATABASE \"$DB_NAME\" OWNER \"$DB_USER\";"

info "Applying Prisma migrations..."
cd "$SCRIPT_DIR"
DATABASE_URL="postgresql://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME?schema=public"
export DATABASE_URL
npx prisma migrate deploy

if [ "$SEED" = "yes" ]; then
  info "Seeding..."
  node prisma/seed.js
fi

info "Tables:"
$PSQL -d "$DB_NAME" -c "\dt"

info "Restore complete."
info "Optional seed:  SEED=yes sh backend/restore.sh"
