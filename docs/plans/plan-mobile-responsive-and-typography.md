# Plan: Mobile responsiveness and typography normalization

## Spec

Make the prototype usable and readable on a phone before the MVP review, without a full CSS rewrite. Today `src/styles.css` is a single 2,279-line file with 669 hard-coded `px` values, only two `rem` values, a 13px body font, and font sizes as small as 7px. Tailwind v4 and shadcn/ui are already installed and use a `rem`-based scale, but the app's own styles bypass them. Layout is desktop-first: breakpoints are `max-width: 1150/850/640px`, and several grids (`.form-grid`, `.skill-branches`, `.stats-grid`) stay multi-column on the smallest screen, causing cramped, unreadable mobile layouts.

Goal: every route renders in one column on a phone (≤ 639px) with no horizontal scroll, a 14px base type scale driven by Tailwind tokens and `rem`, and a shell that feels native (a bottom tab bar on mobile, the existing sidebar on desktop, 44px tap targets, safe-area insets, full-height dialogs, no hover-only affordances). New code follows the same rules.

Decision on the full Tailwind migration: **not feasible for the MVP.** Rewriting 2,279 lines and ~130 component styles across 8 routes and 25 `.tsx` files is a 3–5 day change with high visual-regression risk and no functional payoff for the MVP. The chosen path is a hybrid normalization: keep the existing semantic class names (they are already close to BEM), strip hard-coded units out of them, and source typography, spacing, radii, and breakpoints from Tailwind's tokens (`@theme` + `@apply`) and utilities. New components may use Tailwind utilities directly. This gets the consistency the MVP needs at a fraction of the cost and leaves a clean seam for a later incremental migration.

Assumptions:
- "Mobile" means 360–430px CSS width, with 390px as the reference.
- The 14px base replaces 13px globally; no body copy smaller than 12px (`0.75rem`) is allowed.
- Barlow Condensed stays the display face; Manrope stays the text face.
- Mobile navigation is a fixed bottom tab bar with the 5 primary routes (`/`, `/techniques`, `/progress`, `/history`, `/game-plan`) plus a "Más" tab for `/academy` and `/events`. The current sidebar, `margin-left`, and desktop layout stay exactly as they are from `40rem` up.
- "Tailwind handles sizes" means: prefer `@apply text-*` / spacing utilities inside semantic classes, and plain utilities in JSX, rather than authoring raw `px` declarations.
- Visual review is manual (Chrome DevTools device emulation at 390px, 768px, 1024px, 1440px) because the repo has no browser/E2E harness.

Out of scope:
- Redesign of the visual identity, colors, or component composition.
- Redesign of the desktop navigation; only the mobile shell changes.
- Real device testing matrix (iOS Safari / Android Chrome) — only DevTools emulation is required for this pass.
- A full migration away from semantic CSS classes.
- Introducing a CSS-in-JS or component library.

## Phase 1: Foundation, tokens, and written conventions

- [ ] Adopt Tailwind's existing `rem` type scale instead of redefining it: allowed sizes are `text-xs 0.75rem`, `text-sm 0.875rem`, `text-base 1rem`, `text-lg 1.125rem`, `text-xl 1.25rem`, `text-2xl 1.5rem`, `text-3xl 1.875rem`, `text-4xl 2.25rem`, `text-5xl 3rem`. Do not add sizes below `0.75rem` and do not create a parallel custom scale.
- [ ] Change the base in `@layer base`: `html` keeps the browser default (`font-size: 100%`) and `body` becomes `font-size: 0.875rem; line-height: 1.5` (14px), replacing `font-size: 13px`.
- [ ] Convert `--radius-sm/md/lg/xl` from `px` to `rem` (`0.25/0.375/0.5rem`, `xl` = `0.5rem`) and keep Tailwind's default `--spacing` (0.25rem) as the only spacing unit.
- [ ] Create `docs/agents/css-conventions.md` documenting: allowed type scale, rem-only rule (exceptions: 1px borders/hairlines, `aspect-ratio`), Tailwind 4px spacing steps, radius steps, mobile-first breakpoints (40rem/48rem/64rem/80rem), grid rule (single column on mobile, multi-column from `40rem`/`64rem` as appropriate), BEM naming, and the native-behavior checklist.
- [ ] Update `AGENTS.md` with a "Mobile-first design" section: design mobile first, then enhance upward; single-column grids on mobile; no font below `0.75rem`; prefer Tailwind tokens/utilities over raw `px`; link to `docs/agents/css-conventions.md`.
- [ ] **Gate:** `pnpm typecheck` and `pnpm build` pass; `grep -n "font-size" src/styles.css` shows `body` at `0.875rem`; `docs/agents/css-conventions.md` exists and `AGENTS.md` links to it.

