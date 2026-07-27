# Tests

Test runner: **Vitest** + **React Testing Library** (jsdom environment). Config lives
in `vite.config.ts`'s `test` block; setup (jest-dom matchers, ResizeObserver
polyfill for Recharts) is in `tests/setup.ts`.

## Layout

One folder per module, named to match `implementation/0X-module-name.md`:

```
tests/
├── setup.ts                      # global test setup, runs before every file
├── shared/                       # tests for cross-module utils (utils/, not tied to one module)
└── module-1-vendor-dashboard/    # tests for everything Module 1 introduced
```

When you build Module 2, add `tests/module-2-vendor-directory/` alongside it — don't
mix a new module's tests into an existing module's folder, even if they share a
component. If a component is genuinely shared (e.g. a table row reused in both the
directory and vendor details), its test stays with the module that introduced it,
and the later module only tests the new behavior it adds on top.

## Running

```bash
npm run test          # run once (CI mode)
npm run test:watch    # watch mode, for local development
npm run test:ui       # Vitest's browser UI
```

## Conventions

- **Mock `networkDelay`, not the data.** Every mock API handler awaits a simulated
  300–700ms delay (`api/db.ts`). Tests mock that function to resolve instantly via
  `vi.mock("@/api/db", ...)` with `importOriginal` so the real fixture data is still
  used — only the timing is faked. Don't mock the fixtures themselves; testing
  against the real (deterministic, seeded) data catches more.
- **Fixtures are deterministic.** They're seeded PRNGs, not `Math.random()`, so
  fixture tests can assert exact values (e.g. "56 vendors," "264 purchase orders")
  instead of just shape/bounds checks.
- **Component tests use React Testing Library's user-facing queries**
  (`getByText`, `getByRole`) over test IDs where possible — a test that can only
  pass by reading a `data-testid` is a weaker signal that the feature actually works
  for a real user.
- **Integration tests wrap pages in a fresh `QueryClient`** per test (see
  `DashboardPage.test.tsx`) with `retry: false`, so a genuinely broken query fails
  fast instead of retrying and timing out.
