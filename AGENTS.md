## Prototype architecture
- Keep fictional training records and pure filtering logic in `src/features/training/data.ts` so all prototype screens share consistent data.
- Keep the client store in React context and write every mutation through the `TrainingRepository` seam to the anonymous, cookie-scoped Netlify Blobs profile; do not imply real accounts, cross-device sync, or external sharing.
- Technique videos store the YouTube ID plus a cached title; thumbnails use YouTube's `vi_webp/<id>/hqdefault.webp` and titles are fetched server-side at save time.

- Mount the conceptual Three.js movement study only on the client-only study route; keep per-frame transforms in refs and state its instructional limitations.

## Agent skills

### Issue tracker

Issues live in GitHub Issues for `The-BoxHead-Guy/jiu-jitsu-backlog`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Five canonical roles, mapped 1:1 to `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` at the repo root plus `docs/adr/`. See `docs/agents/domain.md`.
