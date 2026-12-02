# Plan: YouTube videos for techniques

## Spec

**Goal.** A user of the anonymous profile can create a technique, attach one or more YouTube videos to it by pasting a link, and see the real video thumbnail and cached title wherever the technique appears. The technique list gets a "Nueva técnica" entry point; the detail dialog lists every linked video and plays it in an embedded `youtube-nocookie.com` player; existing techniques can be edited and deleted. The stale `dojo-training.asset.json` (which points at a non-existent `/__l5e/...` URL) is removed: a technique with no video renders an icon tile, never a broken image.

**Validated decisions.**
- Creation is a dialog opened from the `/techniques` heading, with two Radix tabs ("Datos" / "Videos"). This restores the shadcn `tabs.tsx` component deleted in `1e80d19` and adds `@radix-ui/react-tabs`.
- Videos are a list, appended in insertion order. There is **no** reorder or "make cover" UI: the first video is the cover everywhere, and removing it promotes the next one. Max 10 videos per technique, deduped by video ID.
- A video stores only `{ id, title }`. The thumbnail is `https://i.ytimg.com/vi_webp/<id>/hqdefault.webp`, which YouTube exposes for every processed video; 16:9 containers crop its 4:3 bars. Thumbnails are hotlinked from `i.ytimg.com`; no proxy and no runtime fallback.
- Titles are fetched server-side at save time via YouTube oEmbed for videos whose stored title is empty or `"Video de YouTube"`. A failed fetch never blocks the save; that video keeps an empty title and is retried on the next edit save.
- Edit covers metadata and media only; `status`, `progress` and `sessions` stay owned by the review flow. Deletion is confirmed by a second view inside the same dialog (no `window.confirm`, no nested dialog). New techniques append to the end of the list.
- `trainingStateSchema` stays at `version: 1`: `videos` is added with a zod default of `[]`, so every saved profile remains valid. `knownTechniqueIds` stops whitelisting technique IDs (event IDs keep their whitelist).
- The `/progress` skill tree resolves techniques by real ID (`[[3,5,2],[4,1,6]]` preserves today's visual mapping) and hides deleted nodes.
- The README loses its absolute "no third-party tracking" claim; no consent gate or privacy copy is added in this MVP.
- Technique dialogs are 42rem wide on desktop and occupy the full viewport below 640px.

**Assumptions.** UI copy is Spanish. There are no roles or accounts. `sessions[].techniques` stores names, so edits/deletes never cascade into history. YouTube IDs are the standard 11 characters (`[A-Za-z0-9_-]{11}`). The oEmbed call is bounded at 5 s and receives a reconstructed `youtube.com/watch?v=<id>` URL, never the raw user input (SSRF-safe). No CSP exists today, so `img-src i.ytimg.com` and `frame-src youtube-nocookie.com` are not required yet.

**Out of scope.** Channel/duration metadata, manual thumbnail uploads, drag-and-drop ordering, bulk import, server-side thumbnail caching, consent/CSP, editing `status`/`progress`/`sessions`, reordering the technique list, and undo.

## Phase 1: Data model and pure YouTube helpers

- [x] In `src/features/training/data.ts`, add `export type TechniqueVideo = { id: string; title: string }` and add `videos: TechniqueVideo[]` to `Technique`; add `videos: []` to each of the six seeded techniques.
- [x] In the same file, export `TechniqueDraft = Pick<Technique, "name" | "category" | "position" | "status" | "description" | "steps" | "videos">` and `TechniqueEdit = Omit<TechniqueDraft, "status">`.
- [x] In `src/features/training/repository.ts`, add `techniqueVideoSchema` (`id` matches `/^[A-Za-z0-9_-]{11}$/`, `title` trimmed max 200 with `.default("")`) and add `videos: z.array(techniqueVideoSchema).max(10).default([])` to `techniqueSchema`; keep `version: z.literal(1)`.
- [x] Update `cloneTechnique` to copy the `videos` array (`videos: technique.videos.map((video) => ({ ...video }))`) so seeded state is not shared by reference.
- [x] Create `src/lib/youtube.ts` with `YOUTUBE_ID_PATTERN`, `parseYouTubeVideoId(input): string | null` (accepts `watch?v=`, `youtu.be/`, `/shorts/`, `/embed/`, `/live/`, `/v/`, `music.youtube.com`, `m.` and `www.` hosts, extra query params, and a bare 11-char ID; rejects every other host), `youTubeThumbnailUrl(id, variant)`, `youTubeWatchUrl(id)` and `youTubeEmbedUrl(id)` (`youtube-nocookie.com`).
- [x] Add `src/lib/youtube.test.ts` covering every accepted URL shape, query strings, a bare ID, non-YouTube hosts, wrong-length IDs, and the three thumbnail variants plus the embed URL.
- [x] Add `src/features/training/repository.test.ts` proving that a legacy payload without `videos` parses and yields `[]`, that more than 10 videos fails, and that an invalid video ID fails.
- [x] **Gate:** `pnpm test` passes including the two new test files, and `pnpm typecheck` exits 0.

## Phase 2: Server-side title enrichment

- [x] Create `src/lib/youtube-title.ts` exporting `fetchYouTubeTitle(videoId, fetchImpl = fetch): Promise<{ ok: true; title: string } | { ok: false; error: string }>`; it builds `https://www.youtube.com/oembed` with `url=https://www.youtube.com/watch?v=<id>&format=json`, aborts after 5 s, accepts only a non-empty string title trimmed to 200 chars, and returns `not_found`, `no_title` or `fetch_failed` without throwing.
- [x] Create `src/features/training/video-fns.ts` with `fetchVideoTitle`, a `createServerFn({ method: "POST" })` whose validator is `z.object({ videoId: z.string().regex(YOUTUBE_ID_PATTERN) })` and whose handler delegates to `fetchYouTubeTitle`; it must never accept or fetch a raw URL.
- [x] Add `src/lib/youtube-title.test.ts` with a mocked `fetchImpl`: success, 400, network rejection, non-JSON body, and a body without `title`.
- [x] In `src/features/training/training-fns.ts`, delete `knownTechniqueIds` and the technique branch of `hasKnownIds` (rename it to `hasKnownEventIds`); the save handler must still reject unknown `joined` event IDs.
- [x] **Gate:** `pnpm test` passes the mocked-fetch suite, and a save with a newly created technique ID returns `{ ok: true }` instead of `invalid_ids`.

## Phase 3: Store actions

- [x] In `src/features/training/store.tsx`, add `createTechnique(draft: TechniqueDraft): number` (id = `Math.max(0, ...ids) + 1`, `progress: 0`, `sessions: 0`, appended to the array), `updateTechnique(id: number, edit: TechniqueEdit)` (merges only the editable fields, preserving `status`, `progress` and `sessions`) and `deleteTechnique(id: number)`, all written through the existing `commit` queue.
- [x] Extend `src/features/training/store.test.tsx` with a probe that creates a technique, asserts the persisted state contains it with `videos`, updates it, deletes it, and checks the generated ID is `max + 1`.
- [x] **Gate:** `pnpm test` passes and the persisted payload after `createTechnique` includes the new technique with its `videos` array.

## Phase 4: Creation, edit and delete UI

- [x] Restore `src/components/ui/tabs.tsx` from commit `1e80d19^` and run `pnpm add @radix-ui/react-tabs`; no other UI component is added.
- [x] Create `src/features/training/video-thumbnail.tsx` exporting `VideoThumbnail({ videoId, alt })`, which renders the always-available `vi_webp/<id>/hqdefault.webp` image inside the 16:9 container; no per-image fallback state.
- [x] Create `src/features/training/technique-form-dialog.tsx` with tabs "Datos" and "Videos": Datos holds name, category and position (free text with `datalist` suggestions from existing values), status (create mode only, default "Por aprender"), description and a steps textarea split on newlines (trimmed, empty lines dropped, max 20); Videos holds the URL input plus "Añadir video", the preview list with `VideoThumbnail`, and a "Quitar" button per item.
- [x] Enforce video rules in the form: `parseYouTubeVideoId` failure shows "Enlace de YouTube no válido", a repeated ID shows "Ese video ya está vinculado", and an 11th video shows "Máximo 10 videos por técnica"; adding clears the input. No reorder or cover control is rendered.
- [x] On submit, auto-add a non-empty pending URL first (switching to the Videos tab on failure), then enrich only videos whose title is empty or `"Video de YouTube"` with `Promise.allSettled` calls to `fetchVideoTitle`, keep the empty title on failure, and then call `createTechnique` or `updateTechnique`. Disable the submit button while pending.
- [x] In edit mode, pre-fill every field, hide the status field, and add "Eliminar técnica" which swaps the dialog body for the confirmation view ("¿Eliminar «nombre»? Se perderán sus videos.") with "Cancelar" and "Eliminar"; confirming calls `deleteTechnique` and closes the dialog.
- [x] In `src/routes/techniques.tsx`, add a "Nueva técnica" button (`Plus` icon) to `PageHeading`, extract the detail dialog into `src/features/training/technique-detail-dialog.tsx`, and wire "Editar técnica" to close the detail dialog and open the form dialog in edit mode.
- [x] Add a distinct empty state when `techniques.length === 0` ("Tu arsenal está vacío" plus a "Crear técnica" button that opens the form), keeping the current filter-empty copy when techniques exist; update the prototype notice to drop the photographs sentence.
- [x] **Gate:** in the browser, a technique can be created with zero, one and two videos; invalid, duplicate and 11th-video links show the correct Spanish error; editing preserves `progress`/`sessions`; delete requires the second confirmation; deleting every technique shows the empty state; tabs are keyboard-navigable; `pnpm lint` exits 0.

## Phase 5: Card and dialog media

- [x] Rewrite `src/features/training/technique-card.tsx` to use `VideoThumbnail` for `videos[0]`, keep the category tag and play badge over a real thumbnail, and render the muted icon tile (lucide `Video`) when there are no videos; remove the `photo` asset import and the `index` prop.
- [x] Update both call sites (`src/routes/techniques.tsx` and `src/routes/index.tsx`) to stop passing `index`, and remove the `.photo-one`, `.photo-two`, `.photo-three` rules from `src/styles.css`.
- [x] Add the video list to the detail dialog: a grid of thumbnail-and-title buttons; clicking one replaces the grid with an inline `youtube-nocookie.com/embed/<id>?autoplay=1&rel=0` iframe (accessible `title`, `allowFullScreen`, `loading="lazy"`), a "Volver a la lista" control and an "Abrir en YouTube" link; reset the player when the dialog closes or the technique changes.
- [x] Add the CSS needed for the new media states: `.technique-media-fallback`, `.video-grid`, `.video-card`, `.video-player` and `.video-empty`, matching the existing tokens, 6 px radii and the responsive rules around the current `.technique-photo` blocks.
- [x] Delete `src/assets/dojo-training.asset.json` and confirm no import remains.
- [x] **Gate:** `/` and `/techniques` show `hqdefault.webp` thumbnails for linked videos (including `C8JN6v1MT3U`, which has no maxres); a technique without videos shows the icon tile with no broken image; the dialog player loads from `youtube-nocookie.com` and "Abrir en YouTube" opens the watch URL.

## Phase 6: Progress tree, docs and full verification

- [x] In `src/routes/progress.tsx`, replace `const t = techniques[id]` with `techniques.find((technique) => technique.id === id)` and change the hardcoded list to `[[3, 5, 2], [4, 1, 6]]` so the current visual mapping is preserved; missing techniques render nothing.
- [x] Remove the "with no third-party tracking" clause from the README privacy section, leaving the rest of the statement intact.
- [x] Add one line to `AGENTS.md` under the prototype-architecture section: technique videos store the YouTube ID plus a cached title, thumbnails are derived (`maxres` → `sd` → `hq`), and titles are fetched server-side at save.
- [x] Confirm no reference to the removed asset remains: `git grep -n "dojo-training" -- src` returns nothing.
- [x] **Gate:** `pnpm test`, `pnpm lint`, `pnpm typecheck` and `pnpm build` all exit 0; the progress tree still renders the same nodes as before and hides a deleted technique; the README no longer claims no third-party tracking.
