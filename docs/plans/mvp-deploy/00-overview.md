# Plan: MVP deploy on Netlify

## Spec

Turn the working prototype into a deployed, persistent MVP on Netlify without changing the product idea. "Done" means a public Netlify URL where the eight routes render, a visitor can record sessions/reviews/events/game plan and keep them after reload, and feedback can be collected.

Assumptions:

- Netlify is the host. Cloudflare is **not** configured in this repo; TanStack Start has no default host, and switching hosts is a separate adapter decision.
- Persistence is anonymous and cookie-scoped (no accounts, no auth). One JSON document per browser profile.
- The existing fictional seed data remains the first-run state.
- Product copy stays Spanish; code, identifiers and docs stay English.
- SEO is out of scope for this batch; execute `docs/plans/plan-seo-friendly-by-default.md` afterwards.
- The 3D study route and the Spanish fictional academy remain as-is.

Stage order (each stage's gate must pass before starting the next):

| Stage | Plan | Outcome |
|---|---|---|
| 1 | `01-pnpm-consolidation.md` | One package manager, reproducible installs |
| 2 | `02-netlify-deploy.md` | Public URL serving all routes |
| 3 | `03-persistence.md` | State survives reloads via Netlify Blobs |
| 4 | `04-feedback.md` | Feedback captured without third-party tracking |
| 5 | `05-spanish-and-coherence.md` | User-facing text, dates and counts are coherent |
| 6 | `06-trim-unused-ui.md` | Unused UI/components and dependencies removed |

Rationale for the order: deploy before persistence so Blobs is exercised in its real environment; feedback after persistence so it can reuse the same storage boundary; coherence after persistence because persistence fixes the game-plan promise; trimming last so nothing is deleted while it may still be wired up.

## Phase 1: Release acceptance

- [ ] Complete stages 1-5 and confirm every stage gate passed.
- [ ] Run `pnpm build`, `pnpm test`, `pnpm lint` on the final tree.
- [ ] Verify all eight routes return 200 on the production URL: `/`, `/techniques`, `/progress`, `/history`, `/game-plan`, `/academy`, `/events`, `/study`.
- [ ] Verify a session added on desktop appears after reload and in a second browser tab using the same profile.
- [ ] Verify a feedback submission reaches the Netlify Blobs store.
- [ ] **Gate:** production URL passes the route, persistence and feedback checks with 0 lint errors and 0 failing tests.
