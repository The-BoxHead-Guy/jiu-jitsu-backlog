# Plan: Trim unused UI and dependencies

## Spec

Remove the shadcn components and packages that are not reachable from the app. A transitive import check shows only nine UI modules are actually used: `button`, `dialog`, `input`, `label`, `separator`, `sheet`, `skeleton`, `toggle`, `tooltip`. The other 37 files in `src/components/ui/` are dead weight, and most of their Radix/package dependencies can go with them.

Assumptions:

- "Used" means reachable from a route, feature, or another used UI module; CSS-only utility packages stay.
- `zod` stays because plan 03 uses it for server-side validation.
- Removing files is preferable to keeping a component library for future use; anything deleted can be restored from git.

Out of scope: restyling used components, changing Tailwind tokens, or removing dependencies that are still referenced by config/CSS.

## Phase 1: Confirm reachability

- [ ] Re-run a transitive import check from all `src/**/*.{ts,tsx}` files into `src/components/ui/`.
- [ ] Confirm the reachable set is exactly the nine modules above; investigate any new import before deleting anything.
- [ ] For each npm package, check both `src` imports and config/CSS usage (`styles.css` uses `tw-animate-css`).
- [ ] **Gate:** the reachable list and the dependency candidate list are recorded in the task before any deletion.

## Phase 2: Delete dead components

- [ ] Delete these 37 files from `src/components/ui/`:
  `accordion`, `alert`, `alert-dialog`, `aspect-ratio`, `avatar`, `badge`, `breadcrumb`, `calendar`, `card`, `carousel`, `chart`, `checkbox`, `collapsible`, `command`, `context-menu`, `drawer`, `dropdown-menu`, `form`, `hover-card`, `input-otp`, `menubar`, `navigation-menu`, `pagination`, `popover`, `progress`, `radio-group`, `resizable`, `scroll-area`, `select`, `sidebar`, `slider`, `sonner`, `switch`, `table`, `tabs`, `textarea`, `toggle-group`.
- [ ] Run `pnpm build` after deleting only the files to catch any missed import.
- [ ] **Gate:** `pnpm build` exits 0 with the nine UI modules untouched.

## Phase 3: Prune dependencies

- [ ] Remove unused Radix packages: accordion, alert-dialog, aspect-ratio, avatar, checkbox, collapsible, context-menu, dropdown-menu, hover-card, menubar, navigation-menu, popover, progress, radio-group, scroll-area, select, slider, switch, tabs, toggle-group.
- [ ] Remove non-Radix packages that only dead components used: `cmdk`, `vaul`, `input-otp`, `embla-carousel-react`, `react-day-picker`, `react-hook-form`, `@hookform/resolvers`, `recharts`, `react-resizable-panels`, `sonner`, `date-fns`.
- [ ] Keep `@radix-ui/react-dialog`, `react-label`, `react-separator`, `react-slot`, `react-toggle`, `react-tooltip`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `tw-animate-css`, and `zod`.
- [ ] Run `pnpm install` to update `pnpm-lock.yaml`, then confirm no removed package still resolves.
- [ ] Record the before/after `node_modules` size or `dist` size in the commit message.
- [ ] **Gate:** `pnpm build`, `pnpm test` and `pnpm lint` pass, and `git grep -E "components/ui/(accordion|alert|avatar|card|select|table|tabs|textarea|sonner)" src` returns nothing.
