#!/bin/sh
set -e

cd /var/www/html

mkdir -p \
    /data \
    storage/app/public \
    storage/framework/cache/data \
    storage/framework/sessions \
    storage/framework/testing \
    storage/framework/views \
    storage/logs \
    bootstrap/cache

if [ ! -f .env ]; then
    cp .env.example .env
fi

php <<'PHP'
<?php

$path = '.env';
$keys = [
    'APP_ENV',
    'APP_DEBUG',
    'APP_URL',
    'LOG_CHANNEL',
    'DB_CONNECTION',
    'DB_DATABASE',
    'SESSION_DRIVER',
    'CACHE_STORE',
    'QUEUE_CONNECTION',
    'APP_KEY',
];

$lines = file_exists($path) ? file($path, FILE_IGNORE_NEW_LINES) : [];
$positions = [];

foreach ($lines as $index => $line) {
    if (preg_match('/^([A-Z0-9_]+)=/', $line, $matches)) {
        $positions[$matches[1]] = $index;
    }
}

$format = static function (string $value): string {
    if ($value === '') {
        return '';
    }

    if (preg_match('/\s|#|"|\'/', $value)) {
        return '"'.str_replace(['\\', '"'], ['\\\\', '\\"'], $value).'"';
    }

    return $value;
};

foreach ($keys as $key) {
    $value = getenv($key);

    if ($value === false || $value === '') {
        continue;
    }

    $line = $key.'='.$format($value);

    if (array_key_exists($key, $positions)) {
        $lines[$positions[$key]] = $line;
    } else {
        $lines[] = $line;
    }
}

file_put_contents($path, implode(PHP_EOL, $lines).PHP_EOL);
PHP

if [ -z "${APP_KEY:-}" ] && ! grep -q '^APP_KEY=base64:' .env 2>/dev/null; then
    php artisan key:generate --force
fi

if [ "${DB_CONNECTION:-sqlite}" = "sqlite" ]; then
    DB_PATH="${DB_DATABASE:-/data/database.sqlite}"
    mkdir -p "$(dirname "$DB_PATH")"
    touch "$DB_PATH"
fi

chown -R www-data:www-data /data storage bootstrap/cache 2>/dev/null || true

php artisan storage:link >/dev/null 2>&1 || true
php artisan migrate --force

exec "$@"
