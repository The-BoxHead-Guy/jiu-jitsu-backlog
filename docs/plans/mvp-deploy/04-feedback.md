# Plan: Feedback and analytics

## Spec

Add one measurable feedback loop and no third-party tracking. A short Spanish dialog collects an optional rating and comment, plus the current path; a server function appends the submission to a Blobs store. Page traffic is measured with Netlify's own analytics only if it is enabled on the site — no client analytics SDK.

Why this shape:

- Qualitative signal (does this solve a real problem?) matters more than page counts at this stage.
- One server function plus one Blobs key is the smallest possible backend; it reuses the persistence infrastructure.
- Netlify Analytics, if enabled later, requires zero code.

Assumptions:

- Feedback is anonymous; no email is required. If the user wants follow-up, they can type contact details in the comment.
- One submission per dialog open is enough; no deduplication.
- Submissions are read through the Netlify UI/API, not through an admin screen.

Out of scope: dashboards, funnels, A/B tests, consent banners, third-party analytics.

## Phase 1: Storage and endpoint

- [ ] Add a `feedback` store (`getStore("jjb-feedback")`) and a `submitFeedback` server function accepting `{ rating?: 1-5, comment?: string, path: string }`.
- [ ] Validate and cap the payload (comment max 1,000 characters, known path prefix, rating range); store keys as `feedback/<ISO timestamp>-<uuid>.json` with `createdAt` and the anonymous profile ID when available.
- [ ] Add basic abuse protection: reject submissions whose honeypot field is filled and cap the comment length; rely on the existing CSRF middleware for cross-site protection.
- [ ] **Gate:** submitting a feedback payload from the deployed app produces exactly one JSON object in `jjb-feedback` with the expected fields.

## Phase 2: Dialog

- [ ] Add a "Enviar comentarios" action in the shell footer or help dialog, opening a small Spanish dialog.
- [ ] Fields: optional 1-5 rating, optional comment, hidden honeypot, and a clear "se envía de forma anónima" note.
- [ ] Show success ("Gracias, lo tendremos en cuenta") and failure ("No se pudo enviar. Inténtalo de nuevo.") states.
- [ ] Disable the submit button while the server function is pending.
- [ ] **Gate:** a user can submit with only a rating, with only a comment, and with neither (rating defaults to none); all three reach the store, and the dialog is keyboard-operable and renders in Spanish.

## Phase 3: Analytics decision

- [ ] Do not add a client analytics SDK or cookie banner for this MVP.
- [ ] If traffic numbers are needed, enable Netlify Analytics in the site settings and record that decision in `README.md`.
- [ ] **Gate:** `git grep` finds no analytics vendor script or tracking cookie, and the feedback loop is the only new network call.
