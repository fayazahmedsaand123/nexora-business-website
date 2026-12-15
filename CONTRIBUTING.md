# Contributing

Thanks for your interest in improving Nexora Business.

## Getting Started

1. Fork the repository and create a feature branch:
   `git checkout -b feature/short-description`
2. Follow the installation steps in [README.md](README.md).
3. Keep commits focused and use clear messages (e.g. `Add team member ordering`).

## Code Conventions

- **PHP**: follow Laravel conventions and existing controller patterns. Admin
  controllers authorize with `abort_unless($request->user()->can('<module>.<action>'), 403)`.
- **JavaScript/React**: functional components with hooks; pages live in
  `resources/js/Pages`, shared UI in `resources/js/Components`.
- **Styling**: use Tailwind design tokens (`bg-surface`, `text-muted`, `border-line`,
  `text-content`, `btn-primary`, `card`, etc.) rather than hard-coded colors.
- **Uploads**: store via the `HandlesUploads` trait and validate MIME types/size.
- **AJAX**: use `resources/js/lib/ajax.js` (handles CSRF and validation errors).
- Do not add comments unless they clarify non-obvious logic.

## Testing

- Add or update feature tests in `tests/Feature` for every behavioral change.
- Run the full suite before opening a PR:

```bash
php artisan test
npm run build
```

## Pull Request Checklist

- [ ] Feature/fix is covered by tests
- [ ] `php artisan test` passes
- [ ] `npm run build` succeeds
- [ ] No `.env`, credentials, or uploaded test files are committed
- [ ] Documentation (README) updated when behavior changes
