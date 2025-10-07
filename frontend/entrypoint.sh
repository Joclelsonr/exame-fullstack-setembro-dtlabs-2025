#!/bin/sh
# entrypoint.sh

set -e

echo "Entrypoint started as user: $(whoami)"

echo "Fixing folder permissions for .next..."
chown -R appuser:appgroup /app/.next
echo "Permissions fixed. Running the main command as user 'appuser'..."

exec su-exec appuser "$@"