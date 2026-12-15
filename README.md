# Nexora Business — Corporate Website & Management System

A premium, general-purpose corporate business website and back-office management
system built with **Laravel 12**, **React 19**, **Inertia.js**, **Tailwind CSS v4**
and **MySQL**.

> This is a general business platform (consulting / IT / professional services).
> It is **not** a restaurant, e-commerce, school, gym or hospital system.

![Stack](https://img.shields.io/badge/Laravel-12-red) ![React](https://img.shields.io/badge/React-19-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-v4-38bdf8) ![MySQL](https://img.shields.io/badge/MySQL-8-orange)

## Features

### Public Website

- **Home** — hero, animated statistics, services, featured projects, team, testimonials, latest blog posts, CTA
- **About / Services / Projects / Team / Testimonials / Blog** — database-driven listings with detail pages
- **Projects & Blog** — category/status filters, search, pagination, related content
- **Contact** — AJAX contact form with inline validation and toast feedback
- **Request a Quote** — AJAX multipart form with optional file attachment
- **Newsletter** — AJAX subscription bar in the footer with duplicate handling and reactivation
- **Legal pages** — editable Privacy Policy and Terms & Conditions via the Pages module
- **SEO ready** — meta description, keywords, robots, Open Graph tags, favicon, dynamic primary color, per-page titles
- **Dark / light theme** — persisted in `localStorage` with system preference fallback and anti-flash bootstrap
- **Accessibility** — skip-to-content link, semantic landmarks, ARIA labels on icon buttons

### Admin Panel (`/admin`)

| Module                  | Capabilities                                                                 |
| ----------------------- | ---------------------------------------------------------------------------- |
| Dashboard               | KPI cards, activity feed, Recharts area / pie / bar charts, recent items     |
| Pages                   | CRUD, slug management, publish/draft, SEO fields                             |
| Services                | CRUD, features list, icon, image upload, ordering                           |
| Projects & Categories   | CRUD, gallery images, category relation, client/location/year metadata      |
| Team                    | CRUD, photo upload, social links, ordering                                  |
| Testimonials            | CRUD, star rating, approve/unpublish toggle                                 |
| Blog & Blog Categories  | CRUD, categories, publish/draft, featured image, view counter               |
| Media Library           | Multi-file upload, type detection/filter, search, delete with file cleanup   |
| Contact Enquiries       | Inbox with search/status filters, detail view, status workflow, delete       |
| Quote Requests          | Inbox, detail view, status workflow, secure attachment download             |
| Newsletter Subscribers  | Search/status filters, activate/unsubscribe toggle, CSV export               |
| Customers / Clients     | CRUD with logo upload, search and status filter                              |
| SEO Management          | Meta tags, robots directive, Open Graph image upload, live previews          |
| Website Settings        | Business info, branding, contact details, homepage content, theme, socials  |
| Role-based access       | Spatie permissions per module/action; Super Admin, Admin, Editor, Manager   |

## Tech Stack

| Layer     | Technology                                     |
| --------- | ---------------------------------------------- |
| Backend   | Laravel 12, PHP 8.2+, Eloquent, Form Requests  |
| Frontend  | React 19, Inertia.js 3, Tailwind CSS v4, Lucide |
| Charts    | Recharts (dashboard)                           |
| Auth/ACL  | Laravel sessions + Spatie Laravel Permission   |
| AJAX      | Axios with CSRF handling                       |
| Database  | MySQL / MariaDB                                |
| Tooling   | Vite 6, npm                                    |

## Design System

- **Primary Blue** `#1649C8`
- **Secondary Blue** `#2876D2`
- **Dark Navy** `#101D3A`
- **Light Blue** `#EAF3FF`
- **Accent** `#C7A45C`
- Full **dark / light** theming with `localStorage` persistence, system-theme
  fallback, and a no-flash bootstrap script.
- Primary color and default theme are editable from **Admin → Website Settings → Theme**.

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

Create the database, then migrate and seed:

```sql
CREATE DATABASE business_website CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

```bash
php artisan migrate --seed
```

## Development

```bash
composer dev
# or run separately:
php artisan serve
npm run dev
```

Open `http://localhost:8000`.

### Seeded admin accounts

| Role       | Email                    | Password       |
| ---------- | ------------------------ | -------------- |
| Super Admin| `superadmin@nexora.test` | `Password123!` |
| Admin      | `admin@nexora.test`      | `Password123!` |
| Editor     | `editor@nexora.test`     | `Password123!` |
| Manager    | `manager@nexora.test`    | `Password123!` |

> Change these credentials before deploying to production.

## Production build

```bash
npm run build
php artisan optimize
```

Set in production `.env`:

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-domain.com
SESSION_SECURE_COOKIE=true
```

Recommended: serve over HTTPS, run `php artisan migrate --force --seed`, and restart queue workers if used.

## Testing

Tests use a dedicated MySQL database configured in `phpunit.xml`:

```env
DB_CONNECTION=mysql
DB_DATABASE=business_website_test
```

Create `business_website_test`, then run:

```bash
php artisan test
```

Coverage includes authentication, role permissions, dashboard analytics, CRUD modules,
public pages, AJAX form endpoints, media/uploads, SEO and website settings, security
headers, login lockout, public endpoint throttling and XSS escaping.

## Project Structure

```
app/
  Http/Controllers/Admin/    Admin module controllers
  Http/Middleware/           Inertia shared props, active-user check, security headers
  Models/                    Eloquent models
  Policies/                  Service & Project authorization policies
  Http/Requests/             Form requests
database/
  migrations/                Schema for all modules
  seeders/                   Roles/permissions, settings, demo content
resources/
  css/app.css                Tailwind v4 + design tokens
  js/
    Components/              Reusable UI + public components
    Layouts/                 PublicLayout, AdminLayout
    Pages/                   Inertia pages (public + Admin modules)
    lib/                     AJAX helper, theme helper
    Providers/               Theme + Toast providers
  views/app.blade.php        Root template with SEO/OG meta + theme bootstrap
routes/web.php               Public + admin routes
public/assets/uploads/       User-uploaded files (script execution blocked via .htaccess)
tests/Feature/               Feature test suite
```

## Security

- CSRF protection on all state-changing requests (including AJAX via `X-CSRF-TOKEN`)
- Login throttling (5 failed attempts per email + IP) and `throttle:5,1` on public form endpoints
- Role/permission checks on every admin controller action
- Deactivated users are blocked at login and logged out of active sessions
- Server-side validation and MIME/extension checks on every upload
- Script execution disabled in `public/assets/uploads` via `.htaccess`
- Security headers: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`,
  `Permissions-Policy`, HSTS on HTTPS
- Sensitive fields (passwords, remember tokens) are never shared in Inertia props
- Never commit `.env` or credentials (see `.gitignore`)

See [SECURITY.md](SECURITY.md) for reporting vulnerabilities.

## Documentation

- [CONTRIBUTING.md](CONTRIBUTING.md) — local workflow, conventions and PR checklist
- [SECURITY.md](SECURITY.md) — security policy and hardening notes
- [LICENSE](LICENSE) — MIT license

## License

Released under the [MIT License](LICENSE).
