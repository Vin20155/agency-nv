#!/usr/bin/env bash
set -euo pipefail

echo "==> Installing production PHP dependencies..."
composer install --no-dev --optimize-autoloader

if [ ! -f .env ]; then
  echo "ERROR: .env file not found."
  echo "Copy .env.production.example to .env and fill in your Alwaysdata DB credentials first:"
  echo "  cp .env.production.example .env"
  echo "  nano .env"
  exit 1
fi

if ! grep -q '^APP_KEY=base64:' .env; then
  echo "==> Generating Laravel APP_KEY..."
  php artisan key:generate --force
fi

echo "==> Running migrations and seeders..."
php artisan migrate --force
php artisan db:seed --force

echo "==> Linking public storage..."
php artisan storage:link || true

echo "==> Caching config and routes..."
php artisan config:cache
php artisan route:cache
php artisan view:cache

echo "==> Setting storage permissions..."
chmod -R 775 storage bootstrap/cache

echo "==> Done! Test your API at: /api/services"
