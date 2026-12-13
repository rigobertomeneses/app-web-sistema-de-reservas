<p align="center">
  <img src="mobile/assets/logo.png" alt="Turnia" width="96">
</p>

<h1 align="center">Sistema de reservas · Turnia</h1>

<p align="center">
  API multi-tenant, panel web para el negocio y app móvil para sus clientes: un mismo sistema, un mismo contrato.
</p>

<p align="center">
  <img alt="Laravel 12" src="https://img.shields.io/badge/Laravel-12-FF2D20?logo=laravel&logoColor=white">
  <img alt="PHP 8.3" src="https://img.shields.io/badge/PHP-8.3-777BB4?logo=php&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white">
  <img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white">
  <img alt="Tests" src="https://img.shields.io/badge/tests-132%20en%20verde-0F5C4D">
  <img alt="MIT" src="https://img.shields.io/badge/licencia-MIT-F2A65A">
</p>

<p align="center"><b>Español</b> · <a href="#english">English</a></p>

![Panel del negocio y app de clientes](docs/screenshots/hero.png)

## Qué es

Un sistema de reservas para negocios de servicios (una barbería y un spa ficticios). Cada negocio es un **tenant**:
sus datos quedan aislados en todas las consultas. Tres partes en un solo repositorio:

| | Para quién | Qué hace | Stack |
|---|---|---|---|
| [`api/`](api/) | Los dos clientes | Reservas, roles, avisos, auditoría y reglas de negocio bajo `/api/v1` | Laravel 12, Sanctum, PHPUnit, PHPStan |
| [`web/`](web/) | Titular y equipo | **Turnia Negocios:** agenda del día, reservas por confirmar, servicios, equipo y auditoría | React 19, Vite, TanStack Query, Tailwind 4 |
| [`mobile/`](mobile/) | Clientes | **Turnia:** elegir servicio, profesional y horario, gestionar reservas, recibir avisos | Expo SDK 58, Expo Router, Redux Toolkit, axios |

Las dos interfaces están en **español** con inglés opcional, en **modo claro u oscuro**, y comparten identidad: verde
petróleo, arena y damasco, Plus Jakarta Sans y el mismo logo.

## Capturas

<details open>
<summary><b>App de clientes</b> (emulador de Android contra la API local)</summary>
<br>

| Inicio | Reservar | Horario | Confirmación |
|:-:|:-:|:-:|:-:|
| <img src="docs/screenshots/app/3-inicio.png" width="200"> | <img src="docs/screenshots/app/4-elegir-servicio.png" width="200"> | <img src="docs/screenshots/app/5-reservar.png" width="200"> | <img src="docs/screenshots/app/7-confirmacion.png" width="200"> |
| **Mis reservas** | **Cancelar** | **Avisos** | **Notificaciones** |
| <img src="docs/screenshots/app/8-mis-reservas.png" width="200"> | <img src="docs/screenshots/app/10-cancelar.png" width="200"> | <img src="docs/screenshots/app/11-avisos.png" width="200"> | <img src="docs/screenshots/app/12-ajustes.png" width="200"> |
| **Inicio, oscuro** | **Avisos, oscuro** | **Ajustes, oscuro** | **En inglés** |
| <img src="docs/screenshots/app/14-inicio-oscuro.png" width="200"> | <img src="docs/screenshots/app/15-avisos-oscuro.png" width="200"> | <img src="docs/screenshots/app/16-ajustes-oscuro.png" width="200"> | <img src="docs/screenshots/app/17-inicio-en.png" width="200"> |

Más pantallas (splash, ingreso, calendario, detalle, perfil) en [docs/screenshots/app](docs/screenshots/app/).

</details>

<details open>
<summary><b>Panel del negocio</b> (Chrome contra la API local)</summary>
<br>

| Ingreso | Reservas |
|:-:|:-:|
| <img src="docs/screenshots/panel/01-ingreso.png" width="420"> | <img src="docs/screenshots/panel/03-reservas.png" width="420"> |
| **Nueva reserva, con ocupados tachados** | **Auditoría, solo titular** |
| <img src="docs/screenshots/panel/05-nueva-reserva.png" width="420"> | <img src="docs/screenshots/panel/06-auditoria.png" width="420"> |
| **Hoy, oscuro** | **Reserva de otro negocio: 404** |
| <img src="docs/screenshots/panel/10-hoy-oscuro.png" width="420"> | <img src="docs/screenshots/panel/08-otro-negocio.png" width="420"> |

Todas las capturas, en español, inglés y oscuro, en [docs/screenshots/panel](docs/screenshots/panel/).

</details>

## Lo que vale la pena mirar

**Seguridad y datos**

- **Aislamiento por tenant** con el negocio en la cabecera `X-Tenant`, un scope global y un token que solo vale en su
  negocio. Una reserva de otro negocio responde **404, no 403**: ni siquiera confirma que existe.
