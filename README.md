# saas-multitenant-mobile

**Español** · [English](#english)

App para los **clientes** de un SaaS multi-tenant de reservas, hecha con Expo, Expo Router y TypeScript. El cliente
entra a un negocio, ve sus servicios, reserva un horario con una persona del equipo y gestiona sus reservas. Habla con
la misma API que el panel de administración de
[saas-multitenant-starter](https://github.com/rigobertomeneses/saas-multitenant-starter) y respeta su contrato.

Es un proyecto de portafolio: alcance chico a propósito, con foco en cómo está armado.

## Qué muestra

- **Un solo cliente HTTP** (`src/api/client.ts`) con el contrato de la API: token, cabecera `X-Tenant` y una sola
  forma de error (`ApiError` con un `code` estable que la UI traduce a mensajes claros).
- **Sesión segura:** el token vive en `expo-secure-store` (Keystore / Keychain), nunca en AsyncStorage. Un 401 o un
  token de otro negocio cierran la sesión; al salir se revoca el token y se limpia la caché
  ([ADR 0001](docs/decisions/0001-token-in-secure-store.md)).
- **Navegación protegida** con `Stack.Protected`: un solo lugar decide qué pantallas ve un usuario sin sesión
  ([ADR 0002](docs/decisions/0002-protected-stacks.md)).
- **La API decide la disponibilidad:** la app no adivina horarios libres; si el turno se ocupó, el 409
  `slot_unavailable` se muestra como mensaje y el formulario se conserva
  ([ADR 0003](docs/decisions/0003-api-decides-availability.md)).
- **Roles del lado del servidor:** un cliente solo recibe sus reservas porque la API filtra por rol, no porque la app
  esconda datos.
- **UX cuidada:** estados de carga, vacío y error en cada pantalla, área segura, roles de accesibilidad y botones de al
  menos 40 pt. Reintentar solo se ofrece cuando sirve (red o 5xx, no un 4xx).

## Arquitectura

```
src/app/         pantallas (Expo Router: un archivo = una ruta)
src/api/         client.ts (único código HTTP), queries.ts (TanStack Query), types.ts
src/auth/        sesión en expo-secure-store + useSession
src/components/  kit de UI chico (Button, Field, Chip, estados) y StatusBadge
src/lib/         format.ts (fechas, montos, horarios), errors.ts (code → mensaje)
```

Detalle en [docs/architecture.md](docs/architecture.md).

## Cómo correrlo

Requiere Node 22+ y la API de [saas-multitenant-starter](https://github.com/rigobertomeneses/saas-multitenant-starter)
corriendo en local.

```bash
npm install
npx expo start            # emulador de Android o Expo Go
```

Entrar con el negocio `lumen` o `northwind`, `customer@example.com` / `password`, o crear una cuenta. Para un teléfono
en la misma red: `EXPO_PUBLIC_API_URL=http://<ip>:8000/api/v1 npx expo start`. Pasos en
[docs/development.md](docs/development.md).

## Calidad

`npm run check` corre ESLint (config de Expo), TypeScript estricto y Jest. No hay CI alojado: se corre en local antes
de cada push.

## Documentación

[Arquitectura](docs/architecture.md) · [Desarrollo](docs/development.md) · [Decisiones](docs/decisions/) ·
[CLAUDE.md](CLAUDE.md) y [`.claude/`](.claude/): reglas, agentes revisores y hook de guardia con los que se trabaja el
repo usando [claude-code-workflow](https://github.com/rigobertomeneses/claude-code-workflow).

## Qué haría distinto en producción

- **Endpoint de disponibilidad** para mostrar en gris los horarios ocupados antes de reservar.
- **Zona horaria del negocio** en lugar de la del dispositivo, e **i18n**.
- **Notificaciones push** de confirmación y recordatorio, y **deep links** a cada reserva.
- **Builds con EAS** y pruebas end-to-end (Maestro) en un dispositivo real.

---

## English

Customer app of a multi-tenant bookings SaaS, built with Expo, Expo Router and TypeScript. A customer signs in to a
business, sees its services, books a time with a staff member and manages their bookings. It talks to the same API as
the admin panel in [saas-multitenant-starter](https://github.com/rigobertomeneses/saas-multitenant-starter) and follows
its contract.

A portfolio project: the scope is small on purpose and the focus is on how it is built.

### What it shows

- **One HTTP client** (`src/api/client.ts`) with the API's contract: token, `X-Tenant` header and one error shape
  (`ApiError` with a stable `code` the UI turns into clear messages).
- **Secure session:** the token lives in `expo-secure-store` (Keystore / Keychain), never in AsyncStorage. A 401 or a
  token from another business ends the session; signing out revokes the token and clears the cache
  ([ADR 0001](docs/decisions/0001-token-in-secure-store.md)).
- **Protected navigation** with `Stack.Protected`: one place decides what a signed-out user can reach
  ([ADR 0002](docs/decisions/0002-protected-stacks.md)).
- **The API decides availability:** the app does not guess free slots; a taken slot comes back as 409
  `slot_unavailable`, shown as a message with the form kept ([ADR 0003](docs/decisions/0003-api-decides-availability.md)).
- **Server-side roles:** a customer only receives their own bookings because the API scopes by role.
- **Careful UX:** loading, empty and error states on every screen, safe areas, accessibility roles and touch targets of
  at least 40 pt. Retry is offered only when it can help (network or 5xx, not a 4xx).

### Run it

Node 22+ and the API from [saas-multitenant-starter](https://github.com/rigobertomeneses/saas-multitenant-starter)
running locally. `npm install`, then `npx expo start`. Sign in with business `lumen` or `northwind`,
`customer@example.com` / `password`, or create an account. See [docs/development.md](docs/development.md).

### Quality

`npm run check` runs ESLint (Expo config), strict TypeScript and Jest. There is no hosted CI: it runs locally before
every push.

### What I would do differently in production

- An **availability endpoint** to grey out busy slots before booking.
- The **business timezone** instead of the device's, and **i18n**.
- **Push notifications** and **deep links** to each booking.
- **EAS builds** and end-to-end tests (Maestro) on a real device.

## License

[MIT](LICENSE)
