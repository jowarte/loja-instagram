#!/bin/sh

echo "Applying database migrations..."
npx prisma db push --accept-data-loss || true

echo "Running production database auto-seed..."
node scripts/auto-seed.js || true

echo "Starting Next.js server on port ${PORT:-3001}..."
exec node server.js

