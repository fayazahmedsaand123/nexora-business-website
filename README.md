# Nexora Business — Corporate Website & Management System

A premium, general-purpose corporate business website and back-office management
system built with **Laravel 12**, **React**, **Inertia.js**, **Tailwind CSS v4**
and **MySQL**.

> This is a general business platform (consulting / IT / services). It is **not**
> a restaurant, e-commerce, school, gym or hospital system.

## Tech Stack

| Layer     | Technology                                        |
| --------- | ------------------------------------------------- |
| Backend   | Laravel 12, PHP 8.2+, Eloquent, Form Requests     |
| Frontend  | React 19, Inertia.js, Tailwind CSS v4, Lucide     |
| Charts    | Recharts (dashboard)                              |
| Database  | MySQL / MariaDB                                   |
| Tooling   | Vite 6, Axios, npm                                |

## Design System

- **Primary Blue** `#1649C8`
- **Secondary Blue** `#2876D2`
- **Dark Navy** `#101D3A`
- **Light Blue** `#EAF3FF`
- **Accent** `#C7A45C`
- Full **dark / light** theming with `localStorage` persistence, system-theme
  fallback, and a no-flash bootstrap script.

## Requirements

- PHP >= 8.2 with `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `zip`, `gd`
- Composer 2.x
- Node.js 20+ and npm
- MySQL 8 / MariaDB 10.4+

## Installation

```bash
composer install
npm install

cp .env.example .env      # Windows: copy .env.example .env
php artisan key:generate
```

Configure your database in `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=business_website
DB_USERNAME=root
DB_PASSWORD=
```

Create the database, then migrate:

```sql
CREATE DATABASE business_website CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

```bash
php artisan migrate
```

## Development

```bash
composer dev
# or run separately:
php artisan serve
npm run dev
```

## Production build

```bash
npm run build
php artisan optimize
```

## Project structure

```
app/            Laravel application (controllers, models, middleware)
resources/
  css/app.css   Tailwind + design tokens
  js/
    app.jsx     Inertia entry point
    Components/ reusable React components
    Pages/      Inertia React pages
    lib/        helpers (theme, etc.)
routes/web.php  Web routes
```

## Status

- [x] Phase 1 — Scaffolding, stack setup, design tokens, dark/light theming
- [ ] Phase 2 — Database architecture & migrations
- [ ] Phase 3 — Authentication, roles & permissions
- [ ] Phase 4 — Public website & admin dashboard
- [ ] Phase 5 — Modules & AJAX CRUD
- [ ] Phase 6 — SEO, settings, testing & documentation

## Security

- Never commit `.env` or credentials (see `.gitignore`).
- Server-side validation, CSRF protection, hashed passwords, role-based access.
