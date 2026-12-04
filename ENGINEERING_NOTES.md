# Engineering Notes — Ares Coach App

A candid assessment of the Release 1 codebase: what is strong, what is weak, what was traded away, and what to fix next.

> **Document status** — verified against `cd6c1eb` plus the uncommitted documentation and Milestone 7 working tree on 2026-12-04.
> Gates: lint 0 · format clean · types 0 · unit 280/283 · build ok · E2E 1/4.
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

The weakest parts are the ones a portfolio reviewer notices first: red test suites (E2E plus three date-dependent unit tests), a 1.196 MB initial bundle, no Error Boundary, and one documented rule (`one active plan per type`) that the code actively violates.

| Dimension              | Assessment                                                                         |
| ---------------------- | ---------------------------------------------------------------------------------- |
| Layering and data seam | Strong                                                                             |
| TypeScript discipline  | Strong                                                                             |
| Code organisation      | Good                                                                               |
| Feature boundaries     | Mixed — cyclic dependencies                                                        |
| State management       | Mixed — one domain store in Zustand                                                |
| Error handling         | Partial — predicted failures handled, unexpected ones not                          |
| Performance            | Acceptable at fixture scale; bundle is a real issue                                |
| Testing                | Good unit/integration breadth; calendar-dependent tests and the browser layer fail |
| Security               | Disciplined surface, but no authentication by design                               |
| Accessibility          | Strong intent and implementation, not yet automated                                |

**If only three things were fixed:** restore the E2E suite, add an Error Boundary, and stop `updatePlan` from promoting plans. All three are small.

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

**File size `[Verified]`.** Four files exceed the project's 150–200 line guideline:

| File                           | Lines |
| ------------------------------ | ----- |
| `AddProgressPhotoDialog.tsx`   | 273   |
| `AddBodyMeasurementDialog.tsx` | 272   |
| `ClientCheckInModal.tsx`       | 251   |
| `ClientTable.tsx`              | 246   |

`ClientCheckInModal` is the clearest case for extraction: grouping logic, comparison state, note mutation and review mutation live in one component, while the grouping helper is pure and testable on its own.

**Duplication `[Verified]`.** `PLAN_TYPE_LABELS` is defined three times, `formatSigned` three times, `startOfToday` twice. Small individually; collectively the kind of drift that produces inconsistent labels over time.

**Convention deviations `[Verified]`.** `src/features/check-ins/checkInDiff/index.ts` is a barrel file, against the project's no-barrel rule. `src/App.css`, `src/index.css` and `src/lib/validation/.gitkeep` are dead.

**Debug residue `[Verified]`.** None: no `console.*`, no commented-out code, no `TODO`, no `@ts-ignore`.

---

## 6. React and TypeScript

**Configuration `[Verified]`.** `strict: true`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `verbatimModuleSyntax`, project references, and a test tsconfig that includes `tests/` so tests are type-checked rather than only executed.

**Gap — indexed access is unsound.** `noUncheckedIndexedAccess` is off, so `database.coaches[0].id` is typed as non-optional. In a codebase that treats arrays as tables, this is the highest-value compiler flag still missing. `[Verified]`

**Gap — `any` in three form generics.** `useForm<Input, any, Values>` appears in `WorkoutContentForm`, `NutritionContentForm` and `CardioContentForm`. The `any` is React Hook Form's transformed-values generic, not a domain escape, but it is still an `any`. `[Verified]`

**Gap — four casts.** Two in `AddBodyMeasurementDialog` (`as unknown as BodyMeasurementFormInput`) and two in `MeasurementsSection` (`as unknown as boolean` on Recharts `dot`/`activeDot`). The Recharts ones are the real type hole: a render function is being forced through a boolean prop type. `[Verified]`

**Gap — `Plan` is not a discriminated union.** `type` and `content` are independent fields, so the compiler cannot connect `type === 'workout'` to `WorkoutPlanContent`. The code compensates with hand-written guards in `checkInDiff/types.ts`:

```ts
export function isWorkoutPlan(plan: Plan): plan is Plan & { content: WorkoutPlanContent } {
  return plan.type === 'workout'
}
```

The guards are well placed, but they assert the relationship rather than prove it, and a stored plan whose `type` and `content` disagree remains representable and type-safe. A discriminated union would make that state impossible. `[Proposed]`

**Positive `[Verified]`.** No `any` in application logic, no `Function()`, no `eval`, no `@ts-expect-error`. The generated route tree is the only file containing `as any`, and it is build output.

---

## 7. State management