- **Un hallazgo de seguridad real, corregido y documentado:** Laravel resolvía el `{booking}` de la ruta antes que el
  middleware del tenant, así que el equipo de un negocio podía leer reservas de otro. Se reordenó la prioridad de los
  middlewares y un test lo cuida ([ADR 0002](docs/decisions/0002-route-binding-after-tenant.md)).
- **Sin turnos superpuestos** para la misma persona (bloqueo de fila en una transacción), cancelación tardía según el
  plazo de cada negocio, precio congelado al reservar y **auditoría** de cada cambio.
- **Tokens que vencen** (7 días), intentos de ingreso limitados, CORS solo para el panel, y en la app el token vive en
  el llavero del teléfono (`expo-secure-store`), nunca en AsyncStorage
  ([ADR 0008](docs/decisions/0008-token-in-secure-store.md)).

**Contrato y arquitectura**

- **Una sola forma de error** `{ message, code, errors? }` con códigos estables que el panel y la app traducen.
- **Roles** titular, equipo y cliente con policies; cada interfaz rechaza los roles de la otra al ingresar.
- **Avisos a los clientes:** la bandeja de la app se escribe en el momento y el push sale por la cola, por el servicio
  de Expo; cada usuario elige tipos y canales ([ADR 0006](docs/decisions/0006-notices-in-app-and-push.md)).
- **Fechas en la zona horaria del negocio,** no la del navegador ni la del teléfono.

**Interfaz**

- **Bocetos antes del código,** con referencias del rubro citadas ([docs/design](docs/design/)).
- **App con cinco tabs** y el botón central «Reservar» elevado, horarios ocupados tachados, calendario en hoja
  inferior, splash nativo y animado en una sola secuencia.
- **Panel** con la agenda del día por profesional, reservas por confirmar, filtros en la URL y estados de carga, vacío
  y error en cada pantalla.
- **Accesibilidad:** contraste medido en claro y oscuro (texto 4.5:1 o más), roles y etiquetas, botones de 44 pt.

## Arquitectura

```mermaid
flowchart LR
    subgraph Clientes
        W["web/ · Turnia Negocios<br/>React 19"]
        M["mobile/ · Turnia<br/>Expo"]
    end
    W -- "Bearer + X-Tenant" --> A
    M -- "Bearer + X-Tenant" --> A
    A["api/ · Laravel 12<br/>/api/v1"] --> D[("SQLite local<br/>MySQL producción")]
    A -- "cola" --> X["Servicio push de Expo"]
```

Cada pedido pasa por `ResolveTenant` → `auth:sanctum` → `EnsureUserBelongsToTenant` → policy → acción transaccional.
Detalle en [arquitectura](docs/architecture.md), [flujos](docs/flows.md) y [base de datos](docs/database.md).

## Cómo correrlo

Sin Docker: PHP 8.3+ con `pdo_sqlite`, Composer 2 y Node 22+. Paso a paso en [docs/development.md](docs/development.md).

```bash
# API · http://127.0.0.1:8000
cd api && composer install && cp .env.example .env && php artisan key:generate
touch database/database.sqlite && php artisan migrate --seed && php artisan serve

# Panel · http://localhost:5173
cd web && npm install && npm run dev

# App · emulador de Android o Expo Go
cd mobile && npm install && npx expo start --android
```

| Negocio | Panel (titular / equipo) | App (cliente) | Contraseña |
|---|---|---|---|
| `northwind` (barbería) | `owner@example.com` / `staff@example.com` | `customer@example.com` | `password` |
| `lumen` (spa) | `owner@example.com` / `staff@example.com` | `customer@example.com` | `password` |

## Calidad

| Carpeta | Comando | Qué corre | Tests |
|---|---|---|---|
| `api/` | `composer check` | Pint, PHPStan nivel 6 con Larastan, PHPUnit | 62 |
| `web/` | `npm run check` | oxlint, TypeScript, Vitest, build | 32 |
| `mobile/` | `npm run check` | ESLint, TypeScript, Jest | 38 |

Los tests cubren el aislamiento entre negocios, las reglas de reserva, roles, avisos, push, idioma, vencimiento de
tokens y CORS en la API, y sesión, permisos, temas e i18n en los clientes. No hay CI alojado: los tres chequeos se
corren antes de cada push ([ADR 0004](docs/decisions/0004-local-checks-instead-of-hosted-ci.md)).

## Documentación

| | |
|---|---|
| [Arquitectura](docs/architecture.md) · [de la app](docs/app/architecture.md) | Piezas, aislamiento, estado y permisos |
| [Flujos](docs/flows.md) · [de la app](docs/app/flows.md) | Cada recorrido importante paso a paso, con diagramas |
| [API](docs/api.md) | Endpoints, errores y sus códigos |
| [Base de datos](docs/database.md) | Tablas, índices y reglas que agrega el código |
| [Decisiones](docs/decisions/) | 15 ADR: qué se eligió, por qué y qué se descartó |
| [Diseño](docs/design/) | Bocetos, identidad y referencias |
| [Desarrollo](docs/development.md) | Instalación, chequeos y producción |

