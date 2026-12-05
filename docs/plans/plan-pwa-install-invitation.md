# Plan: PWA install invitation and standalone experience

## Spec

**Goal.** The app becomes an installable PWA that opens in standalone mode without browser chrome, and first-time visitors are invited to install it with an animated, lime-glow dialog that sells the "full experience". The invitation opens once per browser; dismissing it must not remove the ability to install later. Chromium gets the native install prompt, iOS gets explicit "Compartir → Añadir a pantalla de inicio" instructions, and already-installed or standalone sessions see no install UI. If the user does not install, a compact card in the dashboard page content and a persistent "Instalar app" entry in the sidebar and mobile "Más" sheet remain available.

**Current state (verified).** There is no manifest, service worker, icon set, or install UI. `src/routes/__root.tsx` owns the document head (there is no `index.html`) and currently emits only the favicon, stylesheet, fonts, viewport, title and social meta. `public/` is copied verbatim to `dist/client`, and Netlify publishes `dist/client`; the app is TanStack Start SSR with `src/server.ts` and server functions under `/_serverFn/`. The shell already has a sidebar, mobile bottom tab bar, Radix dialogs that become bottom sheets, safe-area padding and the dark/lime theme (`--background` ≈ `#0b0d0b`, `--primary` ≈ `#c2eb32`).

**Validated decisions.**

- The service worker is hand-written in `public/sw.js`. `vite-plugin-pwa` and stock Serwist do not emit `sw.js` reliably with TanStack Start's build pipeline; a custom Vite plugin is unnecessary risk for this prototype.
- "Once per browser" means one `localStorage` flag controlling the automatic first-load dialog. The sidebar/mobile "Instalar app" entry is never suppressed by that flag. The dashboard nudge has its own session-only dismissal.
- iOS has no programmatic install API, so iOS users get the manual instructions variant automatically on the first eligible visit, not a fake install button.
- Auto-open only when the app is actually installable: Chromium after `beforeinstallprompt` is captured, or iOS/iPadOS in a browser. Firefox and desktop Safari get no install affordance rather than misleading copy.
- Offline scope is deliberately minimal: `offline.html`, manifest, icons, hashed assets, fonts and YouTube thumbnails. Training data, `/_serverFn/*`, mutations and JSON are never cached; there is no offline editing or background sync.
- Icons are generated once from a source SVG with ImageMagick and committed as PNGs. Standard icons use the dark background with the lime swords mark; maskable icons use a lime full-bleed background with the dark mark and keep the mark inside the safe zone.
- Copy is Spanish and consistent with the app. No analytics, push notifications, app-store packaging, share target, or manifest screenshots.

**Assumptions.**

- `public/favicon.svg` (40×40, rounded dark square, lime crossed-swords path) is the visual source for the icon set.
- Chrome's current install criteria are manifest + HTTPS/localhost + 192/512 icons + `start_url` + `standalone` display. A service worker is still included for the offline shell but is not treated as the only install requirement.
- The install dialog may appear a second or two after hydration rather than before first paint; that is acceptable and avoids covering the initial render.
- Chrome DevTools Application panel is the verification surface. Lighthouse's dedicated PWA category was removed, so no Lighthouse PWA score is required.
- Real install behavior is verified manually in Chrome desktop/Android; Radix and unit tests cover the custom dialog fallback.

**Out of scope.** Push notifications, periodic background sync, offline editing or queued mutations, caching the training profile for read-only offline use, app-store wrappers, `share_target`, `protocol_handlers`, app shortcuts, manifest screenshots, analytics, and a redesign of the shell.

## Phase 1: Manifest, icons, metadata and offline page

- [x] Create `public/icons/icon-source.svg` (512×512, paths only) from the favicon's crossed-swords mark; export `icon-192.png`, `icon-512.png`, `icon-maskable-192.png`, `icon-maskable-512.png` and `apple-touch-icon.png` (180×180) with ImageMagick. Standard icons use `#0b0d0b` with a `#c2eb32` mark; maskable icons use a `#c2eb32` full bleed with a `#0b0d0b` mark kept within the safe zone.
- [x] Add `public/manifest.webmanifest` with `name: "The Jiu-Jitsu Backlog"`, `short_name: "JJ Backlog"`, the existing Spanish description, `lang: "es"`, `id: "/"`, `start_url: "/"`, `scope: "/"`, `display: "standalone"`, `theme_color: "#0b0d0b"`, `background_color: "#0b0d0b"`, `categories: ["sports", "health", "lifestyle"]`, and the four `any`/`maskable` icon entries.
- [x] Add `public/offline.html`: a self-contained dark page in Spanish with the app icon, a short "Sin conexión" message, and a "Reintentar" button. No external CSS, fonts or scripts.
- [x] Extend the root head in `src/routes/__root.tsx` with `rel="manifest"`, `theme-color: #0b0d0b`, `apple-touch-icon`, `mobile-web-app-capable`, `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style: black-translucent`, and `apple-mobile-web-app-title: Jiu-Jitsu Backlog`. Keep the existing viewport exactly as it is.
- [x] Add Netlify headers to `netlify.toml`: `sw.js` with `Cache-Control: public, max-age=0, must-revalidate`, and the manifest with `Content-Type: application/manifest+json` plus a short cache lifetime.
- [x] **Gate:** `pnpm build` exits 0; `dist/client` contains `manifest.webmanifest`, `offline.html` and all five PNGs; `identify` reports the expected dimensions; Chrome DevTools → Application → Manifest reports no errors and resolves every icon.

