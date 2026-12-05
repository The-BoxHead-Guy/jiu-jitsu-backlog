# CSS conventions

`src/styles.css` is the single stylesheet for the prototype. These rules keep it
readable and keep every screen usable on a phone.

## Units

- Use `rem` for every length: type, spacing, width, height, radii, offsets.
- The only allowed `px` values are `1px` borders, outlines, hairlines and
  `aspect-ratio` helpers. Nothing else.
- Never set a root font size. `html` stays at `100%` so browser text zoom works.
- Body copy is `0.875rem` (14px) with `line-height: 1.5`.
- Use `100dvh` instead of `100vh`, and account for `env(safe-area-inset-*)` on
  fixed top/bottom chrome.

## Type scale

Use the Tailwind-derived scale, expressed in `rem`:

| Token       | Size       |
| ----------- | ---------- |
| `text-xs`   | `0.75rem`  |
| `text-sm`   | `0.875rem` |
| `text-base` | `1rem`     |
| `text-lg`   | `1.125rem` |
| `text-xl`   | `1.25rem`  |
| `text-2xl`  | `1.5rem`   |
| `text-3xl`  | `1.875rem` |
| `text-4xl`  | `2.25rem`  |
| `text-5xl`  | `3rem`     |

Never go below `0.75rem`. Do not add a custom scale: pick the nearest token.
Uppercase eyebrow/badge labels may stay at `0.75rem` but need enough
`line-height` (≥ 1.2) and letter spacing to stay legible.

## Spacing

Use a 4px (0.25rem) step: `0.25`, `0.5`, `0.75`, `1`, `1.25`, `1.5`, `2`, …
Round odd values to the nearest step instead of inventing new ones.

## Radii

Radii come from the theme tokens: `--radius-sm` (0.25rem), `--radius-md`
(0.375rem), `--radius-lg` (0.5rem), `--radius-xl` (0.5rem). Do not hard-code a
radius. The only exceptions are `border-radius: 0` for a deliberately square
element and `border-radius: 50%` for an exact circle.

## Breakpoints and mobile-first CSS

Write the base rules for the smallest screen, then add `min-width` queries:

| Breakpoint | Width   | Meaning                    |
| ---------- | ------- | -------------------------- |
| base       | < 40rem | phone                      |
| `40rem`    | 640px   | large phone / small tablet |
| `48rem`    | 768px   | tablet                     |
| `64rem`    | 1024px  | laptop                     |
| `80rem`    | 1280px  | desktop                    |

- Do not use `max-width` queries. Replace them with a `min-width` override.
- Grids start as one column. Add columns only at a breakpoint:
  `.stats-grid` 1 → 2 (40rem) → 4 (64rem), `.library-grid` and `.events-grid`
  1 → 2 (40rem) → 3 (64rem), `.technique-preview-grid`, `.video-grid`,
  `.dashboard-grid` and `.skill-branches` 1 → 2 (40–64rem), `.form-grid` 1 → 2
  (40rem).
- The only exception is segmented controls (`.tabs-list`, `.filter-tabs`), which
  may stay side by side but must keep ≥ `2.75rem` targets and wrap when needed.
- Below `40rem` the sidebar is hidden and a fixed bottom tab bar is the primary
  navigation. Keep content clear of it with bottom padding.

## Naming

- Stylesheet classes are BEM-style: `block`, `block__element`,
  `block--modifier`. Examples: `.mobile-tabbar`, `.mobile-tabbar__item`,
  `.technique-card`.
- State is a single documented convention: the `is-` prefix, applied directly to
  the block or element. Use `.is-active`, `.is-selected`, `.is-current`,
  `.is-positive`, `.is-mastered`, `.is-waiting`, `.is-practice`, `.is-locked`,
  `.is-editing`.
- Do not use bare ad-hoc words such as `selected`, `current`, `mastered`,
  `waiting`, `positive`. Add any new state class here before using it.
- Colour variants that are not states use a BEM modifier, not `is-`: for example
  `.belt-mark--white`, `.belt-mark--blue`, `.belt-mark--purple`.
- Class names are English, even when the visible copy is Spanish.
- Semantic classes are the default in `src/styles.css`. Tailwind utilities are
  fine for layout and typography in route markup, and shadcn components ship
  with them; prefer a semantic class for anything reused or stateful.
- Inline `style` is only for data-driven values that cannot be expressed in CSS
  (for example a progress bar width). Pass them as a CSS custom property, not as
  a layout property: `style={{ "--bar-height": "42%" }}`.

## Native behavior checklist

- Keep the viewport meta at `width=device-width, initial-scale=1`; never disable
  zoom.
- Keep `-webkit-text-size-adjust: 100%` on `html`.
- Interactive controls are at least `2.75rem` (44px) in both dimensions on
  touch, including icon buttons, filter chips, rating pills and dialog close.
- Do not rely on hover. Hover-only affordances must also work with focus, and
  `:focus-visible` outlines stay visible.
- Dialogs are sheet-like on phones: `max-height: 100dvh`, scrollable body,
  sticky header, actions reachable without scrolling the whole page.
- Test every route at 390px, 768px, 1024px and 1440px and confirm there is no
  horizontal scrolling.

## CSS review checklist

Before committing a style change:

- [ ] All lengths are `rem`; only 1px borders/hairlines remain in `px`.
- [ ] No font size below `0.75rem` and no custom type scale.
- [ ] Spacing and radii use the documented steps/tokens.
- [ ] Mobile is the base; new rules use `min-width` queries, never `max-width`.
- [ ] Grids are single-column below `40rem` (except segmented controls).
- [ ] New classes follow BEM and state uses the `is-` prefix.
- [ ] No new ad-hoc modifier words or one-off Tailwind utilities.
- [ ] Tap targets are ≥ `2.75rem`; focus-visible is intact; no hover-only action.
- [ ] Checked at 390px, 768px, 1024px and 1440px with no horizontal scroll.
