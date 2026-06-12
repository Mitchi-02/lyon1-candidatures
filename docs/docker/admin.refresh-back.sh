#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

# Destroy the stack, leaving no trace
docker compose -f compose.back.yml down -t0 --rmi local -v

# Rebuild the stack
docker compose -f compose.back.yml up --build -d

# Wait for the stack to be up
while ! docker exec docker-projet4c-back-1 ps -a | grep tail; do
  sleep 1
done

# Seed the db
./admin.sh seed docker-projet4c-back-1
