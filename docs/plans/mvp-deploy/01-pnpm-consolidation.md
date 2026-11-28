# Plan: Consolidate on pnpm

## Spec

Remove the Bun package-manager artifacts so installs, CI and Netlify all use pnpm. The repo will keep exactly one lockfile (`pnpm-lock.yaml`) and declare the pnpm version used locally. No source or runtime behavior changes.

Out of scope: changing dependency versions, enabling Corepack in CI, or adding a monorepo workspace.

## Phase 1: Remove Bun artifacts

- [ ] Confirm the current pnpm version (`pnpm --version`; currently 12.23.0) and add `"packageManager": "pnpm@<version>"` to `package.json`.
- [ ] Delete `bun.lock`.
- [ ] Delete `bunfig.toml`.
- [ ] Check `README.md` and `AGENTS.md` for Bun instructions and update them to pnpm.
- [ ] Run `pnpm install --frozen-lockfile` and commit any lockfile amplification caused by removing Bun.
- [ ] **Gate:** `bun.lock` and `bunfig.toml` are gone, `pnpm install --frozen-lockfile` exits 0, and `git grep -i bun -- ':!pnpm-lock.yaml'` returns no package-manager references.
