## Prototype architecture
- Keep fictional training records in `src/features/training/data.ts` and pure filtering/derivation helpers in `src/features/training/lib/` so all prototype screens share consistent data.
- Keep presentational components dumb: they receive data and render it. Put state, calculations and operations in a sibling `use-*.ts` hook, and reusable pure functions in the feature's `lib/` folder.
- Use English identifiers for components, hooks, variables, types and CSS classes, even when the copy or data values are Spanish.
- Tests live in `src/features/{feature}/__tests__/`, never next to the component or under `src/routes/`.
- Keep the client store in React context and write every mutation through the `TrainingRepository` seam to the anonymous, cookie-scoped Netlify Blobs profile; do not imply real accounts, cross-device sync, or external sharing.
- Technique videos store the YouTube ID plus a cached title; thumbnails use YouTube's `vi_webp/<id>/hqdefault.webp` and titles are fetched server-side at save time.

- Mount the conceptual Three.js movement study only on the client-only study route; keep per-frame transforms in refs and state its instructional limitations.
- The app is an installable PWA with a hand-written service worker and a minimal offline shell. Read `docs/agents/pwa.md` before changing install UI, manifest metadata, caching or icon generation.

## Mobile-first design

All styling lives in `src/styles.css`, uses `rem` units, and is written mobile-first with `min-width` breakpoints at 40rem/48rem/64rem/80rem. Below 40rem the sidebar is replaced by a fixed bottom tab bar.

Read `docs/agents/css-conventions.md` before adding or changing styles. It covers the type scale, spacing and radius steps, BEM naming, the `is-` state convention, the native-behavior checklist, and the CSS review checklist.

## Agent skills

### Issue tracker

Issues live in GitHub Issues for `The-BoxHead-Guy/jiu-jitsu-backlog`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Five canonical roles, mapped 1:1 to `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` at the repo root plus `docs/adr/`. See `docs/agents/domain.md`.
