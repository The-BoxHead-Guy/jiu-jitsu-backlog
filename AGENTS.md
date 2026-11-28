## Prototype architecture
- Keep fictional training records and pure filtering logic in `src/features/training/data.ts` so all prototype screens share consistent data.
- Keep prototype edits in React context for the current session; do not imply persistence, real accounts, or external sharing without a connected service.

- Mount the conceptual Three.js movement study only on the client-only study route; keep per-frame transforms in refs and state its instructional limitations.

## Agent skills

### Issue tracker

Issues live in GitHub Issues for `The-BoxHead-Guy/jiu-jitsu-backlog`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Five canonical roles, mapped 1:1 to `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` at the repo root plus `docs/adr/`. See `docs/agents/domain.md`.
