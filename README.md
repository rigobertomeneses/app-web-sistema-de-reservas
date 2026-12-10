# saas-multitenant-starter

**Español** · [English](#english)

Base de un SaaS **multi-tenant** de reservas: una API en Laravel 12 y un panel de administración en React 19. Negocios
ficticios (una barbería y un spa) reservan servicios con su personal; cada consulta queda aislada por negocio. La app
para clientes vive en [saas-multitenant-mobile](https://github.com/rigobertomeneses/saas-multitenant-mobile).

![Reservas del negocio](docs/screenshots/02-bookings.png)

## Qué muestra

- **Aislamiento por tenant** con el negocio en la cabecera `X-Tenant`, un scope global y un token que solo vale para su
  negocio. Una reserva de otro negocio responde 404, no 403: ni siquiera confirma que existe.
- **Un hallazgo de seguridad real, corregido y documentado:** Laravel resuelve el `{booking}` de la ruta antes que los
  middlewares de ruta, así que el modelo se cargaba sin el filtro del negocio y el personal de un negocio podía leer
  reservas del otro. Se reordenó la prioridad de los middlewares y un test lo cuida
  ([ADR 0002](docs/decisions/0002-route-binding-after-tenant.md)).
- **Reglas de negocio en acciones transaccionales:** sin turnos superpuestos para la misma persona (bloqueo de fila),
  cancelación tardía según el plazo de cada negocio, precio congelado al reservar y auditoría de cada cambio.
- **Roles** dueño / personal / cliente con policies, y **una sola forma de error** `{ message, code, errors? }` con
  códigos estables que el panel traduce a mensajes claros.
- **Panel** con filtros en la URL, alta y edición en páginas propias, y estados de carga, vacío y error en cada pantalla.

| Superposición rechazada (409) | Reserva de otro negocio (404) |
|---|---|
| ![Conflicto de horario](docs/screenshots/04-overlap-conflict.png) | ![Otro negocio](docs/screenshots/07-other-tenant-not-found.png) |

## Cómo correrlo

Sin Docker: PHP 8.3+, Composer, Node 22+. Pasos completos en [docs/development.md](docs/development.md).

```bash
cd api && composer install && cp .env.example .env && php artisan key:generate \
  && touch database/database.sqlite && php artisan migrate --seed && php artisan serve
cd web && npm install && npm run dev
```

Entrar con el negocio `northwind` o `lumen`, `owner@example.com` / `password`.

## Calidad

`composer check` (Pint, PHPStan nivel 6 con Larastan, tests de PHPUnit) y `npm run check` (oxlint, TypeScript, Vitest,
build). No hay CI alojado: los dos chequeos se corren antes de cada push
([ADR 0004](docs/decisions/0004-local-checks-instead-of-hosted-ci.md)).

## Documentación

[Arquitectura](docs/architecture.md) · [API](docs/api.md) · [Desarrollo](docs/development.md) ·
[Decisiones](docs/decisions/) · [CLAUDE.md](CLAUDE.md) y [`.claude/`](.claude/): reglas, agentes revisores y hook de
guardia con los que se trabaja el repo usando [claude-code-workflow](https://github.com/rigobertomeneses/claude-code-workflow).

## Qué haría distinto en producción

- **MySQL o PostgreSQL** con una restricción de exclusión (PostgreSQL) como segunda barrera contra superposiciones.
- **Tenant por subdominio** además de la cabecera, para el panel público de cada negocio.
- **Colas** para la auditoría y las notificaciones, y un registro de auditoría de solo escritura.
- **i18n** del panel y zona horaria por negocio en lugar de la del navegador.

---

## English

Foundation for a **multi-tenant** bookings SaaS: a Laravel 12 API and a React 19 admin panel. Fictional businesses (a
barbershop and a spa) book services with their staff; every query is isolated per business. The customer app lives in
[saas-multitenant-mobile](https://github.com/rigobertomeneses/saas-multitenant-mobile).

### What it shows

- **Tenant isolation**: the business comes from the `X-Tenant` header, a global scope filters every query and a token
  only works for its own business. Another business's booking is a 404, not a 403: it does not even confirm it exists.
- **A real security finding, fixed and documented:** Laravel resolves the route's `{booking}` before route middleware,
  so the model was loaded without the tenant filter and one business's staff could read the other's bookings. The
  middleware priority was reordered and a test guards it ([ADR 0002](docs/decisions/0002-route-binding-after-tenant.md)).
- **Business rules in transactional actions:** no overlapping slots for the same person (row lock), late cancellation
  by each business's cutoff, price frozen at booking time and an audit trail of every change.
- **Roles** owner / staff / customer with policies, and **one error shape** `{ message, code, errors? }` with stable
  codes the panel maps to clear messages.
- **Panel** with filters in the URL, create and edit on their own pages, and loading, empty and error states everywhere.

### Run it

No Docker: PHP 8.3+, Composer, Node 22+. Full steps in [docs/development.md](docs/development.md); the commands above
work as is. Sign in with business `northwind` or `lumen`, `owner@example.com` / `password`.

### Quality

`composer check` (Pint, PHPStan level 6 with Larastan, PHPUnit tests) and `npm run check` (oxlint, TypeScript, Vitest,
build). No hosted CI: both checks run before every push ([ADR 0004](docs/decisions/0004-local-checks-instead-of-hosted-ci.md)).

### What I would do differently in production

- **MySQL or PostgreSQL**, with an exclusion constraint (PostgreSQL) as a second barrier against overlaps.
- **Tenant by subdomain** as well as the header, for each business's public pages.
- **Queues** for auditing and notifications, and an append-only audit log.
- **i18n** for the panel and a per-business timezone instead of the browser's.

## License

[MIT](LICENSE)
