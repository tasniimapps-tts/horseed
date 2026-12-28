#!/bin/sh
set -e

# Coolify / compose may use different secret keys — normalize to JWT_SECRET
if [ -n "$JWT_SECRET_FILE" ] && [ -f "$JWT_SECRET_FILE" ]; then
  JWT_SECRET=$(cat "$JWT_SECRET_FILE")
  export JWT_SECRET
fi

if [ -z "$JWT_SECRET" ] || [ "$JWT_SECRET" = "" ]; then
  echo ""
  echo "============================================================"
  echo "  HORSEED: JWT_SECRET is missing"
  echo "  Coolify → your app → Environment Variables → add:"
  echo "    JWT_SECRET = (openssl rand -hex 32)"
  echo "  Enable it for RUNTIME (and buildtime if offered)."
  echo "  Then Save and Redeploy."
  echo "============================================================"
  echo ""
  exit 1
fi

if [ -z "$DATABASE_URL" ]; then
  echo "ERROR: DATABASE_URL is not set (compose should set this from DB_PASSWORD)."
  exit 1
fi

echo "[horseed] Running database migrations..."
npx prisma migrate deploy

if [ "$SEED_ON_START" = "true" ]; then
  echo "[horseed] SEED_ON_START=true — running seed..."
  npx prisma db seed
fi

echo "[horseed] Starting API..."
exec node dist/index.js