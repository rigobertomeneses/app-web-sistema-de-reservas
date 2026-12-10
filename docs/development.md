# Development

Requirements: PHP 8.3+ with `pdo_sqlite`, Composer 2, Node 22+. No Docker needed.

## API

```bash
cd api
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite      # Windows: type nul > database\database.sqlite
php artisan migrate --seed
php artisan serve                    # http://127.0.0.1:8000
```

Seeded businesses: `northwind` (Northwind Barbers) and `lumen` (Lumen Spa). Each has `owner@example.com`,
`staff@example.com` and `customer@example.com`, password `password`. The same emails exist in both businesses on
purpose: users are unique per tenant, not globally.

```bash
curl -s http://127.0.0.1:8000/api/v1/auth/login -H "X-Tenant: northwind" -H "Accept: application/json" \
  -d email=owner@example.com -d password=password
```

## Panel

```bash
cd web
npm install
cp .env.example .env.local           # VITE_API_URL, defaults to http://127.0.0.1:8000/api/v1
npm run dev                          # http://localhost:5173
```

Sign in with a business identifier (`northwind` or `lumen`) and one of the seeded users.

## Checks

| | `api/` | `web/` |
|---|---|---|
| While working (touched files) | `vendor/bin/pint --test <files>` | `npx oxlint <files>`, `npx tsc -b` |
| Before a push (everything) | `composer check` (Pint, PHPStan level 6, tests) | `npm run check` (oxlint, tsc, Vitest, build) |

There is no hosted CI ([ADR 0004](decisions/0004-local-checks-instead-of-hosted-ci.md)): both checks are run locally
and must be green before pushing.

## Known traps

- **PHPStan reports an older version than the one installed**, and Larastan fails with "attributeServicesDirectories":
  the CLI opcache served a cached `phpstan.phar` from another project. `composer analyse` disables the CLI opcache.
- **Changes to `bootstrap/app.php` seem ignored for a couple of seconds** under `php artisan serve` with opcache
  (`revalidate_freq=2`). Wait or restart the server before concluding a fix did not work.
