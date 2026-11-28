# Plan: Replace Sonner with Ding toasts

## Spec

Replace the never-mounted Sonner toast layer with Ding (`@yusufceng1z/ding-react`) and use it for the state changes that currently give no feedback: recording a session, reviewing a technique, joining/leaving an event, and copying event details. When this is done, one `<Toaster />` is mounted at the app root, styled from the existing design tokens (6px radius, dark surface), all confirmations go through a single `toast` import, and `sonner` is no longer installed or present in `src/`.

Assumptions:

- The repo is consolidating on pnpm (`docs/plans/mvp-deploy/01-pnpm-consolidation.md`), so install commands below use `pnpm`. If that plan has not run yet, the equivalent Bun commands apply until it does — pick one lockfile and stick to it for this change.
- The app is dark-only: `__root.tsx` hardcodes `<html lang="es" className="dark">` and there is no theme switcher. Ding's `light-dark()` defaults follow the operating system, so the toaster must be given `theme="dark"` explicitly. Adding a theme switcher is out of scope.
- `toast.configure` is module-global state, not React state, so it is called once from an effect in `__root.tsx`, never during render.
- Copy stays Spanish, matching the rest of the UI; identifiers and code stay English.
- Undo is included only where the store already supports reversal (`toggleEvent`). Undoing a technique review would need a new decrementing store action, which is out of scope here.
- Notifications remain session-only and informational. Nothing is persisted, queued across reloads, or sent to a service.

Out of scope: sound, custom icons, custom springs, `held: 'queue'`/`'replace'` modes, a CSP nonce (the app sets no CSP today), any change to `src/features/training/data.ts`, and the 3D study route.

## Phase 1: Install and settle SSR behavior

- [ ] Install the package pinned to an exact version (`pnpm add -E @yusufceng1z/ding-react`). Do not use `^`: the library is 0.0.x and changed `dismiss`/`close` semantics between 0.0.5 and 0.0.7.
- [ ] Record the resolved version and its two runtime packages (`@yusufceng1z/ding-react` plus the core `@yusufceng1z/ding`) in the commit message.
- [ ] Temporarily render `<Toaster theme="dark" />` in `src/routes/__root.tsx` inside `RootComponent`, as a sibling after `<AppShell>`, and trigger one `toast.success` from a button.
- [ ] Run `pnpm dev`, open `/`, and check the browser console for hydration warnings caused by Ding injecting its `<style>` element during SSR.
- [ ] If a hydration warning appears, gate the toaster behind a `mounted` flag set in `useEffect` and confirm the warning is gone. If it is clean, keep the direct mount and note that in the commit message.
- [ ] Confirm `toast` is only called from event handlers/effects, never at module top level or during render.
- [ ] **Gate:** `pnpm dev` loads `/` with a visible toast and a console free of hydration and CSP errors, and the decided mount strategy (direct or `mounted`-gated) is written down.

## Phase 2: Mount, theme and style

- [ ] Keep exactly one `<Toaster position="bottom-right" theme="dark" />` in `src/routes/__root.tsx`, placed inside `TrainingProvider` and outside `<AppShell>` so it is not re-mounted per route.
- [ ] Add `toast.configure({ held: "list", labels: { region: "Notificaciones", dismiss: "Cerrar notificación" } })` in a `useEffect` in `RootComponent` (or the `Toaster` render path) so screen-reader labels are Spanish.
- [ ] Add a `:root .tst-viewport` block to `src/styles.css` mapping Ding's tokens onto the existing ones: `--tst-radius: var(--radius)`, `--tst-bg: var(--card)` (or `--popover`), `--tst-fg: var(--foreground)`, and `font-family: var(--font-sans)`.
- [ ] Map status colors to the app palette where a match exists (`--tst-error: var(--destructive)`, `--tst-warning: var(--warning)`, `--tst-info: var(--blue)`, success to the primary green) instead of Ding's defaults, which are tuned for a neutral palette.
- [ ] Verify the toast does not inherit the default 22px pill radius and that its surface matches the surrounding dialogs/cards.
- [ ] **Gate:** in the browser, a success and an error toast render dark, with a 6px radius and Manrope font, and no gap between the toast and the bottom-right screen edge differs from `--tst-pad` defaults in a way that overlaps the footer.

## Phase 3: Wire the feedback points

- [ ] In `src/features/training/store.tsx`, emit the confirmation inside the `review`, `toggleEvent` and `addSession` actions so every screen that calls them gets the same message. Keep the returned state updates unchanged.
- [ ] `review`: `toast.success("Repaso registrado", { description: <technique name>, meta: "+10 %" })`, and clamp the meta text to what actually changed when progress is already 100.
- [ ] `toggleEvent`: branch on whether the id was already joined — `toast.success("Te apuntaste al evento")` vs `toast.info("Cancelaste tu inscripción")`. Include `action: { label: "Deshacer", onClick: () => { toggleEvent(id); return { type: "info", title: "..." } } }` only if it does not recurse; otherwise skip Undo in this pass.
- [ ] `addSession`: `toast.success("Entrenamiento registrado", { description: "<title> · <duration> min" })`.
- [ ] In `src/features/training/shell.tsx` `SessionDialog.submit`, keep the existing inline success screen but stop it from being the only confirmation: either toast alongside it, or replace the `saved` screen with a toast plus `action: { label: "Ver historial" }` and close the dialog. Pick one and remove the now-dead `saved` state if replaced.
- [ ] In `src/routes/events.tsx`, replace the per-card `copied` state in `share()` with a single `toast.success("Detalles copiados", { meta: "⌘V" })` and delete the `copied` state and its label branch.
- [ ] In `src/routes/techniques.tsx`, keep the disabled `reviewed` button but let the store-level toast carry the confirmation, removing any duplicated message text.
- [ ] **Gate:** clicking review, joining an event, cancelling it, saving a session and sharing details each produce exactly one correct Spanish toast, no toast duplicates when the same action is clicked twice in a row, and `pnpm test` still passes.

## Phase 4: Remove Sonner and record the convention

- [ ] Delete `src/components/ui/sonner.tsx` and remove `sonner` with `pnpm remove sonner`.
- [ ] Update `docs/plans/mvp-deploy/06-trim-unused-ui.md` so its `sonner` deletion tasks are checked off or annotated as already handled, rather than left queued.
- [ ] Confirm nothing in `src/`, configs or CSS still references Sonner.
- [ ] Add one line to `AGENTS.md` under the prototype-architecture section stating that user-facing confirmations use `toast` from `@yusufceng1z/ding-react`, configured once in `src/routes/__root.tsx`.
- [ ] Run `pnpm build`, `pnpm test` and `pnpm lint`.
- [ ] **Gate:** `git grep -i sonner -- ':!docs' ':!pnpm-lock.yaml'` returns nothing, `pnpm build`, `pnpm test` and `pnpm lint` exit 0, and the build output shows no increase in the client bundle versus the pre-change size.
