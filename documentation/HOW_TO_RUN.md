# How to Run — Vendor Management System

This is a frontend-only app with mock APIs — there is no backend/database to start,
no environment variables to configure, and no external services to connect to.

## Prerequisites

- Node.js 20+ (developed against Node 25; anything reasonably recent works)
- npm (ships with Node)

Check what you have:

```bash
node -v
npm -v
```

## First-time setup

From the project root (the folder containing `package.json`):

```bash
npm install
```

## Start the app (development)

```bash
npm run dev
```

- Vite starts a dev server, by default at **http://localhost:5173**
- Hot module reload is on — edits to `src/` show up immediately without a manual refresh
- Leave this running in its own terminal tab while you work

### Stop the app

- If it's running in your terminal in the foreground: press **Ctrl+C**
- If it was started in the background and you've lost track of the terminal:

  ```bash
  lsof -ti:5173 -sTCP:LISTEN | xargs kill
  ```

  (Replace `5173` if Vite printed a different port — it auto-increments if 5173 is
  already taken, e.g. to 5174.)

## Type-check

```bash
npx tsc -b
```

Runs the TypeScript project build in check-only mode (no output files) — this is
also the first step of `npm run build`, so a clean production build implies this
already passed.

## Lint

```bash
npm run lint
```

Runs `oxlint` across the project. Exit code `0` means no issues.

## Run the tests

```bash
npm run test          # run once, exits with a pass/fail code (CI-friendly)
npm run test:watch    # watch mode — reruns affected tests as you edit
npm run test:ui       # Vitest's browser-based UI for exploring results
```

- Test runner is **Vitest** with **React Testing Library** (jsdom environment) — no
  separate server or database needed, same as the app itself.
- Tests live in `tests/`, one folder per module (see `tests/README.md` for
  conventions). Every module's tests must pass before that module is considered done.
- Stop `test:watch`/`test:ui` the same way as the dev server: **Ctrl+C**.

## Production build

```bash
npm run build
```

- Type-checks the project (`tsc -b`), then bundles with Vite
- Output goes to `dist/` — a fully static bundle (HTML/CSS/JS), deployable to any
  static host (Vercel, Netlify, S3+CloudFront, GitHub Pages, etc.) with no server
  runtime required
- `dist/` is git-ignored — regenerate it with this command whenever you need it,
  don't expect it to already exist after a fresh clone

## Preview a production build locally

Useful for sanity-checking the actual built bundle (not the dev server) before
deploying:

```bash
npm run build
npm run preview
```

`vite preview` serves `dist/` locally, by default at **http://localhost:4173**.
Stop it the same way as the dev server (Ctrl+C, or `lsof -ti:4173 ... | xargs kill`).

## Resetting mock data

All vendor/purchase-order/performance data is generated deterministically from a
seeded random generator (`src/api/fixtures/`) — it's the same every time the app
loads, there's no database to reset or seed script to run. To get a different
dataset, change the seed number passed to `createSeededRandom(...)` in the relevant
fixture file and reload.
