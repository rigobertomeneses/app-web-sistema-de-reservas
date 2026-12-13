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

## App

```bash
cd mobile
npm install
npx expo start --android             # emulator; or scan the QR code with Expo Go
```

Sign in with business `lumen`, `customer@example.com` / `password`, or create an account. The Android emulator
reaches the host at `10.0.2.2`, which is the app's default API URL. For a phone on the same network, run the API with
`php artisan serve --host=0.0.0.0` and start the app with `EXPO_PUBLIC_API_URL=http://<your-ip>:8000/api/v1`.

Expo Go shows its own splash and icon. `npx expo run:android` makes a local development build (it generates the
git-ignored `android/`) with the app's native splash, icon and name, and is also what push notifications need. The
first build downloads Gradle and takes several minutes; no EAS builds or store releases come from this repository.

Brand assets: `python docs/design/app/brand.py` (after `npm install` in `mobile/`) regenerates `mobile/assets/*.png`
and the brand board. Splash and icon are native resources: rebuild the development build after changing them.

## Checks

| | `api/` | `web/` | `mobile/` |
|---|---|---|---|
| While working (touched files) | `vendor/bin/pint --test <files>` | `npx oxlint <files>`, `npx tsc -b` | `npx eslint <files>`, `npx tsc --noEmit` |
| Before a push (everything) | `composer check` (Pint, PHPStan level 6, tests) | `npm run check` (oxlint, tsc, Vitest, build) | `npm run check` (ESLint, tsc, Jest) |

There is no hosted CI ([ADR 0004](decisions/0004-local-checks-instead-of-hosted-ci.md)): the three checks run locally
and must be green before pushing.

## Production

The same code runs with `APP_ENV=production`, `APP_DEBUG=false`, MySQL ([ADR 0003](decisions/0003-sqlite-locally-mysql-in-production.md)),
`CORS_ALLOWED_ORIGINS` set to the panel's domain, a queue worker (`php artisan queue:work`, notifications are queued)
and the scheduler (`php artisan schedule:run` every minute: hourly reminders, daily pruning of expired tokens). The
panel is a static build (`npm run build` in `web/`); the app is built with `npx expo run:android` or EAS outside this
repository.

## Known traps

- **PHPStan reports an older version than the one installed**, and Larastan fails with "attributeServicesDirectories":
  with the CLI opcache on, PHP can serve a cached `phpstan.phar` of another installation. `composer analyse` disables the CLI opcache.
- **Changes to `bootstrap/app.php` seem ignored for a couple of seconds** under `php artisan serve` with opcache
  (`revalidate_freq=2`). Wait or restart the server before concluding a fix did not work.
