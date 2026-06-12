#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

# Create the watch target if not yet present
touch frontend.refresh

# Watch for changes and refresh
echo frontend.refresh | entr -npr ./admin.refresh-front.sh
