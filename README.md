# The Jiu-Jitsu Backlog

Tu entrenamiento, tu evolución. Un diario de jiu-jitsu.

## Development

You need Node.js and pnpm — [install pnpm](https://pnpm.io/installation).

```sh
git clone <this-repository-url>
cd <repository-name>
pnpm install
pnpm dev
```

## Scripts

- `pnpm dev` — start the development server
- `pnpm build` — build for production
- `pnpm preview` — preview the production build
- `pnpm test` — run the test suite
- `pnpm lint` — lint the project
- `pnpm format` — format with Prettier

## Deployment

The site is deployed to Netlify at <https://jiu-jitsu-backlog.netlify.app>.

```sh
netlify deploy --build          # preview deploy
netlify deploy --build --prod   # production deploy
```

The build command and publish directory live in `netlify.toml`.

## PWA

The app is installable and, once installed, opens in standalone mode. The service worker keeps a
minimal offline shell; training data and mutations still require a connection.

## Privacy

There are no accounts, analytics SDKs or tracking cookies. A random profile ID lives in an
HTTP-only cookie and the training data is stored per profile in Netlify Blobs. Feedback is sent
to a separate Netlify Blobs store; Netlify Analytics is not enabled.
Clearing cookies starts a fresh anonymous profile with the example data.

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