## Phase 2: Service worker and offline shell

- [x] Implement `public/sw.js` with a `CACHE_VERSION` constant, versioned shell/runtime cache names, `install` precaching only `/offline.html`, `/manifest.webmanifest` and the icon PNGs, `skipWaiting()` and `clients.claim()`.
- [x] In `activate`, delete every cache whose name is not in the current shell/runtime set, so bumping `CACHE_VERSION` removes stale HTML and assets.
- [x] In `fetch`, use network-first for navigations with cached-response then `/offline.html` fallback, cache-first for same-origin `/assets/*`, and stale-while-revalidate for icons, Google Fonts and `i.ytimg.com` thumbnails.
- [x] Explicitly return early for non-GET requests, `/_serverFn/*`, `/sw.js`, and JSON responses so profile data and mutations never enter Cache Storage.
- [x] Add `src/features/pwa/register.ts` exporting `registerServiceWorker()`; it registers `/sw.js` with `scope: "/"` and `updateViaCache: "none"`, runs immediately when `document.readyState === "complete"`, otherwise waits for `load`, and never runs during SSR.
- [x] Call `registerServiceWorker()` from the install provider's client effect (or another client-only root effect) exactly once.
- [x] **Gate:** a production build serves an activated service worker; DevTools shows the shell cache; an offline reload renders `offline.html`; `/_serverFn` responses are absent from Cache Storage; changing `CACHE_VERSION` and reactivating removes the previous caches.

## Phase 3: Install state machine

- [x] Create `src/features/pwa/types.ts` with a `BeforeInstallPromptEvent` interface (`prompt(): Promise<void>`, `userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>`) and a `Window` augmentation for `__jjbInstallPrompt`.
- [x] Add a small inline script inside the `<head>` rendered by `RootShell` in `src/routes/__root.tsx` that listens for `beforeinstallprompt`, calls `preventDefault()`, and stores the event on `window.__jjbInstallPrompt`. It must be a no-op on repeat execution.
- [x] Create `src/features/pwa/install-context.tsx` with `InstallProvider` and `useInstall()`. State: `canPrompt`, `isInstalled`, `isIOS`, `isDismissed`, `dialogOpen`, `status` (`idle | prompting | accepted | dismissed | error`), and a `ready` flag that flips after client hydration.
- [x] On mount, read the stored deferred event, attach fresh `beforeinstallprompt`/`appinstalled` listeners, and detect standalone with `matchMedia("(display-mode: standalone)")` plus `navigator.standalone`.
- [x] Detect iOS/iPadOS robustly (`/iPad|iPhone|iPod/` or `platform === "MacIntel"` with `maxTouchPoints > 1`), and treat it as installable-via-instructions when not standalone.
- [x] Persist only the automatic-invite dismissal in `localStorage` under `jjb.install.auto-dismissed`; guard every read/write in try/catch. Do not persist the dashboard nudge dismissal.
- [x] Implement `promptInstall()` (call `prompt()`, await `userChoice`, clear the deferred event, set `accepted` or `dismissed`), `dismissAutoInvite()`, `openDialog()`, and `closeDialog()`. Acceptance must set `isInstalled` immediately.
- [x] Add `src/features/pwa/__tests__/install-context.test.tsx` covering event capture and `preventDefault`, accepted and dismissed outcomes, `appinstalled`, standalone detection, stored dismissal, iOS detection, and the unsupported-browser state. Re-mock `matchMedia` and clear `localStorage` between tests.
- [x] **Gate:** `pnpm test`, `pnpm typecheck` and `pnpm lint` pass; a simulated `beforeinstallprompt` flips `canPrompt`; a stored dismissal suppresses the auto-invite after reload; no hydration warnings appear with stored state present; `useInstall()` throws outside its provider.

## Phase 4: First-load invitation dialog

