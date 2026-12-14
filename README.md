# Something — Back Office

**Something** by **nullindex** is a web back-office platform for event management. It is used by event-operator companies, independent event organizers, and ticket issuers.

> **Status:** Early stage. This repository is the frontend only; the backend is not available yet. Customer-facing features (ticket buyers, coupon users) belong to a separate mobile app and are out of scope here.

## Scope

| Stage | Modules |
|---|---|
| Current | Event & Ticket operations, Coupon management (Coupon may come first) |
| Next | More modules (TBD) |

Languages: English and Khmer. Themes: light and dark.

## Design system

The UI follows the **Something design system** Style Guide in Figma (v0.1, draft). Its variables are implemented as CSS custom properties in `app/assets/css/`:

| File | Contents |
|---|---|
| `tokens.css` | Color primitives and semantic tokens (light and dark via `light-dark()`), spacing, radius, fixed sizes, elevation, motion |
| `typography.css` | Text styles as `--type-*` font shorthands and `.type-*` classes (Inter, DM Mono, Kantumruy Pro for Khmer) |
| `base.css` | Body defaults and the keyboard focus ring |

Figma token names map directly: `bg/raised` → `var(--bg-raised)`, `space/16` → `var(--space-16)`, `heading/lg` → `var(--type-heading-lg)`. Components use semantic tokens only, never raw hex values or the primitive ramps.

The theme follows the system setting by default. A person can choose Light or Dark; the choice is kept in a `theme` cookie and rendered on the server as `data-theme` on `<html>`.

**Icons:** Lucide for product UI, Pixelarticons for retro accents only. Use the concept map in `app/utils/icons.ts` (`<Icon :name="ICONS.coupons" size="20" />`) so each concept always gets the same icon.

## Language and formatting

- English and Khmer via `@nuxtjs/i18n`. The language is a preference, not part of the URL: the first visit follows the browser language, then the `locale` cookie. Messages live in `i18n/locales/en.json` and `km.json`.
- Numbers use Latin digits in both languages. Number fields accept Latin digits only; free text keeps what was typed.
- Display every number, amount and date through `useFormat()` (`app/utils/format.ts`), which follows the Style Guide: `1,284`, `12.4K`, `+8.2%`, `$1,240.00`, `5,000,000៛`, `13 Dec 2026, 19:30`, `13–15 Dec 2026`, `5 min ago`. Dates follow the company's settings (`useFormatSettings()`): a date format (`13 Dec 2026`, `Dec 13, 2026`, `13/12/2026` or `2026-12-13`), short or long month names (`Dec` / `December`) and a time zone (default `Asia/Phnom_Penh`), so a company's reports read the same for all its operators.
- The API returns raw numbers and ISO 8601 dates, never pre-formatted strings.

## Tech stack

- [Nuxt 4](https://nuxt.com) (source in `app/`), Vue 3, TypeScript
- Pinia (state), Reka UI (headless components)
- `@nuxtjs/i18n` (English, Khmer)
- `@nuxt/fonts`, `@nuxt/icon` (Lucide, Pixelarticons), `@nuxt/image`
- ESLint via `@nuxt/eslint`
- Vitest + Playwright via `@nuxt/test-utils`
- pnpm

## Project structure

Code is grouped by type first, using Nuxt's standard directories under `app/`:

```
app/
  assets/        components/    composables/
  layouts/       middleware/    pages/
  stores/        types/         utils/
```

| What | Naming | Example |
|---|---|---|
| Folders | kebab-case | `components/ticket-type/` |
| Components, types | PascalCase | `TicketCard.vue`, `Ticket.ts` |
| Pages, layouts, middleware | kebab-case | `pages/[companyId]/ticket/[id].vue` |
| Composables, stores, utils | camelCase | `useTicketFilter.ts`, `useTicketStore.ts` |

### Routes

A user can belong to several companies, so company-owned pages are scoped by company first:

| URL | Page |
|---|---|
| `/` | Landing page |
| `/:companyId` | Dashboard: summary of all modules; `?module=coupon` shows one |
| `/:companyId/ticket/...` | Ticket module, e.g. `/acme/ticket` |
| `/:companyId/coupon/...` | Coupon module, e.g. `/acme/coupon` |
| anything else | Redirects to `/` |

Non-company top-level pages (e.g. `/login`) must be static pages; their names can't be used as company IDs.

### API

The backend is developed separately. Until it's ready, the frontend talks to a **mock API** built from Nuxt server routes:

- Mock endpoints live in `server/mock/api/` (e.g. `server/mock/api/health.get.ts` → `GET /api/health`) and run **only in `pnpm dev`**; they are not part of production builds.
- All requests go through one client (`app/plugins/api.ts`) and the `useApi()` composable.
- To use a real backend, set `NUXT_PUBLIC_API_BASE`, e.g. `NUXT_PUBLIC_API_BASE=https://api.example.com`. Deployed environments must set it.

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

## Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start the dev server |
| `pnpm build` | Production build |
| `pnpm preview` | Preview the production build |
| `pnpm generate` | Static generation |
| `pnpm lint` / `pnpm lint:fix` | Lint (and auto-fix) |
| `pnpm test:unit` | Unit tests (`tests/unit/`) |
| `pnpm test:nuxt` | Tests in the Nuxt runtime (`tests/nuxt/`) |
| `pnpm test:e2e` | End-to-end tests with Playwright (`tests/e2e/`) |

## Branches

- `releases/dev` — development (default)
- `releases/prod` — production

---

© nullindex
