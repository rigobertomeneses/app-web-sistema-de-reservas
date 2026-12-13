# Development

1. Start the API from [saas-multitenant-starter](https://github.com/rigobertomeneses/saas-multitenant-starter)
   (`php artisan serve`, seeded businesses `northwind` and `lumen`).
2. `npm install`, then `npx expo start --android` (emulator) or scan the QR code with Expo Go.
3. Sign in with business `lumen`, `customer@example.com` / `password`, or create an account.

The Android emulator reaches the host at `10.0.2.2`. For a phone on the same network, run the API with
`php artisan serve --host=0.0.0.0` and start the app with `EXPO_PUBLIC_API_URL=http://<your-ip>:8000/api/v1`.

`npm run check` runs ESLint, TypeScript and Jest. There is no hosted CI: it runs locally before every push.