- [x] Create `src/features/pwa/install-prompt.tsx` using the existing `Dialog`/`DialogContent`/`DialogTitle`/`DialogDescription` primitives, with `className="install-prompt"`. Structure: animated phone mockup containing the real app icon, eyebrow "TU TATAMI, SIEMPRE A MANO", title "Lleva tu backlog contigo", a short benefit paragraph, three chips ("Pantalla completa", "Acceso en un toque", "Sin tienda de apps"), primary "Instalar app", secondary "Ahora no", and a small note that it can be uninstalled at any time.
- [x] Chromium variant: primary calls `promptInstall()`, shows a pending state while the native prompt is open, and renders the success view ("Listo. Ya puedes abrirla desde tu inicio.") after acceptance before closing.
- [x] iOS variant: primary is "Ver cómo instalar"; it reveals two numbered steps with Share and Add-to-Home-Screen icons and the text "Toca Compartir" / "Añadir a pantalla de inicio". No install button is shown because Safari cannot trigger it.
- [x] Auto-open in `InstallProvider` after a ~900 ms delay when `ready && !isInstalled && !isDismissed && (canPrompt || isIOS)`, once per mount, and skip the client-only `/study` route. Do not auto-open over an already open Radix dialog; retry once after it closes.
- [x] Mount `InstallProvider` plus `InstallPrompt` at root level in `src/routes/__root.tsx` so the invitation also works outside `AppShell`. Keep `TrainingProvider`/`AppShell` order unchanged.
- [x] Add `.install-prompt`, `.install-prompt__phone`, `.install-prompt__screen`, `.install-prompt__icon`, `.install-prompt__glow`, `.install-prompt__benefits`, `.install-prompt__steps`, `.install-prompt__actions` and `.install-prompt__success` to `src/styles.css` following `docs/agents/css-conventions.md`: `rem` units, BEM, 44 px targets, mobile bottom-sheet base and desktop-centered override from `40rem`. Add lime-glow/float/sheen keyframes scoped to these classes and disable them under `prefers-reduced-motion: reduce`.
- [x] **Gate:** in a fresh Chrome profile the dialog appears once; "Instalar app" opens the native prompt; accepting shows the success state and removes every install affordance; "Ahora no" closes it and persists across reloads; iOS shows the two-step instructions; reduced motion shows no animation; standalone mode never opens it; `pnpm typecheck` and `pnpm lint` exit 0.

## Phase 5: Dashboard nudge and persistent install entries

- [x] Create `src/features/pwa/install-nudge.tsx`: a compact semantic card with the app icon, title "Entrena sin distracciones", one line of copy, an "Instalar" button that calls `openDialog()`, and a close button that hides the card for the current session only.
- [x] Render `<InstallNudge />` in `src/routes/index.tsx` inside the dashboard `page-content`, directly after the hero section and before the stats grid.
- [x] In `src/features/training/shell.tsx`, add an "Instalar app" action below "Ayuda y feedback" in the sidebar and an "Instalar app" item in the mobile `mobile-tabbar__sheet` list. Both use the `Download` lucide icon and call `openDialog()`.
- [x] Visibility rules: the nudge and both entries render only when `ready && !isInstalled && (canPrompt || isIOS)`. The sidebar/mobile entry ignores the automatic-invite dismissal; only the nudge has a session dismissal.
- [x] Add `.install-nudge`, `.install-nudge__icon`, `.install-nudge__copy`, `.install-nudge__actions` and `.install-nudge__dismiss` to `src/styles.css`; single-column mobile layout, inline row from `40rem`, `rem` spacing and 44 px controls.
- [x] **Gate:** after dismissing the first-load dialog, the dashboard nudge and the sidebar/mobile entry still open it; the nudge close hides only the card until reload; in standalone mode and in unsupported browsers no install UI renders; the dashboard at 390 px has no horizontal overflow; `pnpm test` and `pnpm typecheck` pass.

## Phase 6: Documentation and end-to-end verification

- [x] Add `docs/agents/pwa.md` documenting: why the service worker is hand-written, the cache-version bump rule, the `/_serverFn`/JSON/no-GET exclusions, the icon-generation command and source file, the install-state keys, and the iOS limitation. Link it from the prototype-architecture section of `AGENTS.md`.
- [x] Add a short PWA sentence to `README.md` describing installability/standalone mode without claiming offline editing.
- [x] Run `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`.
- [x] Verify Chrome desktop end to end in a fresh profile (manifest, SW, custom dialog, native prompt, standalone window, no install UI after install), and repeat the install check on Android Chrome if a device is available.
- [x] Verify offline navigation after one online visit, the iOS instructions layout, and that Firefox/Safari desktop show no install affordance.
- [x] Check the dialog and nudge at 390 px, 768 px, 1024 px and 1440 px with reduced motion enabled; confirm no horizontal scroll and 44 px targets.
- [x] **Gate:** all four commands exit 0; Chrome installs and launches standalone; offline reload serves the fallback; iOS shows actionable instructions; unsupported browsers show no install UI; all four widths are free of overflow and animation respects reduced motion.