## Phase 2: Typography migration to the token scale

- [ ] Replace every `font-size` declaration in `src/styles.css` with a token-backed value (`@apply text-*` or a `rem` token). Mapping: 7–11px → `0.75rem`; 12–14px → `0.875rem`; 15–20px → `1rem`; 21–27px → `1.25–1.75rem`; 30–37px → `1.875–2.25rem`; 43px+ → `2.5rem+`.
- [ ] Rebalance line-heights on the smallest labels (`.nav-label`, `.tiny-eyebrow`, `.eyebrow`, `.stat-label`, `.badge`, `.photo-tag`, `.technique-meta`) so the larger minimum size does not crowd the layout.
- [ ] Normalize heading sizes so display headings use the display scale consistently (`.page-heading h1`, `.hero-content h2`, `.academy-banner h2`, `.event-card h3`, `.stat-number strong`, `.activity-number strong`).
- [ ] Remove `font-size` overrides that exist only to undo another size in the responsive blocks; rely on the token scale instead.
- [ ] **Gate:** `grep -nE "font-size:\s*[0-9.]+px" src/styles.css` returns no matches; `grep -nE "font-size:\s*0\.[0-6][0-9]*rem" src/styles.css` returns no matches (nothing below 0.75rem); `pnpm build` passes; 14px body text confirmed in DevTools at 390px.

## Phase 3: Spacing, sizing, and radii to rem

- [ ] Convert padding, margin, gap, width, height, `min-*`, `max-*`, `top/right/bottom/left`, and positional offsets to `rem` on the 0.25rem scale (4px steps). Round 7/9/11/13/17/21/23/25/31/33/35/45px to the nearest step; do not invent new values.
- [ ] Keep `1px` for borders, outlines, and hairlines, and document that exception in `docs/agents/css-conventions.md`.
- [ ] Replace remaining cardinal `px` radii with the `--radius-*` tokens.
- [ ] Delete dead declarations/duplicate blocks discovered during conversion rather than translating them.
- [ ] **Gate:** `grep -nE "(padding|margin|gap|width|height|top|left|right|bottom)(-[a-z]+)?:\s*-?[0-9.]+px" src/styles.css` returns only `1px` border/hairline exceptions; `pnpm build` passes.

## Phase 4: Mobile-first breakpoint conversion

- [ ] Rewrite the base styles as the mobile version, then add enhancements with `min-width` queries at `40rem` (640), `48rem` (768), `64rem` (1024), and `80rem` (1280). Replace all `max-width` queries.
- [ ] Merge the two separate `@media (max-width: 640px)` blocks (one near the layout rules, one at the end for technique media) into the mobile-first flow.
- [ ] Remove the `min-width: 1600px` query by folding its enhancements into the `80rem`/`96rem` step or deleting the redundant ones.
- [ ] Verify the sidebar/bottom-bar handoff, topbar, page padding, footer, and dialog sizing at each breakpoint after the inversion.
- [ ] **Gate:** `grep -nE "@media[^{]*max-width" src/styles.css` returns no matches; all 8 routes load at 390/768/1024/1440px with no horizontal scrollbar.

## Phase 5: Single-column mobile grids

