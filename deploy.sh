#!/usr/bin/env bash
# Build and (re)start the whole stack, then refresh the prerendered pages.
set -euo pipefail
cd "$(dirname "$0")"

[ -f .env ] || { echo "Missing .env (copy .env.example and fill it in)"; exit 1; }
set -a; . ./.env; set +a

docker compose build app
docker compose up -d --remove-orphans

echo "Waiting for the app to start…"
for _ in $(seq 1 30); do
  if docker compose exec -T app wget -qO- --post-data='' \
      --header="Authorization: Bearer ${REVALIDATE_SECRET}" \
      http://127.0.0.1:3000/api/revalidate >/dev/null 2>&1; then
    echo "Deployed and pages refreshed: ${NEXT_PUBLIC_SITE_URL}"
    exit 0
  fi
  sleep 2
done
echo "The app did not answer in time. Check: docker compose logs app" >&2
exit 1
