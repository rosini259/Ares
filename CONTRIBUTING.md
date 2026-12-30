# Contributing — Ares Coach App

How to change this repository safely. `SPEC.md` is the source of truth for features, data shapes and the data-access contract; `AGENTS.md` governs code style and process; `PROJECT_CONTEXT.md` holds roadmap status and decisions; `ENGINEERING_NOTES.md` holds the candid engineering assessment.

## Workflow

1. Branch from `develop`: `feature/<slug>` or `hotfix/<slug>` for urgent `main` fixes.
2. Read `SPEC.md` before changing behaviour, and update it when the behaviour changes.
3. Add or update tests at the right level — Vitest for logic and components, Playwright for user flows.
4. Run all five gates: `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`. Before a push or when touching shared UI, also run `pnpm test:coverage` and `pnpm test:e2e:all` (Chromium, Firefox and WebKit).
5. Update `README.md` / `ENGINEERING_NOTES.md` when the change affects a documented claim (`AGENTS.md` §6.1).
6. Commit with a Conventional Commit message. The Husky `pre-commit` hook runs `lint-staged` (Prettier, oxlint and the arbitrary-value check on staged files only) and can fix formatting, so review and re-stage what it changes.
7. Push the feature branch before merging it into `develop` (with `--no-ff`), then push `develop`. The `pre-push` hook runs the full gate set (Chromium E2E on the dev server).

## Continuous integration

`.github/workflows/ci.yml` runs on every push and pull request and on `ubuntu-latest` with Node 24, pnpm 11.18.0 (from `packageManager` in `package.json`) and `TZ=Africa/Cairo`:

- `checks` — `pnpm install --frozen-lockfile` (clean-clone check), lint, arbitrary-value check, feature cycles, type-check, format check, non-blocking Tailwind lint, `pnpm test:coverage`, then `pnpm coverage:summary` writes the coverage table into the job summary. No coverage thresholds are enforced.
- `build` — `pnpm build`, then uploads `dist` as an artifact.
- `e2e` — Chromium, Firefox and WebKit in parallel after `build`; Playwright serves the production preview on `127.0.0.1:4173` (the local default stays the dev server on 5173), installs the browser with `--with-deps` and runs one project per job.

The pnpm store and the Playwright browser cache are cached between runs. `lint:tailwind` is non-blocking (its known warnings are logged, not failed). No branch protection rule is enabled by owner decision; the pre-push hook and CI both report, and merging is still manual. Pipeline duration is recorded in `ENGINEERING_NOTES.md` §12 once a hosted run completes (the first run is pending a GitHub Actions incident, 2026-12-31).

## Adding a feature

1. Confirm the data shape in `SPEC.md` §4.1 and the function contract in §4.2.
2. Add or change the data function in `src/data/<entity>.ts`. Expected failures return `Result` / `ActionResult`, never exceptions.
3. Add the cache key to `src/lib/queryKeys.ts` when a new entity or filter is introduced.
4. Add a query or mutation hook in `src/features/<feature>/hooks/`. Wrap the synchronous call in `Promise.resolve(...)` and invalidate every affected key in `onSuccess`.
5. Build the UI in `src/features/<feature>/components/` and add the route under `src/routes/`, using a `PageKey` from `src/lib/pages.ts` for the title and description.
6. Add Vitest tests for the data function and the component, and a Playwright flow when the feature spans more than one screen.

A worked example is `src/data/plans.ts` → `src/features/plans/hooks/useUpdatePlan.ts` → `src/features/plans/components/EditPlanDialog.tsx`, covered by `tests/integration/clientPlans.test.tsx`.

## Where code belongs

| Concern                      | Location                                       | Rule                                                        |
| ---------------------------- | ---------------------------------------------- | ----------------------------------------------------------- |
| Business rules and mutations | `src/data/*.ts`                                | Only this layer may read or write `getDatabase()`.          |
| Validation                   | `src/lib/validation/*.ts`                      | Zod at the boundary, before any data call.                  |
| Pure feature logic           | `src/features/<feature>/*.ts`                  | e.g. `clientFilters`, `checkInStats`, `checkInDiff/`.       |
| Query and mutation hooks     | `src/features/<feature>/hooks/`                | Wiring only; no business rules.                             |
| Presentational components    | `src/features/<feature>/components/`           | Typed props and callbacks; no data-function imports.        |
| UI-only state                | `src/stores/*.ts` (Zustand)                    | Never domain data; domain reads go through the query hooks. |
| Shared primitives            | `src/components/shared/`, `src/components/ui/` | Reuse before adding a new one.                              |

