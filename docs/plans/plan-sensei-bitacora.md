# Plan: Sensei class bitácora

## Spec

**Goal.** The same anonymous profile can open a new "Bitácora de clases" section and write a free-form write-up of a day of training — the way the example note reads: a paragraph of context, bullet steps, an explicit end of the technique's trunk, a fork with numbered options. The body is stored verbatim, saved automatically while typing, and rendered as paragraphs, bullet lists and numbered lists. From any write-up, one action opens the existing technique dialog pre-filled with the note's lines as steps, and another turns the note's lines into a game plan. A seeded note reproduces the motivating example so the concept is visible before anything is typed.

**Validated decisions.**
- One flat entity, no class container: `Bitacora { id, date, type, title, body }`. Write-ups are grouped by date in the UI; attendance and a day container are deferred.
- The body is an opaque blob. No structured trunk/branch fields, no markdown parser, no dependency. A small pure module classifies lines as paragraph, bullet or ordered item, and both the renderer and the promotion actions consume it.
- Light formatting only: paragraphs, `*` / `-` bullets, `1.` ordered items, `**bold**`. Anything else renders as literal text; the field never normalizes, corrects or reformats what the Sensei wrote.
- Promotion is whole-body, not selection-based. "Convertir en técnica" opens `TechniqueFormDialog` pre-filled from the note's non-empty lines; the user prunes and names it. "Convertir en plan de juego" opens a small dialog with those lines as editable options and saves via `saveGamePlan`.
- Autosave: local draft state in the editor, debounced commit (~800 ms), flush on blur and on unmount. An empty draft is never persisted; an existing bitácora may be emptied and that save is allowed.
- `trainingStateSchema` stays at `version: 1`; `bitacoras` is added with a zod default of `[]`, so every saved profile keeps parsing. `blobTrainingRepository.load` uses `safeParse`, so existing demo profiles upgrade in place.
- The route is `/classes` ("Bitácora de clases"), added to the existing `community` nav array and its mobile "Más" sheet. The bottom tab bar keeps its five slots. The `community` label changes from "COMUNIDAD" to "ACADEMIA".
- The page is mobile-first inline editing: no dialog for writing. A "Nueva bitácora" button appends a draft card at the top.

**Assumptions.** UI copy is Spanish, matching the rest of the app. `body` is capped at 8 000 chars (the existing 2 000-char `Session.note` cap is too small for three techniques in one day), `title` at 120. `type` is the same three values the session form already uses: `Gi`, `No-Gi`, `Open mat`. Seeding uses `buildInitialBitacoras(today)` mirroring `buildInitialSessions`, using `daysAgoISO`. The prototype notice is mandatory: these write-ups are demo data stored anonymously in the browser, with no accounts, no notifications and no sharing.

**Out of scope.** Attendance and per-student notes · roster persistence · the planning half (focus, technique picks, `planned`/`taught`) · recurring weekly schedule · `promotedTechniqueIds` tracking · selection-based promotion · accent-insensitive full-text search beyond the single filter · feeding the skill tree on `/progress` · any markdown library · AI extraction or rewriting of notes.

## Phase 1: Data model and line classification

- [x] In `src/features/training/data.ts`, add `export type BitacoraType = "Gi" | "No-Gi" | "Open mat"` and `export type Bitacora = { id: number; date: string; type: BitacoraType; title: string; body: string }`.
- [x] In the same file, add `buildInitialBitacoras(today: Date = new Date()): Bitacora[]` returning two entries: one reproducing the motivating guardia-cerrada note verbatim (imperfect spelling included) dated with `daysAgoISO(2, today)`, and a shorter second note dated `daysAgoISO(9, today)`; export `initialBitacoras`.
- [x] Create `src/lib/note-lines.ts` exporting `type NoteLine = { kind: "paragraph"; text: string } | { kind: "bullet"; text: string } | { kind: "ordered"; marker: number; text: string }`, `parseNoteLines(body: string): NoteLine[]` (blank lines separate blocks; `*`/`-`/`•` prefixes become bullets; `1.`/`1)` become ordered items; everything else is a paragraph; input is trimmed but never rewritten), and `splitSteps(body: string): string[]` returning non-empty bullet and ordered texts with markers stripped.
- [x] Add `src/lib/note-lines.test.ts` covering the motivating note (4 bullets from the trunk, 3 ordered options), a `-` list, mixed paragraph and list input, and a body with only prose.
- [x] In `src/features/training/repository.ts`, add `bitacoraSchema` (`id` nonnegative int, `date` `/^\d{4}-\d{2}-\d{2}$/`, `type` the three-value enum, `title` trimmed max 120 default `""`, `body` max 8 000) and `bitacoras: z.array(bitacoraSchema).max(500).default([])` on `trainingStateSchema`; keep `version: z.literal(1)` and add `initialBitacoras` to `seedState`.
- [x] Extend `src/features/training/repository.test.ts` with a legacy payload that has no `bitacoras` and asserts it parses to `[]`, and one whose `body` exceeds 8 000 chars and fails.
- [x] **Gate:** `pnpm test` passes including `note-lines.test.ts` and the two new repository cases, and `pnpm typecheck` exits 0.

