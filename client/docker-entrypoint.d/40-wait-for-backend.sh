#!/bin/sh
set -e
HOST="${BACKEND_HOST:-backend}"
PORT="${BACKEND_PORT:-4000}"
echo "[nginx] Waiting for API at ${HOST}:${PORT}/health ..."
TRIES=0
until wget -qO- "http://${HOST}:${PORT}/health" >/dev/null 2>&1; do
  TRIES=$((TRIES + 1))
  if [ "$TRIES" -gt 90 ]; then
    echo "[nginx] ERROR: backend not reachable — login will return 502"
    exit 1
  fi
  sleep 2
done
echo "[nginx] Backend is up."