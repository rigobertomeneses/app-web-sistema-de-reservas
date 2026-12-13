# Development

1. Start the API from [saas-multitenant-starter](https://github.com/rigobertomeneses/saas-multitenant-starter)
   (`php artisan serve`, seeded businesses `northwind` and `lumen`).
2. `npm install`, then `npx expo start --android` (emulator) or scan the QR code with Expo Go.
3. Sign in with business `lumen`, `customer@example.com` / `password`, or create an account.

The Android emulator reaches the host at `10.0.2.2`. For a phone on the same network, run the API with
`php artisan serve --host=0.0.0.0` and start the app with `EXPO_PUBLIC_API_URL=http://<your-ip>:8000/api/v1`.

### Development build

Expo Go shows its own splash and icon. To see the app's native splash, icon and name, build it locally:

```bash
npx expo run:android      # prebuilds android/ (git-ignored), compiles with Gradle, installs and starts Metro
```

The first build downloads Gradle and its dependencies and takes several minutes; later ones are incremental. No EAS
builds or store releases from this repository.

### Brand assets

`python docs/design/brand.py` regenerates `assets/*.png` and the brand board in `docs/design/`. After changing the
splash or the icon, rebuild the development build: they are native resources.

`npm run check` runs ESLint, TypeScript and Jest. There is no hosted CI: it runs locally before every push.
