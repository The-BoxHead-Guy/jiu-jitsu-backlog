## Prototype architecture
- Keep fictional training records and pure filtering logic in `src/features/training/data.ts` so all prototype screens share consistent data.
- Keep prototype edits in React context for the current session; do not imply persistence, real accounts, or external sharing without a connected service.

- Mount the conceptual Three.js movement study only on the client-only study route; keep per-frame transforms in refs and state its instructional limitations.