**The split is correct where applied `[Verified]`.** Server state lives in TanStack Query; UI state lives in Zustand; selectors are atomic everywhere (`useUiStore((s) => s.theme)`, never the whole store).

**One domain store breaks the rule `[Verified]`.** `tagStore` holds custom tags — domain data — while `getAllTags` exists in the data layer. The UI writes to the store, so there are two sources of truth and they can disagree after a reload or a mutation.

The SPEC now defines the correct contract: coach custom tags live in the fixture database, are read with `getCustomTags`/`getAllTags`, and are registered from `createClient` and `updateClientTags` by an internal `registerCustomTags`. The code has not caught up; the migration is T2. `[Owner-confirmed design, Verified code lag]`

**One store is effectively dead `[Verified]`.** `useToastStore` is referenced only by tests. `ToastHost` keeps a local `hiddenIds` set instead, while still importing `MAX_VISIBLE_TOASTS` from the same store module. Two visibility mechanisms coexist: the local one works, the store one is untested in production use. Either wire it or delete it — keeping both is the worst option.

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
| Barrel file in `checkInDiff`          | Minor violation                                        |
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

**Inconsistent dismissal semantics `[Verified]`.** In `ToastHost`, the X button hides a toast locally via `hiddenIds`, while "Don't show again" persists `dismissed` through a mutation. Two adjacent controls with different lifetimes and no explanation.

---

## 10. Edge cases

| #   | Case                                | Current behaviour                                                       | Assessment                                      |
| --- | ----------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------- |
| 1   | Archive the last row on page 2      | Page stays 2; table renders empty                                       | Missing clamp                                   |
| 2   | Streak across a DST fall-back day   | `<= 86_400_000` comparison breaks the streak on a 25-hour day           | Real but rare                                   |
| 3   | Nutrition sums with decimals        | Schema allows decimals; strict `!==` comparison can reject `0.1 + 0.2`  | Preventable                                     |
| 4   | Delete a plan that has check-ins    | Check-ins kept with a dangling `planId`; inbox silently skips the group | Intentional data rule, undisclosed UI behaviour |
| 5   | Compliance with zero check-ins      | `expected = 0`, card renders "—"                                        | Honest                                          |
| 6   | Latest check-in is old              | Streak counts back from the latest check-in, not from today             | Matches the spec                                |
| 7   | Empty client list vs filtered-empty | Distinct messages                                                       | Good                                            |
| 8   | Search scope                        | Also matches `intakeNotes`, wider than the spec list                    | Harmless                                        |
| 9   | Client id is not a UUID             | Not-found state before any query                                        | Good                                            |
| 10  | Client belongs to another coach     | Same not-found state; no existence oracle                               | Good                                            |

---

## 11. Testing quality

**Breadth `[Verified]`.** 283 tests in 34 files, covering the data layer, feature logic, integration flows, stores and components. **280 pass, 3 fail on 2026-12-04**; a repeat run the same day reported 254 pass, 4 fail, so the failing set varies between runs.

**The failures are date rot, not regressions `[Verified, 2026-12-04]`.** `tests/unit/features/plans/planSchema.test.ts` and `tests/integration/planBuilder.test.tsx` hardcode a checkpoint date of `2026-12-01`. The schema rejects dates before today, so the tests passed until that date became the past and then failed without any code change. The suite is therefore calendar-dependent: it will break again whenever another hardcoded date expires. The fix is relative dates (`addDays(new Date(), 7)`) plus a fake clock where the exact value matters.

**Strengths `[Verified]`.**

- Integration tests render the real router with `createMemoryHistory`, a fresh `QueryClient`, and `resetDatabase()` in `beforeEach`.
- `clientPage` covers invalid UUIDs, unknown ids and foreign-coach ownership.
- The diff engine has 13 tests across both comparison modes and all three plan types.
- Validation schemas are tested directly, including the meal-sum rule.

**Gaps `[Verified]`.**

- Subscription offers are covered at the data and page level, and the Notifications page has filter, navigation, message and dismiss coverage. Still untested: the tag-editing dialog, the progress add dialogs, and the plan content forms.
- No E2E coverage for `/subscriptions`, `/notifications` or `/settings`.
- No coverage tool, so no percentage is available.
- No automated accessibility tests.
- `tests/unit/setup.test.tsx` tests the harness rather than the application.
- One test locks in a bug: "marks the plan active on update" in `tests/unit/data/plans.test.ts`.

**E2E is red `[Verified, 2026-12-04]`.** 1 passed, 3 failed:

