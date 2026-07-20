# Product Review App

A Laravel and React application for browsing, searching, and posting product reviews.

## Features

- Register and log in with a username and password
- Browse product reviews
- Search reviews by title or body
- Add reviews with a rating and optional image upload

## Run With Docker

Requirements:

- Docker
- Docker Compose

Start the app:

```bash
docker compose up --build
```

Open:

```text
http://localhost:8000
```

The Docker setup uses SQLite and stores persistent data in Docker volumes. On first startup it creates the app key, creates the SQLite database file, links public storage, and runs migrations.

Stop the app:

```bash
docker compose down
```

Reset all Docker data:

```bash
docker compose down -v
```

## Local Development

Install PHP and JavaScript dependencies:

```bash
composer install
npm install
```

Create the local environment file and app key:

```bash
copy .env.example .env
php artisan key:generate
```

Create the SQLite database and run migrations:

```bash
type nul > database\database.sqlite
php artisan migrate
```

Run the frontend and backend development servers:

```bash
composer run dev
```

## Tests

```bash
composer test
```
