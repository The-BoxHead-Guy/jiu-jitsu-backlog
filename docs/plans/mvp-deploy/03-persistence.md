# Plan: Persistence with Netlify Blobs

## Spec

Replace the in-memory `TrainingProvider` state with a server-backed, anonymous profile. A random profile ID lives in an HTTP-only cookie; the server stores one JSON document per profile in Netlify Blobs. The client keeps using React context, but every mutation writes through a repository boundary so the storage can later be swapped for a real API or database without touching screens.

Why this shape:

- Netlify Functions have no persistent disk, so SQLite on the function filesystem is not an option.
- Netlify Blobs is built in, needs no schema, migrations or credentials, and survives deploys.
- One document per profile matches the current app state exactly and is the cheapest thing that can later become `GET/PUT /api/profile`.
- A repository interface is the migration seam: the Blobs implementation is replaced later by an HTTP or Postgres implementation.

Assumptions:

- No authentication. The cookie identifies a browser, not a person; clearing cookies starts a new profile. This is acceptable for an MVP and must be stated in the demo notice.
- Last write wins. Concurrent tabs can overwrite each other; acceptable for a single-user demo.
- Seed data is the first-run state when no stored profile exists.
- Profile JSON stays small (well under 1 MB); no paging or partial updates.

Out of scope: accounts, cross-device sync, conflict resolution, migrations of the stored shape beyond a `version` field.

## Phase 1: Define the boundary

- [ ] Add shared types in `src/features/training/repository.ts`: `TrainingState` (`version`, `techniques`, `sessions`, `joined`, `gamePlan`), `GamePlan` (`title`, `choices`, `notes`), and the `TrainingRepository` interface (`load(profileId)`, `save(profileId, state)`).
- [ ] Keep `TrainingRepository` free of Netlify imports so it can be reused by the client types and by tests.
- [ ] Add a `seedState()` helper that returns the current `initialTechniques`, `initialSessions`, empty `joined` and an empty game plan, with `version: 1`.
- [ ] **Gate:** `pnpm build` passes and no server-only module is imported from a route or component.

## Phase 2: Blob-backed implementation and server functions

- [ ] `pnpm add @netlify/blobs`.
- [ ] Create `src/server/training-repository.ts` (server-only) implementing `TrainingRepository` with `getStore("jjb-profiles")` and keys `profile/<id>.json`; missing documents return `seedState()`.
- [ ] Create `src/server/training-fns.ts` with `createServerFn` handlers:
  - `getTrainingState` — read or create the `jjb_profile` cookie (UUID), validate it, load the profile.
  - `saveTrainingState` — validate the payload shape with Zod, then `save` for the cookie profile.
- [ ] Use `getCookie`/`setCookie` from `@tanstack/react-start/server`; set the cookie `httpOnly`, `sameSite: "lax"`, `path: "/"`, `maxAge` one year.
- [ ] Cap/validate inputs (session title/note lengths, known technique IDs, known event IDs) before writing.
- [ ] If a Blob read fails, log the error and return `seedState()` so the app still renders; if a save fails, return a typed failure the client can surface.
- [ ] **Gate:** a manual script or test calling the repository against the Netlify dev emulation saves a profile and reads the same JSON back after restarting `pnpm dev`.

## Phase 3: Wire the client

- [ ] Extend `TrainingProvider` to load `getTrainingState` on mount (server-side loader or effect) and hydrate `techniques`, `sessions`, `joined` and `gamePlan`.
- [ ] Keep optimistic local updates; after each mutation call `saveTrainingState` with the full next state (small document, no debounce needed).
- [ ] Add `gamePlan` and `saveGamePlan` to the context, and replace the local state in `src/routes/game-plan.tsx` so the plan survives navigation and reload.
- [ ] Track save state (`"idle" | "saving" | "error"`) and show a discreet Spanish message in the shell when saving fails; never block the interaction.
- [ ] Keep the existing "datos ficticios / demo" notice and extend it to say that the profile is stored in this browser.
- [ ] Update `src/features/training/store.tsx` tests or add a provider test with an in-memory repository double.
- [ ] **Gate:** record a session, review a technique, join an event and edit the game plan; reload and verify all four survive; clear the cookie and verify the seed state returns.