El repositorio se trabaja con Claude Code: [CLAUDE.md](CLAUDE.md) y [`.claude/`](.claude/) traen las reglas por
carpeta, agentes revisores de solo lectura y un hook que bloquea secretos y force-push.

## Qué haría distinto en producción

- **PostgreSQL** con una restricción de exclusión como segunda barrera contra superposiciones.
- **Tenant por subdominio** además de la cabecera, para la página pública de cada negocio.
- **Horarios de apertura** por negocio y por profesional, en lugar de una jornada fija.
- **Builds de la app con EAS** y enlaces profundos desde los avisos push.

## Licencia

[MIT](LICENSE) · Rigoberto Meneses. Todos los datos son ficticios.

---

<a id="english"></a>

<h2 align="center">English</h2>

## What it is

A bookings system for service businesses (a fictional barbershop and spa). Each business is a **tenant**: its data is
isolated in every query. Three parts in one repository:

| | For | What it does | Stack |
|---|---|---|---|
| [`api/`](api/) | Both clients | Bookings, roles, notices, audit log and business rules under `/api/v1` | Laravel 12, Sanctum, PHPUnit, PHPStan |
| [`web/`](web/) | Owner and staff | **Turnia Negocios:** the day's agenda, bookings to confirm, services, staff and audit log | React 19, Vite, TanStack Query, Tailwind 4 |
| [`mobile/`](mobile/) | Customers | **Turnia:** pick a service, a professional and a time, manage bookings, get notices | Expo SDK 58, Expo Router, Redux Toolkit, axios |

Both interfaces are **Spanish first** with English, in **light or dark mode**, and share one identity: petrol green,
sand and apricot, Plus Jakarta Sans and the same mark. Screenshots are above.

## Worth a look

**Security and data**

- **Tenant isolation** with the business in the `X-Tenant` header, a global scope and a token valid only for its
  business. Another business's booking answers **404, not 403**: it does not even confirm it exists.
- **A real security finding, fixed and documented:** Laravel resolved the route's `{booking}` before the tenant
  middleware, so one business's staff could read another's bookings. The middleware priority was reordered and a test
  guards it ([ADR 0002](docs/decisions/0002-route-binding-after-tenant.md)).
- **No overlapping bookings** for the same person (row lock inside a transaction), late cancellation by each
  business's cutoff, price frozen at booking time and an **audit log** of every change.
- **Expiring tokens** (7 days), rate-limited sign-in, CORS for the panel only, and in the app the token lives in the
  phone's keychain (`expo-secure-store`), never in AsyncStorage
  ([ADR 0008](docs/decisions/0008-token-in-secure-store.md)).

**Contract and architecture**

- **One error shape** `{ message, code, errors? }` with stable codes the panel and the app translate.
- **Roles** owner, staff and customer with policies; each interface rejects the other's roles at sign-in.
- **Customer notices:** the app's inbox is written at once and the push goes through the queue, via Expo's service;
  each user picks types and channels ([ADR 0006](docs/decisions/0006-notices-in-app-and-push.md)).
- **Dates in the business's timezone,** not the browser's or the phone's.

**Interface**

- **Sketches before code,** with cited references from the industry ([docs/design](docs/design/)).
- **App with five tabs** and a raised "Book" button in the middle, busy slots struck through, a calendar in a bottom
  sheet, native and animated splash in one sequence.
- **Panel** with the day's agenda per professional, bookings to confirm, filters in the URL and loading, empty and
  error states on every screen.
- **Accessibility:** contrast measured in light and dark (text 4.5:1 or more), roles and labels, 44 pt targets.

## Run it

No Docker: PHP 8.3+ with `pdo_sqlite`, Composer 2 and Node 22+. The commands and the demo users are in
[Cómo correrlo](#cómo-correrlo) above; step by step in [docs/development.md](docs/development.md).

## Quality

`composer check` in `api/` (Pint, PHPStan level 6 with Larastan, 62 PHPUnit tests), `npm run check` in `web/`
(oxlint, TypeScript, 32 Vitest tests, build) and `npm run check` in `mobile/` (ESLint, TypeScript, 38 Jest tests). No
hosted CI: the three checks run before every push ([ADR 0004](docs/decisions/0004-local-checks-instead-of-hosted-ci.md)).

## What I would do differently in production

- **PostgreSQL** with an exclusion constraint as a second barrier against overlaps.
- **Tenant by subdomain** as well as the header, for each business's public page.
- **Opening hours** per business and per professional instead of a fixed day.
- **App builds with EAS** and deep links from push notices.

## License

[MIT](LICENSE) · Rigoberto Meneses. All data is fictional.
