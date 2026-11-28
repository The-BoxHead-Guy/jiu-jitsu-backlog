# Plan: SEO-friendly by default (metadata, sitemap, structured data)

## Spec

**Goal.** Every route emits a complete, correct HTML head by default — unique title/description, absolute canonical, Open Graph/Twitter tags, a preview image, an explicit robots directive, and (where appropriate) JSON-LD — and the site exposes a `robots.txt` and `sitemap.xml` that agree with those per-page decisions. Adding a new route later must inherit sane defaults from one helper instead of hand-writing tags.

**Current state (verified).** TanStack Start SSR is already on for all routes except `/study` (`ssr: false`). All 8 routes use `pageHead()` from `src/features/training/meta.ts`, but it only emits `title`, `description`, `og:title`, `og:description`, `og:type`, `twitter:card`. There is no canonical, `og:url`, `og:site_name`, `og:locale`, per-page `og:image` (except `/`), robots directive, JSON-LD, sitemap, or site-URL config. `public/robots.txt` is static and lists no sitemap. `src/routes/index.tsx` calls `pageHead()` twice to add an image. Root `<html lang="es">` is correct. Production output is `dist/client` + `dist/server` with no prerendered HTML.

**Route index policy (confirmed).** There is no auth; this is a public MVP in progress. Personalized or not-yet-public pages stay `noindex` until the MVP is ready. Pages:

| Route | File | Indexable | Rationale |
| --- | --- | --- | --- |
| `/` | `src/routes/index.tsx` | yes | landing page, carries WebSite/Organization JSON-LD |
| `/techniques` | `src/routes/techniques.tsx` | yes | browsable technique library |
| `/progress` | `src/routes/progress.tsx` | yes | skill-tree content |
| `/events` | `src/routes/events.tsx` | yes | events listing |
| `/academy` | `src/routes/academy.tsx` | yes | academy roster |
| `/history` | `src/routes/history.tsx` | no | personal training log; `noindex` for the MVP, revisit later |
| `/game-plan` | `src/routes/game-plan.tsx` | no | personal game plan editor; `noindex` for the MVP, revisit later |
| `/study` | `src/routes/study.tsx` | no | `ssr: false`; crawlers get no meaningful body (and MVP) |
| any 404 | — | no | via `X-Robots-Tag` |

**Assumptions.**
- The site is intended to be publicly indexed (not a private prototype); if it should stay private, invert the policy table and add `Disallow: /` — the implementation is the same, only the table changes.
- **The production origin is not defined yet — this is a blocking prerequisite (Phase 0).** A temporary Netlify placeholder (`*.netlify.app`) may host the MVP, but it must never ship as the canonical origin: canonicals, `og:url`, and `sitemap.xml` require the final domain.
- Content stays Spanish; `<html lang="es">` and `og:locale=es_ES`.
- Route files were already renamed to English URLs (commit `3d7afd1`); this plan treats those paths as current and does not rename anything further.
- The app has no dynamic/param routes and no loader-driven content, so metadata can be static per route.

**Out of scope.** Rewriting copy or fixing the hardcoded dashboard date; i18n/hreflang; Article/Event rich-result schemas for fictional data; analytics; broader Core Web Vitals work beyond font hints; changing hosting or adding a CMS.

## Phase 0: Blocking prerequisite — canonical origin

Execution stops here until this phase passes. The domain has not been defined yet, and the MVP may temporarily live on a Netlify placeholder.

- [ ] Obtain the final canonical domain and record it as `VITE_SITE_URL` (deployment environment variables plus local `.env`). The temporary `*.netlify.app` host may be used to preview the MVP but must not be used for canonicals, `og:url`, or the sitemap.
- [ ] If the domain is still unresolved when execution is requested, stop and report the plan as blocked instead of shipping placeholder canonicals.
- [ ] **Gate:** `VITE_SITE_URL` is set to a real, owned, HTTPS origin (not `*.netlify.app`, not `localhost`) and is written down in the repo's environment documentation.

## Phase 1: Site config and default metadata contract

- [ ] Add `src/lib/site.ts` exporting `SITE_URL` (from `import.meta.env.VITE_SITE_URL`, trailing slash stripped), `SITE_NAME = "The Jiu-Jitsu Backlog"`, `DEFAULT_OG_IMAGE = \`${SITE_URL}/og-default.png\``, and the `PAGE_INDEX_POLICY` table from the spec keyed by pathname (`indexable`, `changefreq`, `priority`). Use `http://localhost:3000` only as the dev fallback and fail the production build if `VITE_SITE_URL` is missing.
- [ ] Add `.env.example` documenting `VITE_SITE_URL`, and update `README.md` with the SEO contract (what `pageHead` emits, how to mark a route noindex, where the policy table lives).
- [ ] Create `public/og-default.png` (1200×630, brand-consistent, derived from the existing dojo image) and keep the source path documented in the README.
- [ ] Rewrite `pageHead` in `src/features/training/meta.ts` to accept the head context (`head: (ctx) => pageHead(ctx, title, description, options?)`), deriving the path from `ctx.matches.at(-1)?.pathname`, and emitting: `title`, `description`, `link rel=canonical` (`${SITE_URL}${path}`), `og:title`, `og:description`, `og:type=website`, `og:url`, `og:site_name`, `og:locale=es_ES`, `og:image` + `og:image:width/height/alt`, `twitter:card=summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image`, and `robots` (`index, follow` by default; `noindex, nofollow` when the policy says so or `options.noindex` is set).
- [ ] Let `pageHead` accept `scripts` in `options` (passthrough for JSON-LD) and a `title` suffix override for the homepage, so route files never repeat calls.
- [ ] Remove the duplicated `pageHead(...)` spread in `src/routes/index.tsx` and pass the dojo image only as `options.image`.
- [ ] Add `src/lib/site.test.ts` covering: absolute canonical, no trailing slash except `/`, absolute image URL, `index, follow` vs `noindex, nofollow`, and that the emitted meta set contains no duplicate title tags.
- [ ] **Gate:** `pnpm test` passes, including the new `site.test.ts`, and `pnpm lint` is clean.