- [ ] `.stats-grid`: 1 column on mobile; 4 columns from `64rem` (desktop).
- [ ] `.technique-preview-grid`: 1 column on mobile; 2 from `48rem`.
- [ ] `.library-grid`: 1 column on mobile; 2 from `40rem`, 3 from `64rem`.
- [ ] `.events-grid`: 1 column on mobile; 2 from `48rem`, 3 from `64rem` (replaces the current 3-column base).
- [ ] `.dashboard-grid`: 1 column on mobile; 2 from `64rem`.
- [ ] `.form-grid`: 1 column on mobile; 2 from `40rem` (fixes the current always-2-column forms on phones).
- [ ] `.skill-branches`: 1 column on mobile; 2 from `48rem`; adjust the connector line and `.tree-stem` for the stacked layout.
- [ ] `.video-grid`: 1 column on mobile; 2 from `40rem`.
- [ ] `.tabs-list` and `.filter-tabs`: keep the segmented/tab pattern (the only intentional multi-column control) but ensure every target is at least 2.75rem tall and wraps without overflow.
- [ ] **Gate:** no `grid-template-columns` with more than one column applies below `40rem`, except the `.tabs-list` segmented control; at 390px each route (dashboard, techniques, progress, history, game-plan, academy, events, study) shows single-column content.

## Phase 6: Native-like mobile shell (bottom tab bar)

- [ ] Add a fixed bottom tab bar rendered only below `40rem`: 5 primary destinations (`/`, `/techniques`, `/progress`, `/history`, `/game-plan`) with icon + label, and a "Más" tab that reveals `/academy` and `/events` in a small sheet.
- [ ] Mark the active destination with `aria-current="page"` and a visible accent treatment; every tab is at least `2.75rem` (44px) tall.
- [ ] Hide the sidebar below `40rem` and delete the mobile drawer state (`mobile`, `.sidebar-open`, `.mobile-scrim`) and the hamburger button; keep the sidebar and `margin-left` behavior unchanged from `40rem` up.
- [ ] Reserve space for the bar: add bottom padding to `.page-content`/`.page-footer` equal to the bar height plus `env(safe-area-inset-bottom)`, so content is never covered.
- [ ] Add safe-area insets to the bottom bar (`env(safe-area-inset-bottom)`) and the topbar (`env(safe-area-inset-top)`); replace `100vh` with `100dvh` where full-height behavior matters.
- [ ] Keep the mobile topbar minimal: page title/breadcrumb, notifications, and avatar — no duplicated navigation and no hamburger.
- [ ] Raise tap targets to at least `2.75rem` (44px) for icon buttons, filter chips, rating pills, and dialog close controls.
- [ ] Remove hover-only affordances on touch: ensure `.technique-card:hover` lift and `.section-link:hover` color are not the only affordance; keep focus-visible styles.
- [ ] Apply `-webkit-text-size-adjust: 100%` and `text-size-adjust: 100%` to prevent iOS text inflation; keep `touch-action: manipulation`.
- [ ] Make dialogs sheet-like on mobile: full-width, bottom-anchored or full-screen, `max-height: 100dvh`, scrollable body, sticky header/actions. Extend the existing `.technique-dialog` treatment to all dialogs.
- [ ] **Gate:** at 390px the bottom bar shows the 5 primary destinations, the active route is marked, content and footer are not covered, the sidebar/hamburger are absent, and all interactive targets measure ≥ 44px; from `40rem` (640px) up the sidebar renders exactly as before and the bottom bar is hidden; dialogs fit without clipping; Lighthouse mobile has no viewport or tap-target warnings.

## Phase 7: Class naming cleanup and consistency lock-in

- [ ] Document and apply BEM: `.block`, `.block__element`, `.block--modifier`; convert ad-hoc modifiers (`.positive`, `.selected`, `.current`, `.mastered`) to documented state classes (`.is-positive`, `.is-selected`, `.is-current`) or BEM modifiers, one convention only.
- [ ] Remove inline `style={{ height }}` chart sizing in `src/routes/index.tsx` in favor of a CSS custom property so layout stays in the stylesheet.
- [ ] Replace the remaining one-off Tailwind utilities in `src/routes/*.tsx` with semantic classes or document them as intentional utilities.
- [ ] Add a short "CSS review checklist" to `docs/agents/css-conventions.md` and point `AGENTS.md` at it.
- [ ] **Gate:** `pnpm lint`, `pnpm typecheck`, and `pnpm test` pass; no ad-hoc modifier class remains undocumented; `docs/agents/css-conventions.md` covers naming, units, breakpoints, and mobile behavior.
