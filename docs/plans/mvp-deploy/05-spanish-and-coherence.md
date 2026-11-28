# Plan: Spanish UX and coherence pass

## Spec

Make every user-visible string Spanish and remove the small lies/inconsistencies that make the demo feel broken after deployment. This is a copy and derivation pass, not a redesign.

Assumptions:

- Seed content stays fictional; only dates and counts become dynamic.
- Seed sessions are relative to the day the profile is first created, so the three-month history never looks empty after a deploy months from now.
- The academy roster remains a read-mostly demo; its edit notice is already honest and stays.

Out of scope: new screens, real authentication, translating code identifiers, or rewriting the product voice.

## Phase 1: Spanish error surfaces

- [ ] Translate `src/routes/__root.tsx` `NotFoundComponent`: title, body and action ("Página no encontrada", "Volver al inicio").
- [ ] Translate `ErrorComponent`: title, body, "Reintentar", "Volver al inicio".
- [ ] Translate `src/lib/error-page.ts` (lang `es`, title, body, buttons) and keep it dependency-free.
- [ ] Check the help dialog, footer and any remaining English UI strings with `git grep -nE '"(Try|Go|Page|Something|Back|Loading|Save|Cancel|Close)' src`.
- [ ] **Gate:** `/no-existe` and a deliberately thrown route error both render Spanish pages with no visible English UI text.

## Phase 2: Dates

- [ ] Add `src/lib/dates.ts` with `todayISO()` (local date, not UTC) and `formatLongDate`/`formatShortDate` helpers using `Intl.DateTimeFormat("es-ES")`.
- [ ] Use `todayISO()` for the dashboard eyebrow, the session form `defaultValue`/`max`, and the `filterSessions` default reference.
- [ ] Replace the hardcoded "Ayer" comparison with a relative label computed from the session date (`Hoy`, `Ayer`, `Hace N días`, or the short date).
- [ ] Generate seed session dates as offsets from first-run today (roughly 1, 4, 7, 30 and 70 days ago) instead of fixed 2026 dates; keep the dates injectable for tests.
- [ ] Format history dates in local time for date-only strings; keep the month filter behavior.
- [ ] **Gate:** with the system clock on a different month, the dashboard heading, session form and history list all show coherent current dates, and `pnpm test` passes.

## Phase 3: Derived counts and content

- [ ] Replace the hardcoded `24` technique count in the sidebar badge, dashboard stat and techniques notice with `techniques.length` (the notice becomes "6 técnicas de muestra" or similar).
- [ ] Derive dashboard session count and training hours from `sessions` instead of `12 + added` / `18h + added`.
- [ ] Compute the weekly chart from session durations grouped by weekday; render zero for empty days.
- [ ] Compute the streak from consecutive weeks containing at least one session, with a simple bounded helper and a unit test.
- [ ] Replace the hardcoded 28 NOV event preview with the next event from `events` (or an empty state when there is none).
- [ ] Derive academy summary numbers from `students` or label them as fictional aggregates; do not show "32 alumnos" when the roster has 5.
- [ ] Update the game-plan copy now that the plan is persisted (plan 03) and remove any "se conservan mientras navegas" promise that outlives the implementation.
- [ ] Add the anonymous-profile note to the demo/help copy from plan 03.
- [ ] **Gate:** every number on `/`, `/techniques`, `/academy` and `/progress` can be traced to `data.ts` or context state, and no visible copy promises behavior the app does not have.