| Test                                    | Cause                                                                                  | Introduced by Milestone 7 |
| --------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------- |
| `appShell` navigation                   | Home's "View all clients" link made `getByRole('link', { name: 'Clients' })` ambiguous | Yes                       |
| `clientsPage` create/archive/reactivate | The toast stack overlays the page header action and intercepts clicks                  | Yes                       |
| `planBuilder` create/assign/edit        | Same overlay                                                                           | Yes                       |

Both causes are real user-facing issues, not test flakiness: a laptop-height viewport with five notifications cannot click the header actions. The fix belongs in T1 and includes scoping navigation locators to the sidebar landmark.

**Assessment.** The unit and integration layers are genuinely good for a project this size, with two maintenance problems that undermine them: three tests depend on a date that has passed, and the browser layer is thin, broken, and covers none of the most recently built surface — which is precisely where the regressions occurred.

---

## 12. Performance

**Build output `[Verified]`.**

- One JavaScript chunk: **1.20 MB minified, 353 KB gzip**, with Vite's chunk-size warning.
- No `lazy()` or `Suspense`; all eight routes are eagerly imported.
- Recharts, dnd-kit and the Radix primitives are in the initial payload even when a visitor only opens the Home screen.

**Runtime `[Verified]`.**

- Only six `memo`/`useMemo`/`useCallback` in `src/`, four of them in the shadcn carousel — no premature optimisation.
- Home runs `checkAndArchiveExpiredPackages` on mount and invalidates three key namespaces unconditionally, including when the sweep archives nothing. Every Home visit therefore triggers refetches.
- The client list fetches every row (`pageSize = Number.MAX_SAFE_INTEGER`), then filters, sorts and slices in memory.

**Assessment.** At eight clients and local data, none of this is felt. The bundle is the exception: it is the first thing a reviewer experiences. The other two become problems at real scale, not before.

**Proposed `[Proposed]`.** Lazy-load `/plan-builder`, `/check-ins`, `/notifications`, `/subscriptions` and `/settings`; keep Home and Clients eager. Skip the invalidation when the sweep returns no archived clients. Move list filtering into the data function when a real backend exists.

---

## 13. Security and reliability

**Surface `[Verified]`.** No secrets, no `.env*` files, no hardcoded credentials, no Supabase client initialised. No `dangerouslySetInnerHTML`, `eval`, `new Function`, or `innerHTML`. `localStorage` holds only `ares-theme`.

**Route hardening `[Verified]`.** The client route validates the parameter as a UUID before querying, then checks coach ownership. Invalid, unknown and foreign ids render the same not-found state.

**Authentication `[Owner-confirmed scope]`.** There is none. Every route is accessible and the data layer assumes one coach. The client-page check is defence in depth, not access control. Release 2 replaces it with Supabase Auth and Row-Level Security; the UI check remains as an additional layer.

**Dependencies `[Verified]`.** `framer-motion`, `@supabase/supabase-js` and eight individual `@radix-ui/*` packages (avatar, checkbox, dropdown-menu, label, popover, select, tabs, toast) are installed but unused. The `radix-ui` meta-package is used by nine shadcn primitives, and `@radix-ui/react-dialog` is used directly by `SidebarDrawer`. The unused packages add supply-chain surface with no current benefit.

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

