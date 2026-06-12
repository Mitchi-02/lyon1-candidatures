#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

# Destroy the stack, leaving no trace
docker compose -f compose.front.yml down -t0 --rmi local -v

# Rebuild the stack
docker compose -f compose.front.yml up --build -d
