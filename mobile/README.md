# saas-multitenant-mobile · Turnia

**Español** · [English](#english)

App para los **clientes** de un SaaS multi-tenant de reservas, hecha con Expo, Expo Router y TypeScript. El cliente
entra a un negocio, ve sus servicios, reserva un horario con una persona del equipo y gestiona sus reservas. Habla con
la misma API que el panel de
[saas-multitenant-starter](https://github.com/rigobertomeneses/saas-multitenant-starter) y respeta su contrato.

Es un proyecto de portafolio: alcance chico a propósito, con foco en cómo está armado y en cómo se ve.

| Splash | Ingreso | Inicio | Reservar | Reserva |
|---|---|---|---|---|
| ![Splash](docs/screenshots/1-splash.png) | ![Ingreso](docs/screenshots/2-ingreso.png) | ![Inicio](docs/screenshots/3-inicio.png) | ![Elegir servicio](docs/screenshots/4-elegir-servicio.png) | ![Reserva](docs/screenshots/5-reservar.png) |

| Calendario | Confirmación | Mis reservas | Detalle | Cancelación |
|---|---|---|---|---|
| ![Calendario](docs/screenshots/6-calendario.png) | ![Confirmación](docs/screenshots/7-confirmacion.png) | ![Mis reservas](docs/screenshots/8-mis-reservas.png) | ![Detalle](docs/screenshots/9-detalle.png) | ![Cancelación](docs/screenshots/10-cancelar.png) |

| Avisos | Notificaciones | Perfil | Inicio oscuro | Avisos oscuro |
|---|---|---|---|---|
| ![Avisos](docs/screenshots/11-avisos.png) | ![Notificaciones](docs/screenshots/12-ajustes.png) | ![Perfil](docs/screenshots/13-perfil.png) | ![Inicio oscuro](docs/screenshots/14-inicio-oscuro.png) | ![Avisos oscuro](docs/screenshots/15-avisos-oscuro.png) |

| Ajustes oscuro | Home (EN) | Notices (EN) | Settings (EN) |
|---|---|---|---|
| ![Ajustes oscuro](docs/screenshots/16-ajustes-oscuro.png) | ![Home](docs/screenshots/17-inicio-en.png) | ![Notices](docs/screenshots/18-avisos-en.png) | ![Settings](docs/screenshots/19-ajustes-en.png) |

Capturas del emulador de Android contra la API local. Bocetos, logo, ícono, paleta y
referencias en [docs/design](docs/design/).

## Qué muestra

- **Cinco tabs con el botón central destacado:** Inicio · Reservas · **Reservar** · Avisos · Perfil. «Reservar» es un
  círculo elevado que abre la lista de servicios en una hoja inferior; Avisos muestra cuántos quedan sin leer.
- **Modo claro y oscuro:** dos paletas con las mismas claves en `src/theme.ts`; los estilos se arman con
  `makeStyles()` y `useColors()`. Sistema, Claro u Oscuro se elige en la app y se recuerda
  ([ADR 0008](docs/decisions/0008-notices-push-and-themes.md)).
- **Avisos internos:** confirmaciones, recordatorios, cambios y cancelaciones agrupados por día (hoy, ayer, fecha), con
  punto de no leído, «marcar todo como leído» y acceso directo a la reserva.
- **Notificaciones push preparadas:** la app pide permiso, obtiene el token de Expo y lo registra en la API
  (`POST /push-tokens`); al cerrar sesión lo da de baja. La API envía por el servicio de Expo y borra los tokens que
  ya no existen. Requiere un development build con `extra.eas.projectId`; en Expo Go la app lo explica y quedan los
  avisos internos.
- **Configuración de notificaciones por usuario, guardada en la API:** por tipo de aviso (confirmaciones,
  recordatorios, cambios, novedades) y por canal (push y en la app), con actualización optimista.
- **Diseño primero:** bocetos aprobados antes del código, identidad propia «Turnia» (verde petróleo, arena y damasco,
  Plus Jakarta Sans), cabeceras con fondo en degradado y tarjetas que se superponen, y un kit de componentes en
  `src/components/ui.tsx`.
- **Splash nativo y splash animado en una sola secuencia:** el nativo (`expo-splash-screen`) se ve antes de que cargue
  JavaScript; el animado sigue con el mismo logo en el mismo lugar mientras se restaura la sesión y cargan las fuentes.
  Logo, ícono adaptable y splash salen de un mismo script ([docs/design](docs/design/)).
- **Estado global con Redux Toolkit:** sesión (`auth`) y preferencias (idioma, tema, último negocio, token push). Un listener guarda en
  **AsyncStorage** lo que no es secreto; el **token** vive solo en el llavero (`expo-secure-store`)
  ([ADR 0006](docs/decisions/0006-redux-and-async-storage.md)).
- **axios con interceptores** (`src/api/client.ts`): el de pedido suma token, `X-Tenant` e idioma; el de respuesta
  convierte todo error en `ApiError` con un `code` estable y cierra la sesión ante un 401 o un token de otro negocio
  ([ADR 0007](docs/decisions/0007-axios-with-interceptors.md)).
- **Permisos por perfil con Context:** `PermissionsProvider` traduce el rol a permisos y el menú de tabs se arma con
  ellos (`src/navigation/menu.ts`). Hoy entra solo el perfil cliente; el equipo usa el panel web.
- **Fechas con librería:** chips para los próximos días y un calendario (`react-native-calendars`) en hoja inferior
  para elegir hasta 60 días, en español y empezando el lunes.
- **Horarios ocupados tachados** con `GET /availability`, y horas en la **zona horaria del negocio**, no la del
  teléfono. El 409 `slot_unavailable` sigue siendo la garantía
  ([ADR 0004](docs/decisions/0004-availability-hint-in-business-timezone.md)).
- **En español, con inglés opcional:** i18n propio y tipado; si falta una traducción, falla el chequeo de tipos
  ([ADR 0005](docs/decisions/0005-spanish-first-own-i18n.md)).
- **Navegación protegida** con Expo Router y `Stack.Protected` ([ADR 0002](docs/decisions/0002-protected-stacks.md)).
- **UX cuidada:** estados de carga, vacío y error, área segura, roles de accesibilidad, botones de 44 pt o más, y el
  campo «Negocio» precargado con el último usado.

## Arquitectura

```
src/app/          pantallas (Expo Router): ingreso, tabs Inicio / Reservas / Reservar / Avisos / Perfil, reserva,
                  confirmación, detalle, notificaciones y apariencia (settings)
src/store/        Redux Toolkit: authSlice, preferencesSlice, thunks de sesión, persistencia en AsyncStorage
src/api/          client.ts (axios + interceptores), queries.ts (TanStack Query), types.ts
src/auth/         tokenStorage (llavero), useSession, PermissionsContext
src/navigation/   menu.ts: tabs con el permiso que requiere cada una
src/i18n/         es.ts (fuente), en.ts, useT()
src/components/   kit de UI, HeroHeader, AnimatedSplash, CalendarSheet, StatusBadge, BookingSummary, BookTabButton,
                  ServicePicker
src/lib/          format.ts (zona horaria del negocio, montos, horarios), notices.ts, push.ts, theme.ts (useColors,
                  makeStyles), calendarLocale.ts, bookings.ts, errors.ts
src/theme.ts      paletas clara y oscura, tipografía y espaciado
```

Estado del servidor en TanStack Query; estado de la app en Redux. Detalle en
[docs/architecture.md](docs/architecture.md) y los flujos paso a paso (arranque, ingreso, reserva, cancelación, avisos,
push, apariencia, sesión vencida) en [docs/flows.md](docs/flows.md).

## Cómo correrlo

Requiere Node 22+ y la API de [saas-multitenant-starter](https://github.com/rigobertomeneses/saas-multitenant-starter)
corriendo en local.

```bash
npm install
npx expo start             # Expo Go (se ve el splash de Expo Go)
npx expo run:android       # development build: splash nativo e ícono propios
```

Entrar con el negocio `lumen` o `northwind`, `customer@example.com` / `password`, o crear una cuenta. Para un teléfono
en la misma red: `EXPO_PUBLIC_API_URL=http://<ip>:8000/api/v1 npx expo start`. Pasos en
[docs/development.md](docs/development.md).

## Calidad

`npm run check` corre ESLint (config de Expo), TypeScript estricto y Jest: cliente HTTP e interceptores, sesión (el
token nunca llega a AsyncStorage, el equipo no entra, el arranque exige token y perfil), permisos por rol, errores,
zona horaria y horarios, traducciones completas, badge de estado, tabs (cinco, con la acción en el medio), agrupación
de avisos, paletas y baja del token push al cerrar sesión. No hay CI alojado: se corre en local.

## Documentación

[Arquitectura](docs/architecture.md) · [Flujos](docs/flows.md) · [Desarrollo](docs/development.md) ·
[Decisiones](docs/decisions/) · [Diseño](docs/design/) · [CLAUDE.md](CLAUDE.md) y [`.claude/`](.claude/): reglas,
skills, agentes revisores y hook de guardia con los que se trabaja el repo usando
[claude-code-workflow](https://github.com/rigobertomeneses/claude-code-workflow).

## Qué haría distinto en producción

- **Horarios de apertura por negocio y por profesional** en la API, en lugar de 09:00 a 18:00 fijos en la app.
- **Deep links** a cada reserva desde un correo o un enlace compartido.
- **Builds con EAS** (lo que activa el push en el teléfono) y pruebas end-to-end (Maestro) en un dispositivo real.

---

## English

Customer app of a multi-tenant bookings SaaS, built with Expo, Expo Router and TypeScript. A customer signs in to a
business, sees its services, books a time with a staff member and manages their bookings. It talks to the same API as
the panel in [saas-multitenant-starter](https://github.com/rigobertomeneses/saas-multitenant-starter).

A portfolio project: the scope is small on purpose; the focus is on how it is built and how it looks. Screenshots are
above; sketches, logo, icon, palette and references are in [docs/design](docs/design/).

### What it shows

- **Five tabs with a raised center button:** Home · Bookings · **Book** · Notices · Profile. "Book" is an elevated
  circle that opens the service list in a bottom sheet; Notices shows the unread count.
- **Light and dark mode:** two palettes with the same keys, styles built with `makeStyles()` and `useColors()`;
  System, Light or Dark is picked in the app and remembered ([ADR 0008](docs/decisions/0008-notices-push-and-themes.md)).
- **In-app notices** grouped by day with unread dots, "mark all as read" and a link to the booking.
- **Push notifications ready:** the app asks for permission, gets the Expo token and registers it with the API; signing
  out removes it. The API sends through Expo's service and drops dead tokens. Needs a development build with
  `extra.eas.projectId`; in Expo Go the app says so and in-app notices keep working.
- **Per-user notification settings stored in the API,** by notice type and channel (push, in app), with optimistic
  updates.
- **Design first:** approved sketches, its own identity "Turnia" (petrol green, sand and apricot, Plus Jakarta Sans),
  gradient hero headers with overlapping cards, and a component kit in `src/components/ui.tsx`.
- **Native and animated splash as one sequence:** the native one (`expo-splash-screen`) shows before JavaScript loads;
  the animated one keeps the same logo in the same place while the session is restored and fonts load.
- **Redux Toolkit** for session and preferences (language, theme, last business), persisted to **AsyncStorage** by a listener; the **token** lives only
  in the keychain ([ADR 0006](docs/decisions/0006-redux-and-async-storage.md)).
- **axios with interceptors:** token, `X-Tenant` and language on the way out; one `ApiError` shape and sign-out on 401
  or a token from another business on the way back ([ADR 0007](docs/decisions/0007-axios-with-interceptors.md)).
- **Permissions by profile with React Context**; the tab menu is built from them. Only the customer profile signs in
  today; staff use the web panel.
- **Date picking with a library:** quick day chips plus a `react-native-calendars` bottom sheet up to 60 days ahead.
- **Busy slots struck through** from `GET /availability`, times in the **business's timezone**
  ([ADR 0004](docs/decisions/0004-availability-hint-in-business-timezone.md)).
- **Spanish by default, English as an option** with a typed i18n ([ADR 0005](docs/decisions/0005-spanish-first-own-i18n.md)).
- **Protected stacks** ([ADR 0002](docs/decisions/0002-protected-stacks.md)) and careful UX: loading, empty and error
  states, safe areas, accessibility roles, 44 pt touch targets.

### Run it

Node 22+ and the API from [saas-multitenant-starter](https://github.com/rigobertomeneses/saas-multitenant-starter)
running locally. `npm install`, then `npx expo start` (Expo Go) or `npx expo run:android` (development build with the
native splash and icon). Sign in with business `lumen` or `northwind`, `customer@example.com` / `password`. See
[docs/development.md](docs/development.md) and the step-by-step flows in [docs/flows.md](docs/flows.md).

### Quality

`npm run check` runs ESLint, strict TypeScript and Jest (HTTP client and interceptors, session, permissions, errors,
timezone, translations). There is no hosted CI: it runs locally.

### What I would do differently in production

- Opening hours per business and staff member in the API instead of fixed 09:00 to 18:00 in the app.
- Deep links to each booking; EAS builds (which turn push on for the phone) and end-to-end tests (Maestro) on a real device.

## License

[MIT](LICENSE)