| #   | Item and evidence                                                                                                                          | Priority | Engineering impact                                                                                              | Recommended action                                                                                  | Depends on            | Milestone     |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | --------------------- | ------------- |
| 1   | `updatePlan` sets `isActive = true` (`src/data/plans.ts:59`; a test asserts this behaviour)                                                | H        | Several plans of one type can be live; compliance and plan cards read the wrong plan                            | Remove the assignment; rewrite the test to assert `isActive` is unchanged                           | —                     | T4            |
| 2   | Compliance measures item adherence only (`src/data/progress.ts:114-146`)                                                                   | H        | The reported rate does not reflect check-in cadence; the owner wants both metrics                               | Define the cadence formula, add expected check-in counts, update SPEC §3.8, the card and tests      | #1                    | Post-T4       |
| 3   | Plan mutations do not invalidate `progressKeys.compliance` (`useUpdatePlan`, `useDeletePlan`, `useAssignPlanToClient`)                     | H        | Compliance cards stay stale after a plan edit, delete or assignment                                             | Add the compliance key to each `onSuccess`                                                          | —                     | T1            |
| 4   | `tagStore` holds domain data (`TagPicker.tsx`, `routes/clients/index.tsx`) while SPEC §4.2 defines the data-layer contract                 | H        | Two sources of truth; tags diverge after reload or mutation                                                     | Implement `getCustomTags` / `registerCustomTags`, add `customTags` to fixtures, delete the store    | SPEC contract (done)  | T2            |
| 5   | No Error Boundary and no route `errorComponent` (0 hits in `src/`)                                                                         | H        | A render exception blanks the whole application                                                                 | Add a boundary in `__root.tsx` plus a test                                                          | —                     | T1            |
| 6   | Store objects are shared with the query cache (`fixtures/index.ts`, `clients.ts:59-63`)                                                    | H        | UI correctness depends on invalidation timing; behaviour will change when a network layer returns fresh objects | Return shallow copies from read functions                                                           | —                     | Proposed      |
| 7   | E2E suite red: 3 of 4 tests fail (Playwright run 2026-12-04)                                                                               | H        | No browser-level regression safety; M7 regressions shipped undetected                                           | Scope navigation locators to the sidebar; constrain the toast stack so it cannot cover page actions | Toast layout refactor | T1            |
| 8   | Tests hardcode `2026-12-01` (`planSchema.test.ts`, `planBuilder.test.tsx`); count varies per run                                           | M        | The suite fails as soon as the date passes, with no code change                                                 | Use relative dates or a fake clock                                                                  | —                     | T1            |
| 9   | Feature dependency cycles (`clients ↔ check-ins ↔ plans`, `plans ↔ plan-builder`, `plans → progress → check-ins`)                          | M        | Features cannot be reasoned about, tested or lazy-loaded in isolation                                           | Extract Client Page composition and shared plan editing into neutral modules                        | —                     | Refactor (M9) |
| 10  | One 1.20 MB bundle, no code splitting (`pnpm build`)                                                                                       | M        | 353 KB gzip before the first screen                                                                             | Lazy-load `/plan-builder`, `/check-ins`, `/notifications`, `/subscriptions`, `/settings`            | —                     | M9            |
| 11  | `getDatabase().coaches[0]` hardcoded in `clients.ts` and `coach.ts`                                                                        | M        | Every call site becomes a tenant boundary; a missed one is a cross-tenant read                                  | Centralise identity behind `getCurrentCoach()`                                                      | Supabase Auth         | v2            |
| 12  | `Plan.type` and `Plan.content` are independent fields (`types.ts`)                                                                         | M        | A plan whose type and content disagree is representable and type-safe                                           | Model `Plan` as a discriminated union                                                               | Schema change         | v2            |
| 13  | `noUncheckedIndexedAccess` is off (`tsconfig.app.json`)                                                                                    | M        | Indexed access is unsound in a codebase that treats arrays as tables                                            | Enable it and fix the affected sites                                                                | —                     | Cleanup       |
| 14  | Four files exceed the 150–200 line guideline (273 / 272 / 251 / 246)                                                                       | M        | Harder to review and test; logic and view are mixed                                                             | Extract hooks or subcomponents                                                                      | —                     | Refactor      |
| 15  | Recharts `as unknown as boolean` casts (`MeasurementsSection.tsx:182-183`)                                                                 | M        | Render props are forced through the wrong type                                                                  | Introduce a typed wrapper for `dot` / `activeDot`                                                   | —                     | Cleanup       |
| 16  | Untested M7 UI: tag-editing dialog, progress add dialogs and plan content forms (subscriptions and the notifications page are now covered) | M        | Regressions ship unseen in the remaining screens                                                                | Add component tests                                                                                 | —                     | T1 / M9       |
| 17  | `useToastStore` is unused while `ToastHost` keeps local `hiddenIds`                                                                        | L        | Two visibility mechanisms with different lifetimes                                                              | Wire the store or delete it                                                                         | —                     | Cleanup       |
| 18  | `PLAN_TYPE_LABELS`, `formatSigned`, `startOfToday` duplicated                                                                              | L        | Labels and formatting drift over time                                                                           | Extract shared constants and helpers                                                                | —                     | Cleanup       |
| 19  | Barrel file in `checkInDiff` (`index.ts`)                                                                                                  | L        | Defeats tree-shaking, against the project rule                                                                  | Import directly from each module                                                                    | —                     | Cleanup       |
| 20  | Dead files: `App.css`, `index.css`, `lib/validation/.gitkeep`                                                                              | L        | Noise and confusion                                                                                             | Delete                                                                                              | —                     | T2            |
| 21  | Unused dependencies: 8 individual `@radix-ui/*`, `framer-motion`, `@supabase/supabase-js`                                                  | L        | Extra supply-chain surface and install time                                                                     | Remove until needed                                                                                 | —                     | T2            |
| 22  | Home invalidates three query namespaces on every mount (`useCheckAndArchiveExpiredPackages`)                                               | L        | Refetches even when the expiry sweep archived nothing                                                           | Skip invalidation when the result is empty                                                          | —                     | M9            |
| 23  | Pagination does not clamp after archiving (`clients/index.tsx`)                                                                            | L        | Archiving the last row on page 2 leaves an empty table                                                          | Clamp to the last valid page                                                                        | —                     | Cleanup       |
| 24  | Streak breaks across a DST fall-back day (`checkInStats.ts`)                                                                               | L        | A 25-hour day ends the streak                                                                                   | Compare calendar dates, not millisecond deltas                                                      | —                     | Cleanup       |
| 25  | Decimal macro sums compared with strict `!==` (`validation/plan.ts`)                                                                       | L        | Valid decimal targets can be rejected                                                                           | Compare with an epsilon                                                                             | —                     | Cleanup       |

