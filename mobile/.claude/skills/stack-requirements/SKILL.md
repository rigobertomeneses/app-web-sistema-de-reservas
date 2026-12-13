---
name: stack-requirements
description: Applies the development pattern and production requirements of a Laravel API + React panel + Expo app stack. Three modes - new project (requirements and structure), review a change (contrast it with the requirements of the touched layers) and before release (walk the production checklist). Use when starting a project on this stack, reviewing a change, or preparing a release.
---

# Stack requirements

So that what gets built works the same once it reaches production.

| Layer | Reference |
|---|---|
| Laravel 12 API (PHP 8.3), Sanctum, API only | [references/laravel-api.md](references/laravel-api.md) |
| Multi-tenancy | [references/multi-tenant.md](references/multi-tenant.md) |
| React 19 + Vite + TypeScript admin panel | [references/react-panel.md](references/react-panel.md) |
| Expo + React Native app | [references/expo-app.md](references/expo-app.md) |
| Security | [references/security.md](references/security.md) |
| Release checklist | [references/release-checklist.md](references/release-checklist.md) |

## Modes

1. **New project** - list the requirements of each layer that applies and propose the repository structure. Do not
   scaffold until the owner approves.
2. **Review a change** - read the diff, load only the references of the touched layers and report each requirement as
   met, not met (file:line and fix) or not applicable.
3. **Before release** - walk `release-checklist.md` item by item with evidence (command and output). Anything not
   verifiable stays unchecked and is reported.
