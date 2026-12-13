# saas-multitenant-starter

**Español** · [English](#english)

Base de un SaaS **multi-tenant** de reservas: una API en Laravel 12 y un panel para el negocio, «Turnia Negocios», en
React 19. Negocios ficticios (una barbería y un spa) reservan servicios con su equipo; cada consulta queda aislada por
negocio. La app para clientes vive en
[saas-multitenant-mobile](https://github.com/rigobertomeneses/saas-multitenant-mobile) y usa esta misma API.

![Agenda del día](docs/screenshots/02-hoy.png)

| Ingreso | Reservas | Detalle |
|---|---|---|
| ![Ingreso](docs/screenshots/01-ingreso.png) | ![Reservas](docs/screenshots/03-reservas.png) | ![Detalle](docs/screenshots/04-detalle.png) |

| Nueva reserva | Auditoría | Servicios |
|---|---|---|
| ![Nueva reserva](docs/screenshots/05-nueva-reserva.png) | ![Auditoría](docs/screenshots/06-auditoria.png) | ![Servicios](docs/screenshots/07-servicios.png) |

| Reserva de otro negocio (404) | Hoy en inglés | Hoy en modo oscuro |
|---|---|---|
| ![Otro negocio](docs/screenshots/08-otro-negocio.png) | ![Today](docs/screenshots/09-hoy-en.png) | ![Hoy oscuro](docs/screenshots/10-hoy-oscuro.png) |

| Reservas, oscuro | Detalle, oscuro | Nueva reserva, oscuro | Auditoría, oscuro |
|---|---|---|---|
| ![Reservas oscuro](docs/screenshots/11-reservas-oscuro.png) | ![Detalle oscuro](docs/screenshots/12-detalle-oscuro.png) | ![Nueva reserva oscuro](docs/screenshots/13-nueva-reserva-oscuro.png) | ![Auditoría oscuro](docs/screenshots/14-auditoria-oscuro.png) |

Capturas del panel con Chrome contra la API local. Bocetos y referencias en [docs/design](docs/design/).

## Qué muestra

- **Aislamiento por tenant** con el negocio en la cabecera `X-Tenant`, un scope global y un token que solo vale para su
  negocio. Una reserva de otro negocio responde 404, no 403: ni siquiera confirma que existe.
- **Un hallazgo de seguridad real, corregido y documentado:** Laravel resuelve el `{booking}` de la ruta antes que los
  middlewares de ruta, así que el modelo se cargaba sin el filtro del negocio y el equipo de un negocio podía leer
  reservas del otro. Se reordenó la prioridad de los middlewares y un test lo cuida
  ([ADR 0002](docs/decisions/0002-route-binding-after-tenant.md)).
- **Reglas de negocio en acciones transaccionales:** sin turnos superpuestos para la misma persona (bloqueo de fila),
  cancelación tardía según el plazo de cada negocio, precio congelado al reservar y auditoría de cada cambio.
- **Roles** titular / equipo / cliente con policies, y **una sola forma de error** `{ message, code, errors? }` con
  códigos estables que el panel y la app traducen a mensajes claros.
- **Avisos a los clientes:** cada confirmación, cambio, cancelación y recordatorio queda en la bandeja del cliente
  (notificaciones de base de datos) y, si el cliente lo activó, sale como push por el servicio de Expo. Cada usuario
  elige qué tipos recibe y por qué canal; los textos salen en su idioma
  ([ADR 0006](docs/decisions/0006-notices-in-app-and-push.md)).
- **Panel «Turnia Negocios» con la misma identidad que la app de clientes:** verde petróleo, arena y damasco, Plus
  Jakarta Sans, el mismo logo y la cabecera verde en «Hoy» ([ADR 0007](docs/decisions/0007-panel-shares-the-app-identity.md)).
- **Diseñado con bocetos primero:** agenda del día por profesional, reservas por confirmar,
  filtros en la URL, alta y edición en páginas propias con los horarios ocupados tachados, auditoría solo para el
  titular, y estados de carga, vacío y error en cada pantalla.
- **En español, con inglés opcional, y modo claro u oscuro:** el panel elige Sistema, Claro u Oscuro desde la barra
  lateral y lo recuerda; los colores son tokens que cambian de valor, no clases duplicadas.
- **Fechas en la zona horaria de cada negocio,** no la del navegador.

## Cómo correrlo

Sin Docker: PHP 8.3+, Composer, Node 22+. Pasos completos en [docs/development.md](docs/development.md).

```bash
cd api && composer install && cp .env.example .env && php artisan key:generate \
  && touch database/database.sqlite && php artisan migrate --seed && php artisan serve
cd web && npm install && npm run dev
```

Entrar con el negocio `northwind` o `lumen`, `owner@example.com` / `password`. Los clientes de ejemplo
(`customer@example.com`) entran desde la app.

## Calidad

`composer check` (Pint, PHPStan nivel 6 con Larastan, tests de PHPUnit: aislamiento, reglas de reserva, avisos, push y
recordatorios) y `npm run check` (oxlint, TypeScript, Vitest, build). No hay CI alojado: los dos chequeos se corren
antes de cada push ([ADR 0004](docs/decisions/0004-local-checks-instead-of-hosted-ci.md)).

## Documentación

[Arquitectura](docs/architecture.md) · [Flujos](docs/flows.md) · [Base de datos](docs/database.md) · [API](docs/api.md) ·
[Desarrollo](docs/development.md) · [Decisiones](docs/decisions/) · [Diseño](docs/design/) · [CLAUDE.md](CLAUDE.md) y
[`.claude/`](.claude/): reglas, agentes revisores y hook de guardia con los que se trabaja el repo usando
[claude-code-workflow](https://github.com/rigobertomeneses/claude-code-workflow).

## Qué haría distinto en producción

- **MySQL o PostgreSQL** con una restricción de exclusión (PostgreSQL) como segunda barrera contra superposiciones.
- **Tenant por subdominio** además de la cabecera, para la página pública de cada negocio.
- **Colas** para la auditoría, los avisos y el push, y un registro de auditoría de solo escritura.
- **Horarios de apertura** por negocio y por profesional, en lugar de una jornada fija.

---

## English

Foundation for a **multi-tenant** bookings SaaS: a Laravel 12 API and a React 19 panel for the business, "Turnia
Negocios". Fictional businesses (a barbershop and a spa) book services with their staff; every query is isolated per
business. The customer app lives in [saas-multitenant-mobile](https://github.com/rigobertomeneses/saas-multitenant-mobile)
and uses this same API. Screenshots are above, in Spanish, English and dark mode.

### What it shows

- **Tenant isolation**: the business comes from the `X-Tenant` header, a global scope filters every query and a token
  only works for its own business. Another business's booking is a 404, not a 403: it does not even confirm it exists.
- **A real security finding, fixed and documented:** Laravel resolves the route's `{booking}` before route middleware,
  so the model was loaded without the tenant filter and one business's staff could read the other's bookings. The
  middleware priority was reordered and a test guards it ([ADR 0002](docs/decisions/0002-route-binding-after-tenant.md)).
- **Business rules in transactional actions:** no overlapping slots for the same person (row lock), late cancellation
  by each business's cutoff, price frozen at booking time and an audit trail of every change.
- **Roles** owner / staff / customer with policies, and **one error shape** `{ message, code, errors? }` with stable
  codes the panel and the app map to clear messages.
- **Customer notices:** every confirmation, change, cancellation and reminder lands in the customer's inbox (database
  notifications) and, if they turned it on, goes out as a push through Expo's service. Each user picks the types and
  channels; texts come in their language ([ADR 0006](docs/decisions/0006-notices-in-app-and-push.md)).
- **"Turnia Negocios" panel with the customer app's identity:** petrol green, sand and apricot, Plus Jakarta Sans,
  the same mark and the green header on "Today" ([ADR 0007](docs/decisions/0007-panel-shares-the-app-identity.md)).
- **Sketches first:** the day's agenda per staff member, bookings to confirm, filters in the
  URL, create and edit on their own pages with busy slots struck through, an owner-only audit log, and loading, empty
  and error states everywhere.
- **Spanish by default with English, light or dark:** System, Light or Dark from the sidebar, remembered; colors are
  tokens that change value, not duplicated classes.
- **Dates in each business's timezone,** not the browser's.

### Run it

No Docker: PHP 8.3+, Composer, Node 22+. Full steps in [docs/development.md](docs/development.md); the commands above
work as is. Sign in with business `northwind` or `lumen`, `owner@example.com` / `password`.

### Quality

`composer check` (Pint, PHPStan level 6 with Larastan, PHPUnit tests: isolation, booking rules, notices, push and
reminders) and `npm run check` (oxlint, TypeScript, Vitest, build). No hosted CI: both checks run before every push
([ADR 0004](docs/decisions/0004-local-checks-instead-of-hosted-ci.md)).

### What I would do differently in production

- **MySQL or PostgreSQL**, with an exclusion constraint (PostgreSQL) as a second barrier against overlaps.
- **Tenant by subdomain** as well as the header, for each business's public page.
- **Queues** for auditing, notices and push, and an append-only audit log.
- **Opening hours** per business and staff member instead of a fixed working day.

## License

[MIT](LICENSE)