Excluded by owner decision: fixture seed size (temporary data, deleted when Supabase lands) and the absence of auth, CI, deployment and the client app (roadmap, not debt).

---

## 16. Weaknesses

1. **The test suites do not protect the product.** Three of four E2E tests fail, the newest routes have no browser coverage, and three unit tests fail purely because a hardcoded date expired. Every regression in Milestone 7 was found by a human, not by CI.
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
- Invalidate compliance from plan mutations.
- Add an Error Boundary and a route error component.
- Clamp pagination after a deletion or archive.

**Architecture (medium)**

- Return copies from read functions.
- Break the feature cycles with a Client Page composition layer and a shared plan-editing module.
- Complete the custom-tag migration per the new SPEC contract.
- Centralise coach identity.

**Performance (medium)**

- Lazy-load five routes; keep Home and Clients eager.
- Skip the expiry-sweep invalidation when nothing was archived.

**Quality (small)**

- Enable `noUncheckedIndexedAccess`.
- Replace the Recharts casts with a typed wrapper.
- Extract the duplicated label and formatting helpers.
- Remove dead files and unused dependencies.

**Testing (medium)**

- Scope E2E locators to the sidebar.
- Add browser tests for subscriptions, notifications and settings.
- Add component tests for the untested dialogs.
- Configure coverage so the project can state a real number.

**Process (already started)**

- The docs-sync gate in `AGENTS.md` §6.1 keeps the two documents honest at task granularity, with a full re-audit reserved for milestone boundaries.

---

## 18. Prioritised roadmap

| Order | Item                                                                     | Why first                                                          | Effort | Risk   |
| ----- | ------------------------------------------------------------------------ | ------------------------------------------------------------------ | ------ | ------ |
| 1     | **T1 — restore the suite**                                               | Everything after this is blind without a working browser layer     | S      | Low    |
| 2     | **T2 — rule-compliance cleanup** (tags, fonts, casts, splits, dead code) | The tag contract just changed; migrating now is cheaper than later | M      | Medium |
| 3     | **T4 — one active plan per type**                                        | Small, high correctness value; also fixes compliance inputs        | S      | Low    |
| 4     | **Compliance: both metrics**                                             | Requires T4 to be trustworthy; touches spec, data, UI and tests    | M      | Medium |
| 5     | **T3 — manual check-in entry**                                           | Largest remaining feature; benefits from T1's browser base         | L      | Medium |
| 6     | **M8 — settings and coach profile**                                      | Low risk, visible completeness                                     | M      | Low    |
| 7     | **M9 — search UI, activity log, CI, performance, accessibility**         | CI last is fine; lazy routes should not wait if the demo is public | L      | Low    |
| 8     | **Release 2 — Supabase, auth, client app**                               | Out of scope now                                                   | XL     | High   |

**Two reorderings worth arguing for:** add the Error Boundary with T1 rather than M9 (it is ~40 lines and one test), and lazy-load the heavy routes before the "polish" milestone, because first-load size is the most visible quality signal a reviewer has.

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
- **The code has been type-checked, linted, built and unit-tested.** 255 of 258 tests pass; the three failures come from hardcoded past dates. The browser layer is also failing, and this document says so rather than presenting the suite as green.
- **This assessment was produced by reading the code and running the gates**, not by trusting the project's own descriptions. Where the spec and the implementation disagree, both are reported.

The value of the exercise is not that AI can generate a large React app. It is that a written spec, enforced quality gates and an honest audit make the result reviewable.
