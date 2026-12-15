# Security Policy

## Supported Versions

The `main` branch receives security updates.

## Reporting a Vulnerability

Please **do not** open a public issue for security vulnerabilities.
Instead, contact the maintainers privately with:

- A description of the vulnerability and affected routes/files
- Steps to reproduce
- Potential impact

You can expect an acknowledgement within a few business days.

## Security Measures

- Session authentication with CSRF protection on all mutating requests
- Login throttling (5 attempts per email + IP) and rate limiting (`throttle:5,1`) on
  contact, newsletter and quote endpoints
- Per-module permission checks for every admin action
- Deactivated accounts are denied login and logged out of active sessions
- Server-side validation plus MIME/size checks on uploads
- `.htaccess` in `public/assets/uploads` disables script execution
- Security headers applied globally (`X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy`, `Permissions-Policy`, HSTS on HTTPS)
- Passwords hashed with bcrypt; sensitive fields never exposed in Inertia props
- Quote attachments are stored on the private disk and streamed only to authorized users

## Deployment Hardening Checklist

- Set `APP_ENV=production`, `APP_DEBUG=false`, and a strong `APP_KEY`
- Enable `SESSION_SECURE_COOKIE=true` and serve strictly over HTTPS
- Change the seeded demo account passwords or remove demo accounts
- Restrict database credentials to the application user only
- Ensure `public/assets/uploads` is writable by the web server only
- Configure regular backups for the database and uploads directory
- Keep Composer and npm dependencies updated (`composer audit`, `npm audit`)