## Phase 2: Apply the contract to every route

- [ ] Update every route `head` to the new `(ctx) => pageHead(ctx, ...)` signature with a specific title/description: `/`, `/techniques`, `/progress`, `/events`, `/academy`, `/history`, `/game-plan`, `/study`.
- [ ] Mark `/history`, `/game-plan`, and `/study` `noindex` through the policy table (not ad-hoc flags in route files), and give `/` an explicit image override plus `og:type` appropriate to a landing page.
- [ ] Remove the root-level `og:title`/`og:description`/`twitter:card` duplicates in `src/routes/__root.tsx` that would compete with route tags, keeping only charset, viewport, and icons; keep root `title`/description as the fallback for unmatched routes.
- [ ] Add `X-Robots-Tag: noindex` to 404 responses in `src/start.ts` request middleware (detect `response.status === 404`), so the 404 page is never indexed and does not need a head hack.
- [ ] Add `preconnect` for `fonts.googleapis.com` and `fonts.gstatic.com` (crossorigin) in the root head, alongside the existing font stylesheet.
- [ ] Verify canonical derivation against the actual matched pathname for a search-param URL (e.g. `/techniques?q=triangulo` must canonicalize to `/techniques`, not include the query).
- [ ] **Gate:** `pnpm build` succeeds; `pnpm preview` serves every route; for each of the 8 routes `curl -s <url>` shows exactly one `<title>`, one `rel="canonical"` matching the route, `og:url`, `og:image`, and the expected `robots` value (`noindex` on the three private routes). `curl -sI <unknown-path>` returns 404 with `X-Robots-Tag: noindex`.

## Phase 3: robots.txt and sitemap.xml from the same source of truth

- [ ] Delete `public/robots.txt` and add `src/routes/robots[.]txt.ts` with a `server.handlers.GET` that returns `text/plain` rules from `SITE_URL`/`PAGE_INDEX_POLICY`, including `Sitemap: ${SITE_URL}/sitemap.xml` and the existing per-bot `Allow` entries.
- [ ] Enable the built-in sitemap generation in `vite.config.ts` (`tanstackStart({ sitemap: { enabled: true, host: <SITE_URL> } })`), passing the same `VITE_SITE_URL` value from Phase 0 — never the Netlify preview host; if the plugin cannot express the exclusions through `pages: [{ path, sitemap: { exclude: true } }]`, fall back to a `/sitemap[.]xml.ts` server route generated from `PAGE_INDEX_POLICY` and record that decision in the README. Do not maintain two divergent path lists.
- [ ] Set `changefreq`/`priority` per route from `PAGE_INDEX_POLICY` rather than hardcoding values in the config.
- [ ] Ensure `/study` (client-only) and the noindex routes are excluded, and that the sitemap contains only absolute URLs on `SITE_URL`.
- [ ] **Gate:** after `pnpm build`, `dist/client/sitemap.xml` exists (or `/sitemap.xml` responds 200 with `application/xml` in preview), contains exactly the six indexable paths and nothing else, and `/robots.txt` in preview includes the absolute `Sitemap:` line.

## Phase 4: Structured data

- [ ] Add JSON-LD builders in `src/lib/seo-jsonld.ts`: `webSiteSchema()` (WebSite with `url`, `name`, `inLanguage: "es"`), `organizationSchema()` (Organization with `name`, `url`, `logo`), and `breadcrumbSchema(items)`.
- [ ] Emit WebSite + Organization on `/` and BreadcrumbList on every indexable subroute via `pageHead`'s `scripts` option; do not emit Event/Article schema for the fictional records.
- [ ] Add `src/lib/seo-jsonld.test.ts` asserting the objects are valid JSON, use absolute URLs, and carry the expected `@type`.
- [ ] **Gate:** `curl -s <preview>/` shows a single `application/ld+json` block parsing as valid JSON containing `WebSite` and `Organization`; each indexable subroute shows a `BreadcrumbList` whose last item matches its canonical.

## Phase 5: Prerender indexable pages, then audit

- [ ] Extend `vite.config.ts` with `prerender: { enabled: true, routes: <six indexable paths>, crawlLinks: false }` so those pages ship as static HTML while private routes stay SSR-only; leave `/study` out because it is `ssr: false`.
- [ ] Confirm prerendered HTML contains the full head (title, canonical, OG, robots, JSON-LD) and the rendered body content, not just the shell.
- [ ] Add a short "SEO checklist for new routes" section to `AGENTS.md` pointing at `src/lib/site.ts` and `pageHead`, so future pages default to indexable-with-metadata unless added to the policy table.
- [ ] Run a final audit across all routes: unique titles and descriptions, canonical matches the served URL (no query, no trailing slash), every page has an image, robots matches the policy table, no duplicate meta tags, `<html lang="es">`, and sitemap/robots agree with the policy.
- [ ] **Gate:** `pnpm build`, `pnpm test`, and `pnpm lint` all pass; `dist/client` contains prerendered HTML for the six indexable routes; a scripted crawl of all 8 routes plus `/sitemap.xml`, `/robots.txt`, and a 404 passes every check in the audit task without manual exceptions.
