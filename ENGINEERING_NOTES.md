# Engineering Notes — Ares Coach App

A candid assessment of the Release 1 codebase: what is strong, what is weak, what was traded away, and what to fix next.

> **Document status** — verified against `f42aff9` on 2026-12-11.
> Gates: lint 0 · format clean · types 0 · unit 316/316 · build ok · E2E 10/10.
> Update this block whenever the repository state changes.

**How to read the evidence tags:** `[Verified]` read directly from the code or a command output · `[Inferred]` follows from verified behaviour but was not observed at runtime · `[Owner-confirmed]` decided by the project owner · `[Unknown]` not established · `[Proposed]` a recommendation, not implemented.

---

## Contents

1. [Executive summary](#1-executive-summary)
2. [How this was assessed](#2-how-this-was-assessed)
3. [Architecture assessment](#3-architecture-assessment)
4. [Strengths](#4-strengths)
5. [Code quality](#5-code-quality)
6. [React and TypeScript](#6-react-and-typescript)
7. [State management](#7-state-management)
8. [Patterns and abstractions](#8-patterns-and-abstractions)
9. [Error handling](#9-error-handling)
10. [Edge cases](#10-edge-cases)
11. [Testing quality](#11-testing-quality)
12. [Performance](#12-performance)
13. [Security and reliability](#13-security-and-reliability)
14. [Trade-offs](#14-trade-offs)
15. [Technical debt register](#15-technical-debt-register)
16. [Weaknesses](#16-weaknesses)
17. [Improvement opportunities](#17-improvement-opportunities)
18. [Prioritised roadmap](#18-prioritised-roadmap)
19. [Interview discussion points](#19-interview-discussion-points)
20. [Code references](#20-code-references)
21. [AI-assisted development](#21-ai-assisted-development)

---

## 1. Executive summary

**Verdict: a well-structured mid-size React application with unusually good layering discipline for its stage, and a small number of real correctness gaps that are known and scoped.**

The strongest part is architectural, not cosmetic: one data seam, typed business outcomes, centralised query keys, and a pure diff engine. Those choices survive the move to a real backend.

The weakest parts are the ones a portfolio reviewer notices first: a 1.196 MB initial bundle, no Error Boundary, one documented rule (`one active plan per type`) that the code actively violates, and no CI to keep the now-green suites green.

| Dimension              | Assessment                                                |
| ---------------------- | --------------------------------------------------------- |
| Layering and data seam | Strong                                                    |
| TypeScript discipline  | Strong                                                    |
| Code organisation      | Good                                                      |
| Feature boundaries     | Mixed — cyclic dependencies                               |
| State management       | Mixed — one domain store in Zustand                       |
| Error handling         | Partial — predicted failures handled, unexpected ones not |
| Performance            | Acceptable at fixture scale; bundle is a real issue       |
| Testing                | Good unit/integration breadth; E2E green; no CI           |
| Security               | Disciplined surface, but no authentication by design      |
| Accessibility          | Strong intent and implementation, not yet automated       |

**If only three things were fixed:** add an Error Boundary, stop `updatePlan` from promoting plans, and add CI so the green suites stay green. All three are small.

---

## 2. How this was assessed

- Read the application source, data layer, tests and configuration.
- Scanned for `any`, casts, `console.*`, `dangerouslySetInnerHTML`, `eval`, secret patterns, inline query keys, `ErrorBoundary`, `lazy()`/`Suspense`, and data-layer leakage outside `src/data/`.
- Built the feature import graph, the invalidation map for every mutation hook, and the entity relationships from `src/data/types.ts`.
- Ran the quality gates — oxlint, Prettier, `tsc -b --noEmit`, Vitest and Playwright — plus a production build.
- Counted files, exports, hooks, components, tests and test cases rather than estimating them.

No production, staging or deployed environment was assessed — none exists. No profiling beyond build output was performed.

---

## 3. Architecture assessment

### 3.1 The seam is the real asset `[Verified]`

The data layer is nine modules exposing 46 functions. `getDatabase()` and `seedDatabase()` are imported only inside `src/data/`; a scan of every other `.ts`/`.tsx` file finds zero references. No component calls a data function, and no query key is written inline.

That means the boundary is not aspirational. It is the actual dependency direction:

```
component → feature hook → data function → in-memory store
```

The benefit is concrete: replacing fixtures with Supabase touches nine modules and the `queryFn` bodies, not the UI. The cost is also concrete, and it is covered in §3.4 and §14.

### 3.2 Feature boundaries are cyclic `[Verified]`

Eight feature modules, but the import graph has three cycles:

```
clients ↔ check-ins ↔ plans
plans ↔ plan-builder
plans → progress → check-ins
```

Two distinct causes:

1. **Composition filed under the wrong owner.** `ClientOverviewSection` and `ClientNotesSection` live under `clients/components/` but render check-in and plan data. They are Client Page composition components, not client-domain components, and they create the `clients ↔ check-ins ↔ plans` triangle.
2. **Shared plan UI owned by one side.** `EditPlanDialog` imports `PlanMetaFields` from `plan-builder/`, while `plan-builder` imports plan hooks and cards from `plans/`. The shared plan-editing surface belongs to neither feature.

**Why this matters:** no feature can be reasoned about, tested or lazy-loaded in isolation, and a change in `plans` can break `plan-builder` and `progress` without warning. There is currently no lint rule that would catch a new cycle.

**Proposed:** a `features/client-page/composition/` layer for the Client Page sections, and a shared plan-editing module (meta fields + content forms) that both `plans` and `plan-builder` depend on. That removes every cycle listed above. `[Proposed]`

### 3.3 Identity is hardcoded in the data layer `[Verified]`

`getDatabase().coaches[0].id` appears in `src/data/clients.ts` at lines 47, 61 and 69, and in `src/data/coach.ts`. The single-coach assumption is therefore written in two modules instead of one function.

This is correct for v1 and wrong for v2 in a specific way: every one of those call sites is a place where a real session must be wired, and a missed one becomes a cross-tenant read. Centralising the lookup now is cheap. `[Proposed]`

### 3.4 Store objects are shared with the query cache `[Verified mechanism, Inferred consequence]`

- `getDatabase()` returns the singleton by reference.
- `resetDatabase()` mutates the same object with `Object.assign`.
- `getClientById` returns the stored object itself; `getClients` returns a slice of an array whose elements are the same objects.
- Mutations write those objects in place (`plan.isActive = true`, `client.isActive = false`).

So the object handed to TanStack Query **is** the store row. After a mutation it has already changed before invalidation runs. Structural sharing then compares the same reference and may keep it, meaning the UI depends on invalidation timing rather than on data identity. The failure mode is a stale screen after a mutation that forgot an invalidation — exactly the class of bug the invalidation map is meant to catch.

In v2, a network layer returns fresh objects per read, so any accidental dependence on aliasing disappears — which makes this a migration risk, not only a cache risk.

**Proposed:** return shallow copies from read functions (`{ ...client }`, `plans.map((p) => ({ ...p }))`). Small change, large correctness payoff, and it makes the fixture layer behave like a backend. `[Proposed]`

### 3.5 Read and mutation lifecycle

```mermaid
sequenceDiagram
    autonumber
    participant C as Feature component
    participant H as TanStack Query hook
    participant QC as Query cache
    participant D as data module
    participant DB as In-memory store

    C->>H: useClients(filters)
    H->>QC: lookup clientKeys.list(filters)
    alt cache miss
        H->>D: getClients(query, page, pageSize)
        D->>DB: read arrays
        DB-->>D: entities
        D-->>H: typed result
        H->>QC: store under factory key
    end
    QC-->>C: data + pending state

    Note over C,QC: Mutation
    C->>H: mutate(input)
    H->>D: Promise.resolve(dataFn(...))
    D->>DB: validate and mutate
    D-->>H: Result / ActionResult
    H->>QC: invalidate affected keys
    QC-->>C: refetch and re-render
```

The pattern is consistent across all 42 feature hook files: synchronous data functions wrapped in `Promise.resolve`, typed outcomes, and invalidation in `onSuccess`. It is the most uniform part of the codebase.

---

## 4. Strengths

1. **Layering is real, not decorative.** Zero leakage of the store outside `src/data/`; zero inline query keys. `[Verified]`
2. **Typed outcomes instead of exceptions** for every expected business failure, applied across 46 functions. `[Verified]`
3. **Copy-on-assign enforced at all three write sites** with `structuredClone` (`createPlanTemplate`, `updatePlan`, `assignPlanToClient`). `[Verified]`
4. **A genuinely pure subsystem.** `checkInDiff/` has nine files, two comparison modes, three plan types, and no runtime React or data-layer import (domain types only). It has 13 focused tests. `[Verified]`
5. **A centralised query-key factory with the right namespaces** — templates and assigned plans are invalidatable independently. `[Verified]`
6. **Consistent validation at the boundary** — Zod schemas plus React Hook Form; field errors wired with `aria-invalid`, `aria-describedby` and `role="alert"`. `[Verified]`
7. **Deliberate restraint.** Only six `React.memo`/`useMemo`/`useCallback` in `src/`, four of them inside the shadcn carousel — no premature optimisation in application code. `[Verified]`
8. **A working accessibility baseline.** 210 `aria-*` attributes, 37 explicit roles, keyboard-operable drag-and-drop, mandatory photo `alt` text, visible focus rings. `[Verified]`
9. **Integration tests use the real router and a real cache**, not shallow mocks. `[Verified]`
10. **No secrets, no HTML injection sink, no compiler escape hatches.** No credentials, no `.env*`, no `dangerouslySetInnerHTML`, no `eval`. `[Verified]`

---

## 5. Code quality

**Naming and structure `[Verified]`.** Consistent, intention-revealing names; feature-local pure modules (`clientFilters`, `clientSort`, `checkInStats`, `checkInCadence`, `checkInDiff/*`); explicit return types on exported functions (TanStack Query hooks excepted by project rule).

**File size `[Verified]`.** Every component file is now inside the project's 150–200 line guideline. The four files that exceeded it in the Milestone 7 audit were split in T2, each along a single responsibility:

| Before                         | Lines | After                                                                                       |
| ------------------------------ | ----- | ------------------------------------------------------------------------------------------- |
| `AddProgressPhotoDialog.tsx`   | 273   | `ProgressPhotoFields` + shared `ConfirmDeleteDialog` / `DialogFormActions` (dialog now 183) |
| `AddBodyMeasurementDialog.tsx` | 272   | `MeasurementDetailsFields` + shared delete/actions (dialog now 186)                         |
| `ClientCheckInModal.tsx`       | 251   | `checkInGroups` (pure grouping), `CheckInTypeGroupSection` (accordion body)                 |
| `ClientTable.tsx`              | 246   | `ClientRow` and `ClientTableHead` (header + skeleton)                                       |

The fixture seed was also split from one 1,287-line file into per-entity modules (`clients`, `plans`, `checkIns`, `progress`, `packages`, `activityLogs`, `offers`, `toasts`, `coach`, `dates`) behind the same `seedDatabase()` entry point. The remaining files above 200 lines are data declarations (`src/data/fixtures/plans.ts`, `checkIns.ts`) and `src/data/types.ts`, not behaviour.

**Duplication `[Verified]`.** `PLAN_TYPE_LABELS`, `formatSigned` and `startOfToday` were each defined more than once. T2b extracted them: the labels live in `src/lib/planPresets.ts`, the two helpers in `src/lib/utils.ts`. `[Verified, 2026-12-10]`

**Convention deviations `[Verified]`.** None outstanding: the `checkInDiff` barrel file and the dead `App.css`, `index.css` and `docs/design-system/.gitkeep` were removed in T2, and `src/routeTree.gen.ts` is excluded from lint instead of being edited.

**Debug residue `[Verified]`.** None: no `console.*`, no commented-out code, no `TODO`, no `@ts-ignore`.

---

## 6. React and TypeScript

**Configuration `[Verified]`.** `strict: true`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `verbatimModuleSyntax`, project references, and a test tsconfig that includes `tests/` so tests are type-checked rather than only executed.

**Gap — indexed access is unsound.** `noUncheckedIndexedAccess` is off, so `database.coaches[0].id` is typed as non-optional. In a codebase that treats arrays as tables, this is the highest-value compiler flag still missing. `[Verified]`

**`any` in form generics — resolved.** `useForm<Input, any, Values>` appeared in `WorkoutContentForm`, `NutritionContentForm` and `CardioContentForm`. T2 replaced the middle generic with `unknown` in the workout and nutrition forms, and T2b did the same for `CardioContentForm`; no `any` remains in application code. The generic is React Hook Form's transformed-values type, not a domain escape. `[Verified, 2026-12-10]`

**Casts — resolved `[Verified, 2026-12-10]`.** T2 removed most of them: the `as unknown as` casts in `AddBodyMeasurementDialog`, the intensity cast in `WorkoutContentForm`, the `watch()` and `FileReader.result` casts in `TimeUnitInput`/`PhotoDropzone`, the object casts in the two subscription hooks, and the `Tabs` value cast in `routes/clients/$clientId.tsx`. T2b replaced the last three — the Recharts `data`, `dot` and `activeDot` render props in `MeasurementsSection.tsx` — with narrowing guards built on the shared `isRecord` predicate. No non-`as const` cast remains in application code.

**Gap — `Plan` is not a discriminated union.** `type` and `content` are independent fields, so the compiler cannot connect `type === 'workout'` to `WorkoutPlanContent`. The code compensates with hand-written guards in `checkInDiff/types.ts`:

```ts
export function isWorkoutPlan(plan: Plan): plan is Plan & { content: WorkoutPlanContent } {
  return plan.type === 'workout'
}
```

The guards are well placed, but they assert the relationship rather than prove it, and a stored plan whose `type` and `content` disagree remains representable and type-safe. A discriminated union would make that state impossible. `[Proposed]`

**Positive `[Verified, 2026-12-10]`.** No `any` in application logic, no `Function()`, no `eval`, no `@ts-expect-error`. The generated route tree is the only file containing `as any`, and it is build output.

---

## 7. State management

**The split is correct and complete `[Verified]`.** Server state lives in TanStack Query; UI state lives in Zustand; selectors are atomic everywhere (`useUiStore((s) => s.theme)`, never the whole store).

**Custom tags are back in the data layer `[Verified]`.** T2 removed `tagStore`. Coach custom tags live in the fixture database (`customTags: { coachId, tag }[]`), are read with `getCustomTags`/`getAllTags`, and are registered from `createClient` and `updateClientTags` by an internal `registerCustomTags`. The Clients page and `TagPicker` read the merged list through `clientKeys.tags(coachId)`, so one mutation and one invalidation cover both the tag list and the client row.

**One toast mechanism, two deliberate controls `[Verified, 2026-12-09]`.** T1d deleted the unused `useToastStore` and inlined `MAX_VISIBLE_TOASTS` in `ToastHost`. The X button hides a popup for the session only (`hiddenIds`), while "Don't show again" persists `dismissed` through `useDismissToast`. The notification card always stays on the Notifications page because `getNotifications` ignores `dismissed` — closing a popup must never change a notification's state (owner decision recorded in `REPO_STATE.md`).

**Action feedback is consistent `[Verified]`.** `useActionToastStore` is used in 44 places, so every data-changing action produces feedback through one mechanism.

---

## 8. Patterns and abstractions

| Pattern                               | Assessment                                             |
| ------------------------------------- | ------------------------------------------------------ |
| Typed `Result` / `ActionResult`       | Consistently applied; the main error-handling strategy |
| Copy-on-assign                        | Correct and enforced                                   |
| Computed diff                         | Correct, pure, tested                                  |
| Boundary-only validation              | Correct; data functions trust callers                  |
| Shared form primitives                | Good; reduces duplication                              |
| One segmented control for six pickers | Good; genuine reuse                                    |
| Query-key factories                   | Excellent; no ad-hoc keys                              |
| Feature-local pure modules            | Good; matches the intended structure                   |
| Barrel files                          | None; the `checkInDiff` barrel was removed in T2       |
| No Error Boundary                     | Missing, not a pattern                                 |

**The strongest pattern is the typed-result-to-toast mapping.** Components translate a machine-readable `reason` into a message and nothing more. Business logic does not leak into the view, and the view does not guess at business state.

---

## 9. Error handling

**What works `[Verified]`.** Every expected failure is modelled. `updatePlan` returns `plan_not_found`; `renewClientPackage` returns `client_not_found` or `package_not_found`; validation failures are field-level and accessible.

**What is missing `[Verified]`.**

- No top-level Error Boundary and no route `errorComponent`. A render exception blanks the application.
- No mutation `onError`. If a data function throws — an invariant violation, an unexpected `undefined` — nothing reports it.
- Query error states are handled in 16 places across 10 files, roughly a fifth of components. The rest assume success.

**Why this asymmetry exists `[Inferred]`.** The application was built around failures it could predict. A synchronous fixture layer cannot fail asynchronously, so error paths were never exercised in practice. That is a defensible v1 trade-off, but it is the difference between "handles errors" and "handles the errors we thought of", and it should be stated that way.

**Dismissal semantics are deliberate, not accidental `[Verified, 2026-12-09]`.** The X button hides the popup for the session and leaves the notification unread; "Don't show again" persists `dismissed` and only stops the popup. Because the fixture layer hands the same object references to the query cache, the Notifications query sets `structuralSharing: false` so dismissing from a popup updates the open page immediately instead of after navigation. Returning copies from read functions (debt 6) removes that workaround in 9.3.

---

## 10. Edge cases

| #   | Case                                | Current behaviour                                                                        | Assessment                                           |
| --- | ----------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| 1   | Archive the last row on page 2      | Page stays 2; table renders empty                                                        | Missing clamp                                        |
| 2   | Streak across a DST fall-back day   | `<= 86_400_000` comparison breaks the streak on a 25-hour day                            | Real but rare                                        |
| 3   | Nutrition sums with decimals        | Schema allows decimals; strict `!==` comparison can reject `0.1 + 0.2`                   | Preventable                                          |
| 4   | Delete a plan that has check-ins    | Check-ins kept with a dangling `planId`; inbox silently skips the group                  | Intentional data rule, undisclosed UI behaviour      |
| 5   | Compliance with zero check-ins      | `expected = 0`, card renders "—"                                                         | Honest                                               |
| 6   | Latest check-in is old              | Streak counts back from the latest check-in, not from today                              | Matches the spec                                     |
| 7   | Empty client list vs filtered-empty | Distinct messages                                                                        | Good                                                 |
| 8   | Search scope                        | Clients-list search also matches `intakeNotes`, wider than the agreed list               | Narrows to name/phone/email in the search task (9.2) |
| 9   | Client id is not a UUID             | Not-found state before any query                                                         | Good                                                 |
| 10  | Client belongs to another coach     | Same not-found state; no existence oracle                                                | Good                                                 |
| 11  | Template edited after assignment    | Assigned copies are unchanged (copy-on-assign); the edit and assign dialogs explain this | By design; the dialogs explain it                    |

---

## 11. Testing quality

**Breadth `[Verified]`.** 316 tests in 39 files, covering the data layer, feature logic, integration flows, stores and components. **All 316 pass on 2026-12-11.**

**The date rot is fixed `[Verified, 2026-12-04]`.** `tests/unit/features/plans/planSchema.test.ts`, `tests/integration/planBuilder.test.tsx` and `tests/e2e/planBuilder.spec.ts` previously hardcoded a checkpoint date of `2026-12-01`. They now compute a future date from today, so the suite no longer depends on a calendar date that expires.

**Strengths `[Verified]`.**

- Integration tests render the real router with `createMemoryHistory`, a fresh `QueryClient`, and `resetDatabase()` in `beforeEach`.
- `clientPage` covers invalid UUIDs, unknown ids and foreign-coach ownership.
- The diff engine has 13 tests across both comparison modes and all three plan types.
- Validation schemas are tested directly, including the meal-sum rule.

**Gaps `[Verified]`.**

- Subscription offers are covered at the data and page level, and the Notifications page has filter, navigation, message, dismiss, close-popup and immediate-card-update coverage. The tag-editing dialog, the two progress add dialogs and the three plan content forms gained component tests in **T1d**.
- No E2E coverage for `/settings` yet; the route is a placeholder until **Milestone 8**.
- No coverage tool, so no percentage is available — **9.7**.
- Lighthouse accessibility (Playwright Chromium + CDP, Vite dev server, 1350×940 desktop viewport): 8 routes × light/dark. **Before the A11y fixes**: four real failure classes — light success badges at 3.70:1, dark accent text (links and the active sidebar item) at 3.13–3.65:1, dark destructive text buttons at 3.72:1, and the notification badge at 1.07:1 because `--destructive-foreground` was never defined — plus `h1 → h3` heading skips on Plan Builder, Check-ins and Subscriptions and 11 label-in-name nodes on Notifications (WCAG 2.5.3 Level A). **After the A11y fixes** (2026-12-11): all 16 runs score 1.00 with zero failing audits. Method and table below.
- No automated accessibility tests — **9.6**.
- `tests/unit/setup.test.tsx` tested the harness rather than the application — deleted in **T2b**.
- One test locks in a bug: "marks the plan active on update" in `tests/unit/data/plans.test.ts` — rewritten in **T4**.

**Accessibility measurement — A11y fixes `[Verified, 2026-12-11]`.**

Method: Playwright's Chromium attached over CDP to Lighthouse 13.8.0, Vite dev server, theme set through `localStorage['ares-theme']`, Lighthouse accessibility category, desktop form factor at 1350×940 so the sidebar is rendered, all 8 routes in both themes. The before run used the same harness as the after run, so the comparison is like for like. Lighthouse writes the theme it found, and the applied `dark` class was verified before the first audit of each theme.

| Route         | Light before → after | Dark before → after | Before: failing audits                                        |
| ------------- | -------------------- | ------------------- | ------------------------------------------------------------- |
| Home          | 1.00 → 1.00          | 0.95 → **1.00**     | dark color-contrast ×2 (accent text, badge)                   |
| Clients       | 0.96 → **1.00**      | 0.96 → **1.00**     | color-contrast ×6 light, ×7 dark                              |
| Client Page   | 0.96 → **1.00**      | 0.96 → **1.00**     | light color-contrast ×3; dark ×1 (active sidebar item)        |
| Plan Builder  | 0.98 → **1.00**      | 0.93 → **1.00**     | heading-order ×1 both themes; dark color-contrast ×4          |
| Check-ins     | 0.98 → **1.00**      | 0.93 → **1.00**     | heading-order ×1 both themes; dark color-contrast ×1          |
| Notifications | 1.00 → 1.00          | 0.96 → **1.00**     | label-content-name-mismatch ×11 both themes; dark contrast ×1 |
| Subscriptions | 0.98 → **1.00**      | 0.93 → **1.00**     | heading-order ×1 both themes; dark color-contrast ×6          |
| Settings      | 1.00 → 1.00          | 0.95 → **1.00**     | dark color-contrast ×1 (active sidebar item)                  |

Fixes: light `--success` changed from `145 35% 40%` to `145 45% 32%` (badge 3.70 → 4.81 on its own 10% tint); new `--accent-text` (dark `240 70% 70%`; links 4.95 on the card and 5.45 on the background, active sidebar item 4.5+ on its 10% tint); new `--destructive-text` (dark `4 60% 64%`; delete buttons 4.98 on the button surface and 5.51 on the card); new `--destructive-foreground` (`0 0% 100%` in both themes) so the sidebar notification badge renders white instead of inheriting the muted grey (1.07 → 5.68 light, 4.90 dark), which also required dark `--destructive` to move from `4 60% 55%` to `4 60% 50%` so white on the badge and on filled destructive buttons clears 4.5:1. `--accent` itself is unchanged in both themes, so white text on filled accent surfaces keeps its ratio. One `h2` was added above each of the three card grids, and the Notifications card now uses its visible text as its accessible name, with the dismiss control reading "Don't show again: {message}". Gates on the same commit: lint 0, format clean, types 0, unit 316/316, build ok, E2E 10/10.

**E2E is green `[Verified, 2026-12-09]`.** 10 passed, 0 failed. The two Milestone 7 regressions were fixed in T1:

| Previous failure                      | Fix                                                                                                            |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `appShell` navigation                 | Every shell click is scoped to the `Main navigation` landmark                                                  |
| `clientsPage` / `planBuilder` actions | The toast stack is capped at `max-h-96` with `overflow-y-auto`, so it cannot grow over the page header actions |
| `planBuilder` date-dependent calendar | The spec picks the first day of next month instead of a hardcoded past date                                    |

The new `subscriptions` and `notifications` specs cover offer creation, assignment and deletion (including that deleting an offer leaves the client's package intact), package renewal on the client page, the OR filter chips, card navigation, the Message placeholder, dismiss-without-navigation, closing a popup without changing the notification, and dismissing from a popup while the Notifications page is open.

**Assessment.** The unit and integration layers are genuinely good for a project this size. The maintenance problem is closed: plan tests compute dates relative to today, and a regression test asserts that the three plan mutations invalidate compliance. The browser layer now covers the app shell, clients, plan building, subscriptions and notifications; settings follows with Milestone 8. The remaining risk is process, not coverage: the pre-push hook runs every gate including E2E on the developer machine, but CI still lands in Milestone 9.

---

## 12. Performance

**Build output `[Verified, 2026-12-05]`.**

- One JavaScript chunk: **1.20 MB minified, 353 KB gzip**, with Vite's chunk-size warning.
- One CSS file: 60 KB minified, 10 KB gzip.
- Fonts are self-hosted from `@fontsource-variable/montserrat` and `@fontsource-variable/cabin`; the build emits the woff2 files, and the browser fetches only the Latin subset through `unicode-range`. No request leaves the origin.
- No `lazy()` or `Suspense`; all eight routes are eagerly imported.
- Recharts, dnd-kit and the Radix primitives are in the initial payload even when a visitor only opens the Home screen.

**Runtime `[Verified]`.**

- Only six `memo`/`useMemo`/`useCallback` in `src/`, four of them in the shadcn carousel — no premature optimisation.
- Home runs `checkAndArchiveExpiredPackages` on mount; T1d made the three-namespace invalidation conditional on the sweep archiving at least one client.
- The client list fetches every row (`pageSize = Number.MAX_SAFE_INTEGER`), then filters, sorts and slices in memory.

**Assessment.** At eight clients and local data, none of this is felt. The bundle is the exception: it is the first thing a reviewer experiences. The other two become problems at real scale, not before.

**Proposed `[Proposed]`.** Lazy-load `/plan-builder`, `/check-ins`, `/notifications`, `/subscriptions` and `/settings`; keep Home and Clients eager. Move list filtering into the data function when a real backend exists.

---

## 13. Security and reliability

**Surface `[Verified]`.** No secrets, no `.env*` files, no hardcoded credentials, no Supabase client initialised. No `dangerouslySetInnerHTML`, `eval`, `new Function`, or `innerHTML`. `localStorage` holds only `ares-theme`.

**Route hardening `[Verified]`.** The client route validates the parameter as a UUID before querying, then checks coach ownership. Invalid, unknown and foreign ids render the same not-found state.

**Authentication `[Owner-confirmed scope]`.** There is none. Every route is accessible and the data layer assumes one coach. The client-page check is defence in depth, not access control. Release 2 replaces it with Supabase Auth and Row-Level Security; the UI check remains as an additional layer.

**Dependencies `[Verified]`.** No unused packages remain. `@supabase/supabase-js` and eight individual `@radix-ui/*` packages were removed in T2. `tw-animate-css` is retained, not unused: the shadcn dialog, alert-dialog, popover and select primitives rely on its `animate-in` / `fade-in-0` / `zoom-in-95` classes. `framer-motion` is declared for the Milestone 9 animation work. The `radix-ui` meta-package is used by nine shadcn primitives, and `@radix-ui/react-dialog` is used directly by `SidebarDrawer`.

**Reliability `[Verified]`.** No Error Boundary; no mutation error handlers; partial query error states. These are the three concrete reliability holes.

---

## 14. Trade-offs

### 14.1 Fixture functions instead of a mock network layer

**Chosen:** plain typed functions over an in-memory store, explicitly not MSW.

**Bought:** no request contracts to maintain, no async plumbing in tests, a data layer that reads like a repository, and a fast test suite.

**Cost:** no asynchronous failure paths, so error states are dead code in v1; no loading realism despite skeletons; and the store/cache aliasing described in §3.4.

**Verdict:** right call for v1, provided the seam is made to behave like a boundary (return copies) before the backend arrives.

### 14.2 Copy-on-assign instead of live links

**Bought:** a client's plan can never change because a template was edited; assignment is a snapshot.

**Cost:** template fixes do not propagate, so a coach re-edits every assigned copy. The README states this explicitly, because users will otherwise assume the opposite.

**Verdict:** correct. Live links would be a data-integrity hazard disguised as convenience.

### 14.3 Computed diff instead of stored diff

**Bought:** no migration when presentation changes; two comparison modes from the same data; a pure, testable engine.

**Cost:** the modal must load the plan and the previous check-in; the diff is recomputed on every mode toggle.

**Verdict:** the strongest engineering decision in the project. At fixture scale the cost is zero; at high volume it needs memoisation, not storage.

### 14.4 Typed results instead of exceptions

**Bought:** expected failures are explicit, exhaustively handled, and pleasant to render.

**Cost:** unexpected failures have no owner. There is no boundary and no `onError`, so the strategy covers only the failures someone anticipated.

**Verdict:** good strategy, incomplete implementation. The missing Error Boundary is the gap, not the typed-result pattern itself.

### 14.5 Per-plan-type compliance instead of one number

**Bought:** honest reporting — a client can be compliant on nutrition and slipping on cardio.

**Cost:** three cards, three queries, more screen space.

**Verdict:** correct. A blended number would hide the only information a coach can act on.

### 14.6 Deferring authentication

**Bought:** focus on the coach workflow, which is the product's differentiator, and no half-built auth to unwind.

**Cost:** the demo has no login, and the codebase's access-control story is "trust the UI".

**Verdict:** defensible for a portfolio MVP, but it must be stated plainly rather than implied away.

---

## 15. Technical debt register

**Priority:** **H** correctness or stated-rule violation · **M** maintainability or type safety · **L** hygiene.
Milestones marked **T1–T4 / M8 / M9** are owner-confirmed; **Cleanup**, **Refactor**, **Proposed** and **v2** are recommendations, not committed work. Every action below is a recommendation unless the milestone says otherwise.
Rows 3, 7 and 8 were fixed in T1 (2026-12-04) and are kept for traceability. Rows 4, 14, 19, 20 and 21 were fixed in T2 (2026-12-05). **Row 15 was only partly fixed in T2** — three Recharts casts remained — so it moved to **T2b**, together with the duplication (row 18) and `setup.test.tsx`; the remaining `any` in `CardioContentForm` (not a numbered row) was fixed there too, and rows 15 and 18 now read **Done (T2b)**. Rows 5, 16, 17 and 22 move to **T1c/T1d**; rows 6, 9, 11 and 13 move to **9.3**; row 10 to **9.4**; rows 23–25 to **T5**.

| #   | Item and evidence                                                                                                                          | Priority | Engineering impact                                                                                              | Recommended action                                                                                  | Depends on            | Milestone  |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | --------------------- | ---------- |
| 1   | `updatePlan` sets `isActive = true` (`src/data/plans.ts:59`; a test asserts this behaviour)                                                | H        | Several plans of one type can be live; compliance and plan cards read the wrong plan                            | Remove the assignment; rewrite the test to assert `isActive` is unchanged                           | —                     | T4         |
| 2   | Compliance measures item adherence only (`src/data/progress.ts:114-146`)                                                                   | H        | The reported rate does not reflect check-in cadence; the owner wants both metrics                               | Define the cadence formula, add expected check-in counts, update SPEC §3.8, the card and tests      | #1                    | Post-T4    |
| 3   | Plan mutations do not invalidate `progressKeys.compliance` (`useUpdatePlan`, `useDeletePlan`, `useAssignPlanToClient`)                     | H        | Compliance cards stay stale after a plan edit, delete or assignment                                             | Add the compliance key to each `onSuccess`                                                          | —                     | Done (T1)  |
| 4   | `tagStore` holds domain data (`TagPicker.tsx`, `routes/clients/index.tsx`) while SPEC §4.2 defines the data-layer contract                 | H        | Two sources of truth; tags diverge after reload or mutation                                                     | Implement `getCustomTags` / `registerCustomTags`, add `customTags` to fixtures, delete the store    | SPEC contract (done)  | Done (T2)  |
| 5   | No Error Boundary and no route `errorComponent` (0 hits in `src/`)                                                                         | H        | A render exception blanks the whole application                                                                 | Add a boundary in `__root.tsx` plus a test                                                          | —                     | T1c        |
| 6   | Store objects are shared with the query cache (`fixtures/index.ts`, `clients.ts:59-63`)                                                    | H        | UI correctness depends on invalidation timing; behaviour will change when a network layer returns fresh objects | Return shallow copies from read functions                                                           | —                     | 9.3        |
| 7   | E2E suite red: 3 of 4 tests fail (Playwright run 2026-12-04)                                                                               | H        | No browser-level regression safety; M7 regressions shipped undetected                                           | Scope navigation locators to the sidebar; constrain the toast stack so it cannot cover page actions | Toast layout refactor | Done (T1)  |
| 8   | Tests hardcode `2026-12-01` (`planSchema.test.ts`, `planBuilder.test.tsx`); count varies per run                                           | M        | The suite fails as soon as the date passes, with no code change                                                 | Use relative dates or a fake clock                                                                  | —                     | Done (T1)  |
| 9   | Feature dependency cycles (`clients ↔ check-ins ↔ plans`, `plans ↔ plan-builder`, `plans → progress → check-ins`)                          | M        | Features cannot be reasoned about, tested or lazy-loaded in isolation                                           | Extract Client Page composition and shared plan editing into neutral modules                        | —                     | 9.3        |
| 10  | One 1.20 MB bundle, no code splitting (`pnpm build`)                                                                                       | M        | 353 KB gzip before the first screen                                                                             | Lazy-load `/plan-builder`, `/check-ins`, `/notifications`, `/subscriptions`, `/settings`            | —                     | 9.4        |
| 11  | `getDatabase().coaches[0]` hardcoded in `clients.ts` and `coach.ts`                                                                        | M        | Every call site becomes a tenant boundary; a missed one is a cross-tenant read                                  | Centralise identity behind `getCurrentCoach()`                                                      | Supabase Auth         | 9.3 (v2)   |
| 12  | `Plan.type` and `Plan.content` are independent fields (`types.ts`)                                                                         | M        | A plan whose type and content disagree is representable and type-safe                                           | Model `Plan` as a discriminated union                                                               | Schema change         | v2         |
| 13  | `noUncheckedIndexedAccess` is off (`tsconfig.app.json`)                                                                                    | M        | Indexed access is unsound in a codebase that treats arrays as tables                                            | Enable it and fix the affected sites                                                                | —                     | 9.3        |
| 14  | Four files exceeded the 150–200 line guideline (273 / 272 / 251 / 246)                                                                     | M        | Harder to review and test; logic and view are mixed                                                             | Extracted subcomponents and pure modules                                                            | —                     | Done (T2)  |
| 15  | Recharts `as` casts remain in `MeasurementsSection.tsx` (lines 71, 80, 112)                                                                | M        | Render props are forced through the wrong type; T2 removed only part of the set                                 | Remove the three casts; type the render-function props                                              | -                     | Done (T2b) |
| 16  | Untested M7 UI: tag-editing dialog, progress add dialogs and plan content forms (subscriptions and the notifications page are now covered) | M        | Regressions ship unseen in the remaining screens                                                                | Add component tests                                                                                 | —                     | Done (T1d) |
| 17  | `useToastStore` is unused while `ToastHost` keeps local `hiddenIds`                                                                        | L        | Two visibility mechanisms with different lifetimes                                                              | Wire the store or delete it                                                                         | —                     | Done (T1d) |
| 18  | `PLAN_TYPE_LABELS` ×3, `formatSigned` ×2, `startOfToday` ×2 duplicated                                                                     | L        | Labels and formatting drift over time                                                                           | Extract shared constants and helpers                                                                | —                     | Done (T2b) |
| 19  | Barrel file in `checkInDiff` (`index.ts`)                                                                                                  | L        | Defeats tree-shaking, against the project rule                                                                  | Import directly from each module                                                                    | —                     | Done (T2)  |
| 20  | Dead files: `App.css`, `index.css`, `docs/design-system/.gitkeep`                                                                          | L        | Noise and confusion                                                                                             | Delete                                                                                              | -                     | Done (T2)  |
| 21  | Unused dependencies: 8 individual `@radix-ui/*` and `@supabase/supabase-js` (`framer-motion` retained for M9)                              | L        | Extra supply-chain surface and install time                                                                     | Remove the unused ones                                                                              | -                     | Done (T2)  |
| 22  | Home invalidates three query namespaces on every mount (`useCheckAndArchiveExpiredPackages`)                                               | L        | Refetches even when the expiry sweep archived nothing                                                           | Skip invalidation when the result is empty                                                          | —                     | Done (T1d) |
| 23  | Pagination does not clamp after archiving (`clients/index.tsx`)                                                                            | L        | Archiving the last row on page 2 leaves an empty table                                                          | Clamp to the last valid page                                                                        | —                     | T5         |
| 24  | Streak breaks across a DST fall-back day (`checkInStats.ts`)                                                                               | L        | A 25-hour day ends the streak                                                                                   | Compare calendar dates, not millisecond deltas                                                      | —                     | T5         |
| 25  | Decimal macro sums compared with strict `!==` (`validation/plan.ts`)                                                                       | L        | Valid decimal targets can be rejected                                                                           | Compare with an epsilon                                                                             | —                     | T5         |

Excluded by owner decision: fixture seed size (temporary data, deleted when Supabase lands) and the absence of auth, CI, deployment and the client app (roadmap, not debt).

---

## 16. Weaknesses

1. **The suites pass, but only locally.** The pre-push hook now runs lint, type-check, format check, the unit suite and E2E, so a broken push is blocked on the developer machine. CI still does not exist until Milestone 9, so nothing verifies a pull request or a fresh clone.
2. **Unexpected failures are silent.** No boundary, no `onError`, partial `isError` coverage.
3. **Feature boundaries are cyclic.** The architecture reads cleanly on paper and tangles in the import graph.
4. **The initial bundle is heavy.** 353 KB gzip before the first screen, on an application whose Home page needs almost none of it.
5. **Two sources of truth for tags.** In progress, but currently real.
6. **Identity is hardcoded.** Correct for one coach, fragile for two.
7. **Documentation drift was already observed once.** A previous audit's findings lived only in chat. The new docs-sync rule exists because of it, and only time will show whether it holds.
8. **No automated accessibility verification.** The intent is strong; the proof is manual.

---

## 17. Improvement opportunities

**Correctness (small, high value)**

- Fix `updatePlan` and rewrite the test that protects the bug.
- Add an Error Boundary and a route error component.
- Clamp pagination after a deletion or archive.

**Architecture (medium)**

- Return copies from read functions.
- Break the feature cycles with a Client Page composition layer and a shared plan-editing module.
- Complete the custom-tag migration per the new SPEC contract.
- Centralise coach identity.

**Performance (medium)**

- Lazy-load five routes; keep Home and Clients eager.

**Quality (small)**

- Enable `noUncheckedIndexedAccess`.
- Extract the duplicated label and formatting helpers.

**Testing (medium)**

- Add a browser test for settings (Milestone 8).
- Add component tests for the untested dialogs.
- Configure coverage so the project can state a real number.

**Process (already started)**

- The docs-sync gate in `AGENTS.md` §6.1 keeps the two documents honest at task granularity, with a full re-audit reserved for milestone boundaries.

---

## 18. Prioritised roadmap

| Order | Item                                                              | Why first                                                          | Effort | Risk   |
| ----- | ----------------------------------------------------------------- | ------------------------------------------------------------------ | ------ | ------ |
| 1     | **T1 — restore the suite**                                        | Everything after this is blind without a working browser layer     | S      | Low    |
| 2     | **T2 — rule-compliance cleanup** (tags, fonts, splits, dead code) | The tag contract just changed; migrating now is cheaper than later | M      | Medium |
| 3     | **T1d — toast and test leftovers**                                | Closes the dismiss inconsistency and the remaining component gaps  | S      | Low    |
| 4     | **T2b — finish the T2 leftovers** (casts, `any`, duplication)     | Small typed-code cleanup before more features land                 | S      | Low    |
| 5     | **A11y fixes — measured accessibility failures**                  | Real contrast, heading and label failures are known and cheap      | S      | Low    |
| 6     | **T1c — technical errors** (boundary, 404, `onError`)             | Unexpected failures are silent today                               | S      | Low    |
| 7     | **T1b — runtime toasts**                                          | Makes the Notifications page reflect real expiries and checkpoints | M      | Medium |
| 8     | **T4 — one active plan per type**                                 | Small, high correctness value; also fixes compliance inputs        | S      | Low    |
| 9     | **C2 — compliance: both metrics**                                 | Requires T4 to be trustworthy; touches spec, data, UI and tests    | M      | Medium |
| 10    | **T3 — manual check-in entry**                                    | Largest remaining feature; benefits from T1's browser base         | L      | Medium |
| 11    | **T5 — edge cases** (DST, decimals, deleted plan, pagination)     | Small correctness fixes before the UI milestones                   | S      | Low    |
| 12    | **Cleanup commit** (delete `readme-setup.md`)                     | Its checklist now lives in `PROJECT_CONTEXT.md` §9                 | S      | Low    |
| 13    | **M8 — settings and coach profile**                               | Low risk, visible completeness                                     | M      | Low    |
| 14    | **M9 — search UI, activity log, CI, performance, accessibility**  | CI last is fine; lazy routes should not wait if the demo is public | L      | Low    |
| 15    | **Release 2 — Supabase, auth, client app**                        | Out of scope now                                                   | XL     | High   |

**Two reorderings worth arguing for:** the Error Boundary moved from M9 to **T1c** (it is ~40 lines and one test), and lazy-loading the heavy routes belongs at the start of **9.4**, because first-load size is the most visible quality signal a reviewer has.

---

## 19. Interview discussion points

1. **Why no MSW.** The mock-API pattern was rejected deliberately. Be ready to defend what it bought and what it cost, including the async error gap.
2. **Copy-on-assign.** Snapshot semantics enforced with `structuredClone` at three write sites, and the user-facing consequence that template edits do not propagate.
3. **The diff engine.** Pure, nine files, two comparison modes, three plan types, no schema. The one subsystem with genuinely non-trivial logic.
4. **Query-key factories.** How the factory module removes ad-hoc keys and why templates and assigned plans need separate namespaces — including what it does not protect against: a typo inside the factory still compiles.
5. **Typed results and their limit.** Handling predicted failures well and unpredicted ones not at all — a mature answer, not a defensive one.
6. **The E2E regression.** Milestone 7 added a Home link and a toast overlay, and two of three specs broke. The lesson is locator scoping and covering the milestone you just built.
7. **Honest compliance.** Refusing to blend three disciplines into one number, and the difference between item adherence and cadence.
8. **What I would do differently.** Tag state should never have lived in Zustand; the Error Boundary should have shipped with the shell; route splitting should have arrived with the third route.

---

## 20. Code references

| Concern                          | Location                                                                                      |
| -------------------------------- | --------------------------------------------------------------------------------------------- |
| Domain types and result wrappers | `src/data/types.ts`                                                                           |
| In-memory store and seeding      | `src/data/fixtures/index.ts`, `src/data/fixtures/seed.ts`                                     |
| Data-access contract             | `src/data/{clients,plans,checkIns,progress,subscriptions,toasts,activityLog,search,coach}.ts` |
| Query-key factories              | `src/lib/queryKeys.ts`                                                                        |
| Validation schemas               | `src/lib/validation/{client,plan,progress}.ts`                                                |
| App shell and providers          | `src/App.tsx`, `src/routes/__root.tsx`                                                        |
| Client page composition          | `src/routes/clients/$clientId.tsx`, `src/features/clients/components/Client*Section.tsx`      |
| Diff engine                      | `src/features/check-ins/checkInDiff/`                                                         |
| Review modal                     | `src/features/check-ins/components/ClientCheckInModal.tsx`                                    |
| Copy-on-assign                   | `src/data/plans.ts` (`assignPlanToClient`)                                                    |
| Compliance calculation           | `src/data/progress.ts` (`getComplianceRate`)                                                  |
| Toast host and queue cap         | `src/features/notifications/components/ToastHost.tsx`                                         |
| Known rule violation             | `src/data/plans.ts:59`                                                                        |
| Test suites                      | `tests/unit/`, `tests/integration/`, `tests/e2e/`                                             |
| Gates and process                | `AGENTS.md` §2 and §6.1                                                                       |

---

## 21. AI-assisted development

The project was built with heavy AI assistance: the application code, tests, tests infrastructure and documentation were produced with coding agents working under an explicit specification and constitution (`SPEC.md`, `AGENTS.md`).

For an honest reading of this repository:

- **Architecture and product decisions are owner-led.** Scope, data shapes and rules were decided and recorded before generation, and remain the source of truth.
- **Implementation was largely AI-generated and then reviewed.** The layering patterns, consistency and documentation quality reflect the written rules; the gaps in this document (missing boundary, cyclic features, dead store, red E2E) are places where the rules were not enforced or not yet applied.
- **The code has been type-checked, linted, built and tested.** 316 of 316 unit/integration tests and 10 of 10 E2E tests pass on 2026-12-11. The browser layer is green and covers every built route except the Settings placeholder.
- **This assessment was produced by reading the code and running the gates**, not by trusting the project's own descriptions. Where the spec and the implementation disagree, both are reported.

The value of the exercise is not that AI can generate a large React app. It is that a written spec, enforced quality gates and an honest audit make the result reviewable.