## Data-access conventions

- Only functions in `src/data/*.ts` may import `getDatabase()` or `seedDatabase()`.
- Reads and mutation results return deep copies (`structuredClone` via `src/data/clone.ts`), never store objects; expected failures return `Result` / `ActionResult` instead of throwing.
- Mutations write in place and must invalidate every affected query key from the calling hook.
- IDs are UUIDs: `crypto.randomUUID()` at runtime, deterministic UUIDs in `src/data/fixtures/ids.ts`.
- Fixtures live in `src/data/fixtures/`. They reset on reload and are deleted when Supabase lands.

## TanStack Query and Zustand

- Query keys come only from `src/lib/queryKeys.ts` (`clientKeys`, `planKeys`, `checkInKeys`, …). `planKeys.templates(coachId)` and `planKeys.forClient(clientId)` are separate namespaces.
- Hooks wrap synchronous data functions in `Promise.resolve(...)`, so `queryFn` / `mutationFn` always return a Promise.
- Zustand holds UI state only (theme, sidebar, filters). Domain data — including coach custom tags — belongs to the data layer and the query cache.
- Select the smallest slice — `useUiStore((s) => s.theme)`, never the whole store.

## Tests

- Unit tests live in `tests/unit/<area>/`; data tests call `resetDatabase()` in `beforeEach`.
- Integration tests live in `tests/integration/` and render the real router with `createMemoryHistory` and a fresh `QueryClient`.
- E2E tests live in `tests/e2e/`; scope locators to a landmark such as the sidebar to avoid strict-mode collisions.
- Tests must not depend on the current date. Use relative dates or a fake clock. Vitest pins `TZ=Africa/Cairo` for the DST tests.
- The user journeys and the E2E coverage matrix are in [docs/USER_JOURNEYS.md](docs/USER_JOURNEYS.md). Add or update the matrix when a journey or an E2E spec changes.
- Commands: `pnpm test` (unit + integration), `pnpm test:coverage` (v8 coverage text + HTML report under Git-ignored `coverage/`), `pnpm test:e2e` (Chromium, used by the pre-push hook) and `pnpm test:e2e:all` (Chromium, Firefox, WebKit). Coverage scope is `src/**/*.{ts,tsx}` minus `routeTree.gen.ts`, `main.tsx`, `data/types.ts` and `data/fixtures/**`; no coverage threshold is enforced — CI reports the numbers in the job summary.

## Dependency direction

- Established today: `route → feature → hook → data → store`, plus imports from `src/lib/`, `src/hooks/` and shared UI.
- **Enforced:** `pnpm cycles` fails if `src/features/*` contains an import cycle. The graph is acyclic after 9.3; keep new cross-feature imports pointing in the existing dependency direction, and use `client-page` or `plan-editing` for composition or shared editing UI rather than adding a new edge back.
- **Recommendation (not enforced yet):** add a broader import-boundary lint rule.

## Accessibility

Semantic HTML first, ARIA only where semantics cannot express the pattern, full keyboard support, visible focus, and `alt` text on every image. The A11y fixes task fixed the contrast, heading-order and notification-label failures measured on 2026-12-08: all 8 routes in both themes now score 1.00 in Lighthouse accessibility. Milestone 9.6 adds a semantic HTML audit, axe checks on every route in light and dark mode, real list markup for the card grids, a native upload button, and keeps manual keyboard and screen-reader checks.

**`PhotoDropzone` accessibility debt — fixed in 9.6.** It now uses a native `<button>` with the hidden file input as a sibling; drag-and-drop, Enter/Space activation and the focus ring are kept. See `ENGINEERING_NOTES.md` §6.
