# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- The panel takes the customer app's identity: Turnia palette in light and dark, Plus Jakarta Sans instead of Manrope,
  the app's mark and favicon, a light sidebar and the green gradient header on "Today". Sketches `panel-7` to
  `panel-9`, ADR 0007, new screenshots.

## [0.2.0] - 2026-12-13

### Added

- Customer notices: database notifications for confirmations, changes, cancellations and reminders
  (`bookings:remind`, hourly), push through Expo's service (off by default, `EXPO_PUSH_ENABLED`), per-user
  preferences by type and channel, push tokens per device, texts in the user's language. ADR 0006, `docs/flows.md`
  and `docs/database.md` updated.
- Panel "Turnia Negocios" from approved sketches: the day's agenda per staff member, bookings to confirm, busy slots on
  the new-booking page, Spanish by default with English as an option.
- Light and dark mode in the panel, chosen from the sidebar (System, Light, Dark) and remembered.
- New screenshots in Spanish, English and dark mode.

## [0.1.0] - 2026-12-10

### Added

- Laravel 12 API: tenant from the `X-Tenant` header, global tenant scope, Sanctum tokens bound to their tenant,
  owner/staff/customer roles, services, staff, bookings with overlap protection, late-cancellation rule, audit log and
  one error shape with stable codes.
- React 19 admin panel: sign-in per business, bookings list with filters in the URL, create/edit/detail pages,
  confirm and cancel, services, staff and audit log, with loading, empty and error states.
- Feature and unit tests (PHPUnit, Vitest), Pint, Larastan level 6, oxlint and TypeScript; `composer check` and
  `npm run check` run everything locally.
- Claude Code setup: `CLAUDE.md`, path-scoped rules, read-only review agents, skills and a guard hook.
