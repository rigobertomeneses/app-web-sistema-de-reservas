# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.1.0] - 2026-12-13

### Added

- Expo SDK 58 app with Expo Router and TypeScript: sign in or create an account per business, list its services,
  book a time with a staff member, list and cancel my bookings.
- One HTTP client with the API's contract (bearer token, `X-Tenant`, `ApiError` with a stable `code`) and TanStack
  Query for server state.
- Session in `expo-secure-store`, protected navigation stacks, cache cleared on sign-out.
- Small UI kit with loading, empty and error states, accessible roles and 40 pt touch targets.
- Jest tests (client, error messages, formatting, status badge); `npm run check` runs ESLint, TypeScript and Jest.
- Claude Code setup: `CLAUDE.md`, mobile rules, read-only review agents, skills and a guard hook.
