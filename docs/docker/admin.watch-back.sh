#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

# Create the watch target if not yet present
touch backend.refresh

# Watch for changes and refresh
echo backend.refresh | entr -npr ./admin.refresh-back.sh