## Phase 2: Store actions

- [x] In `src/features/training/store.tsx`, expose `bitacoras: Bitacora[]` and add `addBitacora(draft: Omit<Bitacora, "id">): number` (id `Math.max(0, ...ids) + 1`, prepended), `updateBitacora(id: number, edit: Partial<Omit<Bitacora, "id">>)` and `deleteBitacora(id: number)`, all through the existing `commit` queue.
- [x] Extend `src/features/training/store.test.tsx` with a probe that creates a bitácora, asserts the saved payload contains it with its body, updates the body, and deletes it.
- [x] **Gate:** `pnpm test` passes and the persisted payload after `addBitacora` contains the new entry with its full body.

## Phase 3: Route, list and inline editor

- [x] Create `src/routes/classes.tsx` with `createFileRoute("/classes")`, `head: () => pageHead("Bitácora de clases", "Lo que enseñas hoy se convierte en el material de mañana.")`, a `PageHeading` with a "Nueva bitácora" button, and a toolbar whose filter tabs are `Todos` / `Gi` / `No-Gi` / `Open mat` plus a text input that filters on `body`, `title` and `date` (case- and accent-insensitive via `normalize("NFD")`).
- [x] Render bitácoras grouped by `date`, newest first, using `formatLongDate`; each card shows the type badge, the derived title (first non-empty line when `title` is blank, truncated) and the body via `parseNoteLines` as `<p>`, `<ul>` and `<ol>`, with `**bold**` spans only.
- [x] Implement inline editing in a `BitacoraCard` component: read mode renders the parsed body; "Editar" swaps in the date, type, title and body fields. The body writes to local state and commits debounced at 800 ms, flushing on blur and unmount; a brand-new draft is discarded rather than saved if it is closed empty. Show the existing `saveStatus` state, not a new indicator.
- [x] Add the delete action with an inline confirm (the same two-step pattern as the technique form, no `window.confirm`).
- [x] Show an empty state when there are no bitácoras and a `prototype-notice` stating the write-ups are demo data saved anonymously in this browser, with no accounts and no notifications.
- [x] In `src/features/training/shell.tsx`, add `{ to: "/classes", label: "Bitácora de clases", icon: NotebookPen }` to `community`, rename the `community-label` text from "COMUNIDAD" to "ACADEMIA", and confirm the breadcrumb and mobile "Más" sheet pick it up from the same array.
- [x] **Gate:** `pnpm dev` shows `/classes` in the sidebar and the mobile sheet; a new bitácora saves while typing and survives a reload; an empty draft leaves no record; type and text filters narrow the list; `pnpm typecheck` exits 0.

## Phase 4: Rendering polish and promotion actions

- [x] Add `initial?: Partial<TechniqueDraft>` to `TechniqueFormDialog` and seed `name`, `category`, `position`, `description` and `stepText` from it on open when `technique` is absent; existing edit and create flows are unchanged.
- [x] On each bitácora card add "Convertir en técnica", which opens `TechniqueFormDialog` with `stepText = splitSteps(body).join("\n")`, `description` set to the first paragraph and `position` empty, and closes back to the bitácora after saving.
- [x] On each bitácora card add "Convertir en plan de juego", opening a small dialog with `splitSteps(body).slice(0, 3)` as editable inputs that writes `{ title, choices, notes }` through `saveGamePlan`; guard it behind a confirmation line because it overwrites the existing plan.
- [x] **Gate:** in the browser, promoting the seeded note opens the technique dialog with 7 pre-filled lines and saves a technique whose steps match; promoting it to a game plan writes three choices that appear on `/game-plan`; `pnpm test` and `pnpm typecheck` exit 0.

## Phase 5: Styles and full verification

- [x] Add `.bitacora-list`, `.bitacora-card`, `.bitacora-body`, `.bitacora-toolbar` and `.note-prose` to `src/styles.css` following `docs/agents/css-conventions.md`: `rem` units, BEM, `is-` state classes, mobile-first with `min-width` breakpoints at 40rem/48rem/64rem/80rem, reusing existing radius, spacing and type tokens.
- [x] Verify the write-up column is readable at 320 px (wrapped prose, no horizontal scroll) and that the inline editor's textarea, date input and type select stack without overflow.
- [x] **Gate:** `pnpm test`, `pnpm lint`, `pnpm typecheck` and `pnpm build` all exit 0; `/classes` at 320 px has no horizontal scroll and the card editor works with keyboard only.
