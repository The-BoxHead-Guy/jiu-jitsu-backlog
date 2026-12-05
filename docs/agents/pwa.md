# PWA and offline shell

The app is installable as a PWA. Installed launches use `display: "standalone"` (no browser
chrome), and the service worker keeps a minimal offline shell. It does not provide offline editing
or cache training data.

## Files

- `public/manifest.webmanifest` — name, Spanish metadata, standalone display, theme colors and
  standard/maskable 192/512 icons.
- `public/sw.js` — hand-written service worker.
- `public/offline.html` — self-contained Spanish fallback page.
- `public/icons/icon-source.svg` — vector source for the icon set.
- `src/features/pwa/register.ts` — registers `/sw.js` after `load`.
- `src/features/pwa/install-context.tsx` — install state machine and auto-invitation.
- `src/features/pwa/install-prompt.tsx` — invitation dialog and iOS instructions.
- `src/features/pwa/install-nudge.tsx` — dashboard card.
- `src/routes/__root.tsx` — manifest/meta tags, pre-hydration `ScriptOnce` capture of
  `beforeinstallprompt`, provider and dialog mounting.
- `netlify.toml` — no-cache header for `sw.js` and manifest content type.

## Why the service worker is hand-written

TanStack Start's build pipeline writes hashed client assets and server bundles but does not emit an
app `sw.js` the way the generated-asset plugins expect. The offline scope is small and stable, so a
short hand-written worker in `public/` (copied verbatim to `dist/client`) is easier to audit than a
build plugin or a generated worker.

## Caching strategy

`CACHE_VERSION` names both caches (`jjb-shell-<version>`, `jjb-runtime-<version>`). The install
event precaches only `offline.html`, the manifest and the icon PNGs; navigations, hashed assets,
fonts and thumbnails fill the caches at runtime.

| Request | Strategy |
| --- | --- |
| Navigations (`request.mode === "navigate"`) | Network first; cached page, then `/offline.html` |
| Same-origin `/assets/*` | Cache first |
| Same-origin `/icons/*`, Google Fonts, `i.ytimg.com` | Stale-while-revalidate; falls back to any cache, including precached shell icons |
| Everything else | Not intercepted |

**Bump `CACHE_VERSION` whenever the precache list or a caching strategy changes.** On activation the
worker deletes every cache whose name is not in the current shell/runtime set, so stale HTML and
assets disappear without a manual cache clear.

### What is never cached

The worker returns early for non-GET requests, same-origin `/_serverFn/*`, `/sw.js`, `.json` paths,
and any response with a JSON content type. Training reads, mutations, feedback and other JSON
traffic stay network-only. There is no background sync or queued mutation: offline is a read-only
shell, not an offline editor.

## Registration

`registerServiceWorker()` runs once from the root client effect on `load` (immediately if the
document is already complete), with `scope: "/"` and `updateViaCache: "none"`. It is a no-op during
SSR. `netlify.toml` serves `sw.js` with
`Cache-Control: public, max-age=0, must-revalidate` so a deploy is picked up on the next visit.

## Install state and storage

- `window.__jjbInstallPrompt` — the deferred `beforeinstallprompt` event. Captured before hydration
  by a `ScriptOnce` in the root document head (with `preventDefault()`) and by the provider. It is
  ephemeral and cleared after the native prompt is consumed.
- `jjb.install.auto-dismissed` — the **only** persisted install key. Set to `"1"` when the user
  chooses "Ahora no" in the automatic invitation, so the auto-open does not return in that browser.
- Dashboard nudge dismissal — React state only. It lasts for the current session and resets on a
  full reload.
- `InstallProvider` also tracks `canPrompt`, `isInstalled`, `isIOS`, `dialogOpen`, `status` and a
  `ready` hydration flag.

The auto-invitation opens after about 900 ms only when the app is ready, not installed, not
dismissed, and either Chromium captured `beforeinstallprompt` or iOS/iPadOS is detected. It opens
once per mount, skips `/study`, and waits for another open dialog to close before retrying.

Accepting the native prompt sets `isInstalled` immediately, so the nudge, sidebar entry and mobile
"Más" entry disappear without waiting for the `appinstalled` event. Standalone/installed sessions
and unsupported browsers (Firefox, desktop Safari) render no install UI.

## iOS limitation

iOS has no programmatic install API. Safari users get a manual variant: "Ver cómo instalar"
reveals two steps — tap Compartir and choose "Añadir a pantalla de inicio". No fake install button
is shown. iPadOS is detected through the desktop `MacIntel` platform plus touch points.

## Icons

The source is `public/icons/icon-source.svg`, derived from the favicon's crossed-swords mark.
Standard icons are a lime mark on the dark background; maskable icons invert that (dark mark on a
lime full bleed) and keep the mark inside the safe zone. Regenerate from `public/icons/`:

```sh
# Standard: lime mark on dark background
magick -background "#0b0d0b" -density 384 icon-source.svg \
  -resize 300x300 -gravity center -extent 512x512 -alpha remove icon-512.png
magick icon-512.png -resize 192x192 icon-192.png
magick icon-512.png -resize 180x180 apple-touch-icon.png

# Maskable: dark mark on lime background, inside the safe zone
sed 's/#c2eb32/#0b0d0b/' icon-source.svg > /tmp/icon-maskable-source.svg
magick -background "#c2eb32" -density 384 /tmp/icon-maskable-source.svg \
  -resize 300x300 -gravity center -extent 512x512 -alpha remove icon-maskable-512.png
magick icon-maskable-512.png -resize 192x192 icon-maskable-192.png
```

The 300×300 mark inside the 512×512 canvas leaves room for Android's maskable safe zone.

## Verification

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

For a manual check, run `pnpm build && pnpm preview`, open the production URL and confirm the
manifest resolves all icons, the service worker is activated, and the shell cache contains the
precache entries but no `_serverFn`/JSON requests. Visit a page, go offline and reload: a cached
page still renders, while an uncached route falls back to `offline.html`.
