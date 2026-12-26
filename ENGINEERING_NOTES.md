# Engineering Notes — Ares Coach App

A candid assessment of the Release 1 codebase: what is strong, what is weak, what was traded away, and what to fix next.

> **Document status** - verified against `46bdbfa` (last code commit) on 2026-12-26.
> Gates: lint 0 · format clean · types 0 · unit 481/481 · build ok · E2E 21/21.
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

The weakest parts are the ones a portfolio reviewer notices first: no CI to keep the now-green suites green, and a few secondary query lookups that still rely only on the global error toast. (The third former item — the 1.22 MB single bundle — was fixed in **9.4**, 2026-12-22: all 8 routes are code-split and Home route JS fell 354,815 → 145,541 gzip bytes, §12. The fourth — partial per-screen query error states — was fixed in **9.5**, 2026-12-26: one shared `QueryErrorState` with `Try again` at 21 sites across 21 files, the global toast stays as the safety net.) The `one active plan per type` rule violation was fixed in **T4** (2026-12-15). Compliance now reports both **adherence** and **cadence** per plan type after **C2** (2026-12-15). **Milestone 8** (2026-12-16, refined 2026-12-17) replaced the Settings placeholder with profile editing, the coach-wide toast-popup switch and a display-only tier badge; changing the tier and audio cues are deferred. **9.3** (2026-12-21) removed the three feature import cycles, made every data read and mutation result a deep copy, centralised the coach lookup behind `getCurrentCoach()`, enabled `noUncheckedIndexedAccess` and made `useDeletePlan` invalidate the check-in keys. **9.4** (2026-12-22) split all 8 routes into lazy chunks behind a pending skeleton, added intent preloading and Clients next-page prefetch, and recorded the measured before/after in §12. **9.5** (2026-12-26) extracted shared cards, forms, dialogs, validation helpers and `buildClientSummaries` (jscpd 346 → 174 duplicated lines after the 2026-12-26 helper reverts, §15), split long components into subcomponents, added per-screen query error recovery (the `retryFailedQueries` helper stays behind an `isError` guard because `refetch()` always runs `queryFn`), wired the cadence copy into assigned plan cards, added Framer Motion route and card-grid entrances with reduced motion (+27,583 gzip bytes of JS, within the ≤ 50 KB budget, §12), brought nested ternaries down from 22 to 19 and deleted 16 unnecessary `.gitkeep` files.

| Dimension              | Assessment                                                        |
| ---------------------- | ----------------------------------------------------------------- |
| Layering and data seam | Strong                                                            |
| TypeScript discipline  | Strong                                                            |
| Code organisation      | Good                                                              |
| Feature boundaries     | Good — acyclic, checked by `pnpm cycles`                          |
| State management       | Correct — TanStack Query for server state, Zustand for UI         |
| Error handling         | Good — typed results plus a boundary, 404 and error toast         |
| Performance            | Strong after 9.4: routes code-split with measured numbers (§12)   |
| Testing                | Good unit/integration breadth; 481/481 unit and E2E green (21/21) |
| Security               | Disciplined surface, but no authentication by design              |
| Accessibility          | Strong intent and implementation, not yet automated               |

**If only two things were fixed next:** add CI so the green suites stay green, and finish the few secondary query lookups that still rely only on the global error toast. Both are small. (The other former items — `updatePlan` promoting plans, the single bundle and partial per-screen query error states — were fixed in T4, 9.4 and 9.5.)

---

## 2. How this was assessed

- Read the application source, data layer, tests and configuration.
- Scanned for `any`, casts, `console.*`, `dangerouslySetInnerHTML`, `eval`, secret patterns, inline query keys, `ErrorBoundary`, `lazy()`/`Suspense`, and data-layer leakage outside `src/data/`.
- Built the feature import graph, the invalidation map for every mutation hook, and the entity relationships from `src/data/types.ts`.
- Ran the quality gates — oxlint, Prettier, `tsc -b --noEmit`, Vitest and Playwright — plus a production build.
- Counted files, exports, hooks, components, tests and test cases rather than estimating them.

A Vercel demo is deployed from `develop` at <https://ares-coaching-dashboard.vercel.app/> (static site, in-memory fixtures). It was not assessed here, and no staging or production environment from `main` exists. 9.4 (2026-12-22) added Playwright + CDP and Lighthouse measurement against production builds (`tests/perf/`); the results are in §12.

---

## 3. Architecture assessment

### 3.1 The seam is the real asset `[Verified]`

The data layer is ten modules exposing 53 functions, plus the internal `src/data/clone.ts` helper. `getDatabase()` and `seedDatabase()` are imported only inside `src/data/`; a scan of every other `.ts`/`.tsx` file finds zero references. No component calls a data function, and no query key is written inline.

That means the boundary is not aspirational. It is the actual dependency direction:

```
component → feature hook → data function → in-memory store
```

The benefit is concrete: replacing fixtures with Supabase touches ten modules and the `queryFn` bodies, not the UI. The cost is also concrete, and it is covered in §3.4 and §14.

### 3.2 Feature boundaries are acyclic `[Verified, 2026-12-21]`

Ten feature modules, and the import graph has **0 cycles** (`pnpm cycles`: "No feature import cycles found across 10 feature folders."). Before 9.3 the graph had one strongly connected component of five features (`clients`, `check-ins`, `plans`, `plan-builder`, `progress`), containing three cycle paths:

```
clients ↔ check-ins ↔ plans
plans ↔ plan-builder
plans → progress → check-ins
```

Two causes, both fixed in 9.3:

1. **Composition filed under the wrong owner.** `ClientOverviewSection` and `ClientNotesSection` (and the other five Client Page sections) lived under `clients/components/` but render check-in, plan and progress data. They now live in `src/features/client-page/components/`.
2. **Shared plan UI owned by one side.** `EditPlanDialog` imported `PlanMetaFields` from `plan-builder/`, while `plan-builder` imported plan hooks and cards from `plans/`. The shared plan-editing surface — meta fields, content forms, form models, summary, submit and sortable list editor, 13 files — now lives in `src/features/plan-editing/components/`.

The remaining cross-feature edges are DAG-only:

```
client-page → check-ins, clients, plans, progress
check-ins → clients, plans
plan-builder → clients, plan-editing
plans → plan-editing
progress → check-ins
subscriptions → clients
```

**Enforcement:** `scripts/check-feature-cycles.mjs` (zero dependencies, Tarjan SCC over `src/features/*`, run with `pnpm cycles`) is wired into `.husky/pre-push`. A new feature-to-feature cycle fails the hook.

**Measured (9.3, 2026-12-21):** feature import cycles **1 SCC of 5 features → 0 cycles** across 10 feature folders; tool `pnpm cycles` (`scripts/check-feature-cycles.mjs`), commits `edc7fb5` and `7501a7b`.

### 3.3 Identity is centralised in one function `[Verified, 2026-12-21]`

`getCurrentCoach()` is the single public accessor for the mocked coach. A private `requireCurrentCoach()` in `src/data/coach.ts` reads `getDatabase().coaches[0]` and throws an invariant error if the fixture coach is missing; `getCurrentCoach()` returns a deep copy. `clients.ts` uses `getCurrentCoach().id` instead of `getDatabase().coaches[0].id`, and `subscriptions.ts` compares against `getCurrentCoach().id`. A scan finds `coaches[` only in `src/data/coach.ts`. The shared `useCoach` query hook moved from `features/settings/hooks/` to `src/hooks/useCoach.ts`.

This keeps the single-coach assumption in one place for v1 and leaves one seam to replace with a real session in v2.

### 3.4 Reads return copies, not store objects `[Verified, 2026-12-21]`

**Resolved in 9.3.** `getDatabase()` still returns the singleton by reference and mutations still write store rows in place, but every data read and every mutation result returns a deep copy (`structuredClone`) through the internal helper `src/data/clone.ts`. `getCurrentCoach()` was upgraded from a shallow copy to a full deep copy, and `logCheckIn` clones its input. The query cache therefore never holds a store row, and the stale-screen failure mode described in earlier audits is gone.

`useNotifications` dropped its `structuralSharing: false` workaround because a fresh object per read lets React Query detect the change normally. `tests/unit/data/copyIsolation.test.ts` covers 20 cases across reads, mutation results and mutation inputs. Mutations keep using raw internal lookups (`findClient`, `getPlanById`, direct `database.*.find`) and never call the cloned public reads.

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

The pattern is consistent across all 44 feature hook files: synchronous data functions wrapped in `Promise.resolve`, typed outcomes, and invalidation in `onSuccess`. It is the most uniform part of the codebase.

**Request cancellation — v2 contract rule (owner decision 2026-12-20).** TanStack Query passes an `AbortSignal` to each query function. In v2, read functions accept an optional `{ signal }` second argument and hooks forward it (with Supabase: `.abortSignal(signal)`). Debounced search keeps the previous data while the user types. Mutations are never cancelled. In v1 the data functions are synchronous, so there is nothing to cancel. **9.3 decision (2026-12-21):** no shared `Promise.resolve(...)`/`AbortSignal` helper is added in v1; one small helper that all hooks use stays a v2 candidate alongside signal forwarding.

---

## 4. Strengths

1. **Layering is real, not decorative.** Zero leakage of the store outside `src/data/`; zero inline query keys. `[Verified]`
2. **Typed outcomes instead of exceptions** for every expected business failure, applied across 53 functions. `[Verified]`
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

**Naming and structure `[Verified, 2026-12-26]`.** Consistent, intention-revealing names; feature-local pure modules (`clientFilters`, `clientSort`, `checkInStats`, `checkInGroups`, `checkInDiff/*`); explicit return types on exported functions (TanStack Query hooks excepted by project rule). `src/lib/checkInCadence.ts` holds `CADENCE_LABELS` and `CADENCE_DESCRIPTIONS`, moved out of `features/check-ins/` in 9.5 so `plans` can import it without a feature cycle and wired into the assigned plan cards; `tests/unit/features/plans/PlanCard.test.tsx` tests it directly. `buildClientSummaries` lives in `src/features/check-ins/checkInSummaries.ts` (moved out of `CheckInInbox.tsx` on 2026-12-26) with `tests/unit/features/check-ins/checkInSummaries.test.ts`.

**File size `[Verified, 2026-12-26]`.** Every non-exempt hand-written file is inside the project's 150–200 line guideline except `src/styles/globals.css` (288 lines, explicit owner exception, §12). The four files that exceeded it in the Milestone 7 audit were split in T2, each along a single responsibility:

| Before                         | Lines | After                                                                                       |
| ------------------------------ | ----- | ------------------------------------------------------------------------------------------- |
| `AddProgressPhotoDialog.tsx`   | 273   | `ProgressPhotoFields` + shared `ConfirmDeleteDialog` / `DialogFormActions` (dialog now 183) |
| `AddBodyMeasurementDialog.tsx` | 272   | `MeasurementDetailsFields` + shared delete/actions (dialog now 186)                         |
| `ClientCheckInModal.tsx`       | 251   | `checkInGroups` (pure grouping), `CheckInTypeGroupSection` (accordion body)                 |
| `ClientTable.tsx`              | 246   | `ClientRow` and `ClientTableHead` (header + skeleton)                                       |

The fixture seed was also split from one 1,287-line file into per-entity modules (`clients`, `plans`, `checkIns`, `progress`, `packages`, `activityLogs`, `offers`, `toasts`, `coach`, `dates`) behind the same `seedDatabase()` entry point. The remaining files above 200 lines in that audit are data declarations (`src/data/fixtures/plans.ts`, `checkIns.ts`), `src/data/types.ts`, `src/components/ui/date-picker.tsx` and `carousel.tsx` (under the exempt `components/ui/` folder) and `src/styles/globals.css`. **9.5 file review (2026-12-26):** `src/data/progress.ts` (216 lines) was reviewed and left cohesive; `AssignPlanDialog.tsx` was split into `AssignPlanDialog.tsx` (97 lines) and `AssignPlanForm.tsx` (119 lines) on 2026-12-26; `MeasurementsContent.tsx` (178) and `ProgressPhotosContent.tsx` (123) were extracted the same day; `src/styles/globals.css` is 288 lines and remains over 200 by explicit owner exception. No other non-exempt hand-written file exceeds 200 lines.

**Duplication `[Verified, 2026-12-26]`.** `PLAN_TYPE_LABELS`, `formatSigned` and `startOfToday` were each defined more than once. T2b extracted them: the labels live in `src/lib/planPresets.ts`, the two helpers in `src/lib/utils.ts`. `[Verified, 2026-12-10]` The 2026-12-22 audit's jscpd figure (19 clones / 192 lines) was not reproduced; with `pnpm dlx jscpd@4 src` the clean baseline `cbc1a63` measured **24 clones / 346 lines (1.79%) across 310 files** and the 9.5 tree measures **12 clones / 174 lines (0.86%) across 327 files** after the 2026-12-26 cleanups. The remaining clones are three small JSX snippets among the plan content forms, one upstream shadcn `alert-dialog.tsx` / `dialog.tsx` pair, and duplicated hook bodies after the invalidation/offer helper reverts. Shared code that remains from 9.5: `CardActions`, `FormSubmitButton` (replaces `PlanContentSubmit`), `MotionGrid` / `MotionGridItem`, `DeletePlanDialog`, `QueryErrorState`, `retryFailedQueries`, validation helpers in `src/lib/validation/plan.ts` and `progress.ts`, `formatCountDelta`, and `buildClientSummaries`. The invalidation/offer helpers (`clientInvalidation.ts`, `progressInvalidation.ts`, `packageInvalidation.ts`, `offerInput.ts`, `useOfferForm.ts`) and shared skeleton components (`CardGridSkeleton`, `CheckInInboxSkeleton`) were reverted on 2026-12-26.

**Convention deviations `[Verified]`.** None outstanding: the `checkInDiff` barrel file and the dead `App.css`, `index.css` and `docs/design-system/.gitkeep` were removed in T2, and `src/routeTree.gen.ts` is excluded from lint instead of being edited.

**Debug residue `[Verified]`.** None: no `console.*`, no commented-out code, no `TODO`, no `@ts-ignore`.

---

## 6. React and TypeScript

**Configuration `[Verified]`.** `strict: true`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `verbatimModuleSyntax`, project references, and a test tsconfig that includes `tests/` so tests are type-checked rather than only executed.

**Resolved — indexed access is checked `[Verified, 2026-12-21]`.** `noUncheckedIndexedAccess` is enabled in both `tsconfig.app.json` and `tsconfig.test.json` (9.3), fixing 48 errors (application sites in `checkInGroups.ts`, `checkInStats.ts` and `ClientNotesSection.tsx`, plus test sites). Test helpers `firstItem` and `requireValue` live in `tests/helpers/collections.ts`. The fixture coach lookup now goes through `requireCurrentCoach()`, which narrows `coaches[0]` explicitly.

**`any` in form generics — resolved.** `useForm<Input, any, Values>` appeared in `WorkoutContentForm`, `NutritionContentForm` and `CardioContentForm`. T2 replaced the middle generic with `unknown` in the workout and nutrition forms, and T2b did the same for `CardioContentForm`; no `any` remains in application code. The generic is React Hook Form's transformed-values type, not a domain escape. `[Verified, 2026-12-10]`

**Casts — resolved `[Verified, 2026-12-10]`.** T2 removed most of them: the `as unknown as` casts in `AddBodyMeasurementDialog`, the intensity cast in `WorkoutContentForm`, the `watch()` and `FileReader.result` casts in `TimeUnitInput`/`PhotoDropzone`, the object casts in the two subscription hooks, and the `Tabs` value cast in `routes/clients/$clientId.tsx`. T2b replaced the last three — the Recharts `data`, `dot` and `activeDot` render props in `MeasurementsSection.tsx` — with narrowing guards built on the shared `isRecord` predicate. No non-`as const` cast remains in application code.

**Accessibility debt — `PhotoDropzone` is not a native button `[Verified, 2026-12-16]`.** `src/features/progress/components/PhotoDropzone.tsx` renders a `div` with `role="button"`, `tabIndex={0}`, `aria-label`, click handling and manual `Enter`/`Space` key handling, wrapping a hidden file input that is `tabIndex={-1}` and `aria-hidden="true"`. It is keyboard-operable and exposes a button role and accessible name, so it is **acceptable as a temporary pattern**, but a native `<button>`/`<label>` is preferable: native activation, focus and pointer semantics come for free, and `role="button"` on a `div` is a recurring automated-a11y warning. **Replacing it with a native control stays planned for Milestone 9.6** (also tracked in `PROJECT_CONTEXT.md` §9, A11y-4). Milestone 8 did not change its structure; it only moved the shared data-URL reader into `src/lib/imageFile.ts` for reuse by the coach profile photo field.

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

**The split is correct and complete `[Verified]`.** Server state lives in TanStack Query; app-wide UI state lives in Zustand (`uiStore` for theme/sidebar/filters, `actionToastStore` for short action feedback); selectors are atomic everywhere (`useUiStore((s) => s.theme)`, never the whole store). Component-local UI state stays in the component where it belongs — the 9.2 toast panel open state is local `ToastHost` state because the bell and panel are rendered by that one component.

**Custom tags are back in the data layer `[Verified]`.** T2 removed `tagStore`. Coach custom tags live in the fixture database (`customTags: { coachId, tag }[]`), are read with `getCustomTags`/`getAllTags`, and are registered from `createClient` and `updateClientTags` by an internal `registerCustomTags`. The Clients page and `TagPicker` read the merged list through `clientKeys.tags(coachId)`, so one mutation and one invalidation cover both the tag list and the client row.

**One toast mechanism, two deliberate controls `[Verified, 2026-12-09; updated 2026-12-20]`.** T1d deleted the unused `useToastStore` and inlined `MAX_VISIBLE_TOASTS` in `ToastHost`. The X button hides a popup for the session only (`hiddenIds`), while "Don't show again" persists `dismissed` through `useDismissToast`. The notification card always stays on the Notifications page because `getNotifications` ignores `dismissed` — closing a popup must never change a notification's state (owner decision recorded in `REPO_STATE.md`). **9.2 (2026-12-20)** replaced the always-visible stack with a top-bar bell button (active count, `Notifications, N active`, `aria-expanded`, `aria-controls="toast-panel"`) and a `section#toast-panel` rendered through a portal on `document.body`. `ToastHost` is mounted in `TopBar` and owns the bell, panel, local open state, Escape/focus return and the always-mounted `sr-only` polite live region. `shouldOpenToastPanel(activeCount, isDesktop)` (`toastPanel.ts`, `AUTO_OPEN_TOAST_LIMIT = 3`) sets the one-time default: open only on desktop (`min-width: 1024px`) with ≤3 active toasts; mobile always starts collapsed; later user toggles win and there is no auto-collapse. Closed content is `inert` + `invisible`, slides off-screen (`translate-x-full`), and cannot take focus or add horizontal scroll; the 5-visible cap and overflow counter remain. `ToastCard` is a presentational `<li>`; no store, schema, data-access, query-key or dependency change.

**Notifications are generated once per app open `[Verified, T1b 2026-12-14]`.** The seed is no longer the only source. `syncCoachNotifications(coachId)` lives in `src/data/toasts.ts`, calls `checkAndArchiveExpiredPackages`, and creates one `package_expired` toast per newly archived client plus one `plan_overdue` toast per active assigned plan past its checkpoint date. `toastIssueKey` (type + client + plan type + trigger date) is the single duplicate rule, so the same issue is never created twice and v2 can map the tuple to a UNIQUE constraint. `useSyncCoachNotifications` runs it in the root layout, once per app open, and invalidates `toastKeys`, `clientKeys` and `subscriptionKeys` on success. Home no longer runs the sweep, so opening any route applies expiries.

**Coach profile and popup preference `[Verified, 2026-12-17]`.** `updateCoachProfile(coachId, profile)` and `setToastPopupsEnabled` mutate the stored coach through one internal `findCoach` helper, and `getCurrentCoach()` returns a deep copy (`structuredClone`) rather than the mutable fixture object. That copy is what makes the Settings switch update `ToastHost` immediately: `useCoach` now uses `settingsKeys.coach()` with normal structural sharing, invalidation produces a new reference, and `ToastHost` checks `coach?.toastPopupsEnabled === false` directly. Before this, the fixture object was mutated in place, so the cached reference never changed and a later unrelated render was needed to hide the popups. The profile form validates at the boundary with `coachProfileSchema` (`src/lib/validation/coach.ts`): name and email are required, the bio is trimmed and capped at 500 characters with a live counter. The photo input stays hidden behind an **Add photo / Change photo** button, clicking the existing avatar opens a modal viewer, and Delete clears it; the file is read through the shared `src/lib/imageFile.ts` helper (image type and 8 MB checks) into a data URL, the v1 pattern also used for progress photos; a cleared bio or photo removes the field. The tier is a display-only badge — changing it is deferred until the business model is final.

**Deep-copy and structural-sharing behaviour `[Verified, 2026-12-21]`.** `getCurrentCoach()` returns a deep copy (`structuredClone`) of the stored coach, and every other data read and mutation result does the same. `useCoach` leaves `structuralSharing` at its default `true` (the explicit `false` was only the earlier workaround). On invalidation React Query compares the new copy structurally: unchanged values reuse the previous cached reference, while a real coach change stores a new top-level object and re-renders every mounted `useCoach` consumer — the route shells, Settings, Sidebar, `ToastHost`, and the client/plan/subscription dialogs (16 files import `@/hooks/useCoach` after the hook moved to `src/hooks/useCoach.ts`). This is the deliberate cost of real-time updates: the cache never aliases the store and the popup switch responds without another interaction. `useNotifications` also uses default structural sharing again; the 9.3 read-copy change removed its `structuralSharing: false` workaround.

**Action feedback is consistent `[Verified]`.** `useActionToastStore` is used across the feature components, so every data-changing action produces feedback through one mechanism.

**v2 planned notes `[Owner-confirmed, 2026-12-22]`.** Optimistic updates will use TanStack Query's `onMutate` rollback pattern plus React 19 `useOptimistic` for local transitions. In v1 every data function is synchronous, so no mutation can be faster than it already is and no optimistic layer is added. Request cancellation stays as recorded in `SPEC.md` §4.2 (v2 read functions accept an optional `{ signal }`).

---

## 8. Patterns and abstractions

| Pattern                               | Assessment                                                                                                         |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Typed `Result` / `ActionResult`       | Consistently applied; the main error-handling strategy                                                             |
| Copy-on-assign                        | Correct and enforced                                                                                               |
| Computed diff                         | Correct, pure, tested                                                                                              |
| Boundary-only validation              | Correct; data functions trust callers                                                                              |
| Shared form primitives                | Good; reduces duplication                                                                                          |
| Shared query error state              | `QueryErrorState` + `retryFailedQueries` at 21 sites; helper kept behind `isError` guard (9.5)                     |
| Shared cards, dialogs and controls    | `CardActions`, `DeletePlanDialog`, `FormSubmitButton`, `MotionGrid`                                                |
| Shared validation helpers             | Validation helpers in `lib/validation/plan.ts` and `progress.ts`; invalidation/offer helpers reverted (2026-12-26) |
| One segmented control for six pickers | Good; genuine reuse                                                                                                |
| Query-key factories                   | Excellent; no ad-hoc keys                                                                                          |
| Feature-local pure modules            | Good; matches the intended structure                                                                               |
| Barrel files                          | None; the `checkInDiff` barrel was removed in T2                                                                   |
| Error screens                         | `ErrorBoundary`, `RouteError` and `NotFound` share one pattern (T1c)                                               |

**The strongest pattern is the typed-result-to-toast mapping.** Components translate a machine-readable `reason` into a message and nothing more. Business logic does not leak into the view, and the view does not guess at business state.

---

## 9. Error handling

**What works `[Verified]`.** Every expected failure is modelled. `updatePlan` returns `plan_not_found`; `renewClientPackage` returns `client_not_found` or `package_not_found`; validation failures are field-level and accessible.

**Unexpected failures `[Verified, T1c 2026-12-14]`.** A top-level `ErrorBoundary` wraps the shell and resets when the pathname changes. The router's `defaultErrorComponent` shows the same `RouteError` screen for a failing page, and unknown URLs render `NotFound`. Both screens move focus to their heading. The global Query and Mutation caches push one generic, non-blocking error toast, deduplicated by message. A failed query only toasts when it has no cached data to keep showing; a failed mutation always toasts. No stack trace reaches the UI.

**Per-screen error states `[Verified, 2026-12-26]`.** 9.5 replaced the partial coverage with one shared `QueryErrorState` (`role="alert"` message + **Try again**) and `retryFailedQueries(...queries)` (`src/lib/queryRetry.ts`), rendered at **21 sites across 21 files** (14 feature components + 7 route files; Clients is covered through `ClientTable`). 10 call sites use the helper; the others call `refetch()` directly. The helper calls `refetch()` only for queries with `isError`, because TanStack Query `refetch()` always runs `queryFn` (and can restart an in-flight fetch), so a healthy-query refetch would duplicate requests; the guard stays as a keep rule. Integration tests cover Home retry recovery and progress-photo retry reload. A few secondary lookups (for example tag options) still rely on the global error toast; the global toast stays as the safety net, not a replacement for screen-level recovery.

**Why the asymmetry existed `[Inferred]`.** The application was built around failures it could predict. A synchronous fixture layer cannot fail asynchronously, so error paths were never exercised in practice. T1c added the safety net and 9.5 closed the per-screen recovery gap on every main screen.

**Dismissal semantics are deliberate, not accidental `[Verified, 2026-12-09; updated 2026-12-21]`.** The X button hides the popup for the session and leaves the notification unread; "Don't show again" persists `dismissed` and only stops the popup. Before 9.3 the fixture layer handed the same object references to the query cache, so the Notifications query needed `structuralSharing: false` to update an open page immediately. 9.3 returns deep copies from every read and mutation result, so `useNotifications` uses default structural sharing and dismissing from a popup still updates the open page.

---

## 10. Edge cases

| #   | Case                                                      | Current behaviour                                                                                                                                                                        | Assessment                                                                                           |
| --- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 1   | Archive the last row on page 2                            | The list clamps to the last existing page instead of rendering an empty table                                                                                                            | Fixed in T5                                                                                          |
| 2   | Streak across a DST fall-back day                         | The streak compares local calendar day numbers, so a 25-hour day neither breaks nor extends it                                                                                           | Fixed in T5; strict TDD                                                                              |
| 3   | Nutrition sums with decimals                              | Calories and macros are whole numbers, so the strict sum check is exact                                                                                                                  | Fixed in T5                                                                                          |
| 4   | Delete a plan that has check-ins                          | Check-ins kept and shown in inbox and client tab, marked `(deleted)`, without deltas; Client Page tab uses one `Deleted plan` heading                                                    | Fixed in T5; grouping accepted 2026-12-19                                                            |
| 5   | Compliance with zero denominators                         | Each metric with `expected = 0` renders "—" independently (no logged items / no due periods)                                                                                             | Honest; kept in C2                                                                                   |
| 6   | Latest check-in is old                                    | Streak counts back from the latest check-in, not from today                                                                                                                              | Matches the spec                                                                                     |
| 7   | Empty client list vs filtered-empty                       | Distinct messages                                                                                                                                                                        | Good                                                                                                 |
| 8   | Search scope                                              | Clients-list search also matches `intakeNotes`, wider than the agreed list                                                                                                               | Narrowing to name/phone/email moved to Milestone 10 (2026-12-20)                                     |
| 9   | Client id is not a UUID                                   | Not-found state before any query                                                                                                                                                         | Good                                                                                                 |
| 10  | Client belongs to another coach                           | Same not-found state; no existence oracle                                                                                                                                                | Good                                                                                                 |
| 11  | Template edited after assignment                          | Assigned copies are unchanged (copy-on-assign); the edit and assign dialogs explain this                                                                                                 | By design; the dialogs explain it                                                                    |
| 12  | Positive change in a check-in item                        | Counted as `changed`, so it lowers adherence                                                                                                                                             | Deferred future rule (owner, 2026-12-15); documented                                                 |
| 13  | Workout rest / cardio-nutrition free day                  | Counts as a missed cadence period when due                                                                                                                                               | Deferred future rule (owner, 2026-12-15); documented                                                 |
| 14  | Coach clears bio or profile photo                         | The field is removed from the stored coach on save                                                                                                                                       | Matches SPEC §3.13                                                                                   |
| 15  | Profile photo is not an image or >8MB                     | Rejected before save with an inline alert                                                                                                                                                | Shared check with PhotoDropzone                                                                      |
| 16  | Coach turns toast popups off                              | Popups stop rendering; notifications are still generated and listed on Notifications                                                                                                     | Coach-wide preference (Milestone 8)                                                                  |
| 17  | Reactivate a client whose package expired                 | Manual Reactivate sets only `Client.isActive = true`; the package stays inactive/expired, so the package card still says Expired / Renew package                                         | Edge case verified 2026-12-19; Client renewal flow moved to Milestone 10 (not built)                 |
| 18  | Archive/Reactivate look like "do nothing" on Clients page | Every button opens a confirmation dialog and works once confirmed; the 9.2 toast panel starts collapsed when >3 active notifications, so nothing overlaps the Actions column at 1280x720 | Fixed in 9.2 (2026-12-20): header bell + portaled slide-in panel                                     |
| 19  | 9.1 activity-log E2E at 1280x720                          | The 9.2 toast panel no longer overlaps the right-hand Client Page tabs at 1280x720; the activity test and `planBuilder` spec pass without dismissing toasts                              | Fixed in 9.2 (2026-12-20); E2E 20/20                                                                 |
| 20  | Client Page status badge                                  | The Client Page has no client status badge (only the Clients-list row reads `client.isActive`); an archived client looks fully active on their own page                                  | Known issue recorded 2026-12-20; client status badge scheduled for Milestone 10                      |
| 21  | "Renew package" button                                    | Opens one date picker and calls `renewClientPackage`; it does not list subscription offers, prefill the last offer, or change the start date / copied offer title                        | Known issue recorded 2026-12-20; Client renewal flow in Milestone 10                                 |
| 22  | Archive/Reactivate invalidation                           | Both refresh only `clientKeys.lists()`, `clientKeys.details()` and `activityLogKeys.forClient(id)`; they do not refresh the package or toast data                                        | Harmless today (neither changes those records); a renewal flow would need `subscriptionKeys.package` |

---

## 11. Testing quality

**Breadth `[Verified, 2026-12-26]`.** 481 tests in 56 files, covering the data layer, feature logic, integration flows, stores and components. **All 481 pass on 2026-12-26** (467 after 9.4; 9.1 added activity-log data tests for every logged event and its no-op guards, hook invalidation tests, and Client Page Overview integration tests for the latest-5 toggle and empty state; 9.2 added `toastPanel.test.ts` for the default-open rule and expanded `ToastHost.test.tsx` for the bell, portal, Escape focus return, live region, five-visible queue and popups-off; 9.3 added `copyIsolation.test.ts` with 20 read/mutation copy cases and two plan-deletion invalidation cases; 9.4 added `IntentLink` and `RoutePending` component tests, `useClients` tests for the shared query options, `keepPreviousData` and next-page prefetch, and Clients prefetch integration cases; 9.5 added `QueryErrorState.test.tsx` (2), `queryErrorStates.test.tsx` (2: Home retry recovery and progress-photo retry reload), `PlanCard.test.tsx` (4: three `it.each` cadence rows plus the null-frequency case), `checkInSummaries.test.ts` (4), an inert closed-panel tab-order test in `ToastHost.test.tsx` and a template delete-copy test in `planBuilder.test.tsx`; the assigned-plan delete assertion in `clientPlans.test.tsx` was updated to the new copy).

**The date rot is fixed `[Verified, 2026-12-04]`.** `tests/unit/features/plans/planSchema.test.ts`, `tests/integration/planBuilder.test.tsx` and `tests/e2e/planBuilder.spec.ts` previously hardcoded a checkpoint date of `2026-12-01`. They now compute a future date from today, so the suite no longer depends on a calendar date that expires.

**Strengths `[Verified]`.**

- Integration tests render the real router with `createMemoryHistory`, a fresh `QueryClient`, and `resetDatabase()` in `beforeEach`.
- `clientPage` covers invalid UUIDs, unknown ids and foreign-coach ownership.
- The diff engine has 13 tests across both comparison modes and all three plan types.
- Validation schemas are tested directly, including the meal-sum rule.

**Gaps `[Verified]`.**

- Subscription offers are covered at the data and page level, and the Notifications page has filter, navigation, message, dismiss, close-popup and immediate-card-update coverage. The tag-editing dialog, the two progress add dialogs and the three plan content forms gained component tests in **T1d**.
- Settings is covered at the data level (`updateCoachProfile`, `setToastPopupsEnabled`), the integration page level (profile save, bio max 500, photo upload/delete, popup switch, hidden popups, notifications preserved) and the browser level (three `/settings` E2E flows added in Milestone 8, 2026-12-16: profile editing, turn popups off/on, profile photo upload/viewer).
- No coverage tool, so no percentage is available — **9.7**.
- Lighthouse accessibility (Playwright Chromium + CDP, Vite dev server, 1350×940 desktop viewport): 8 routes × light/dark. **Before the A11y fixes**: four real failure classes — light success badges at 3.70:1, dark accent text (links and the active sidebar item) at 3.13–3.65:1, dark destructive text buttons at 3.72:1, and the notification badge at 1.07:1 because `--destructive-foreground` was never defined — plus `h1 → h3` heading skips on Plan Builder, Check-ins and Subscriptions and 11 label-in-name nodes on Notifications (WCAG 2.5.3 Level A). **After the A11y fixes** (2026-12-11): all 16 runs score 1.00 with zero failing audits. Method and table below.
- No automated accessibility tests — **9.6**.
- `tests/unit/setup.test.tsx` tested the harness rather than the application — deleted in **T2b**.
- The test that locked in the `updatePlan` activation bug ("marks the plan active on update") was rewritten in **T4**: three tests now assert that editing an active plan, an inactive plan and a template each leave `isActive` unchanged, and a `toasts.test.ts` regression test proves that editing an overdue inactive plan raises no `plan_overdue` toast. All three were verified to fail against the pre-fix code.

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

**E2E history `[Verified, 2026-12-09; updated 2026-12-20]`.** 10 passed, 0 failed on 2026-12-09. The two Milestone 7 regressions were fixed in T1:

| Previous failure                      | Fix                                                                                                            |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `appShell` navigation                 | Every shell click is scoped to the `Main navigation` landmark                                                  |
| `clientsPage` / `planBuilder` actions | The toast stack is capped at `max-h-96` with `overflow-y-auto`, so it cannot grow over the page header actions |
| `planBuilder` date-dependent calendar | The spec picks the first day of next month instead of a hardcoded past date                                    |

The new `subscriptions` and `notifications` specs cover offer creation, assignment and deletion (including that deleting an offer leaves the client's package intact), package renewal on the client page, the OR filter chips, card navigation, the Message placeholder, dismiss-without-navigation, closing a popup without changing the notification, and dismissing from a popup while the Notifications page is open. **Milestone 8 (2026-12-16)** added three settings flows: profile editing (name, email, bio, save feedback), turning toast popups off and back on while the Notifications page keeps every item, and uploading a profile photo and opening the viewer. **9.1 (2026-12-19)** added a client activity-log flow in `clientsPage.spec.ts`. **9.2 (2026-12-20)** replaced the always-visible stack with the header bell and collapsible panel, added `tests/e2e/toastPanel.spec.ts` (bell open, Escape closes and returns focus, mobile collapsed default, popups-off removes the bell, no horizontal overflow open or closed), and updated the notification and settings popup flows to open the bell first. **9.3 (2026-12-21)** changed no route or user flow and added no E2E spec. **9.4 (2026-12-22)** added the pending-fallback spec in `clientsPage.spec.ts`, which delays the `$clientId` route chunk and asserts the skeleton region (`Loading page`, `aria-busy="true"`) before the client heading paints. Current E2E total: **21 passed, 0 failed of 21** — the two previously failing specs (`planBuilder.spec.ts` and the activity test in `clientsPage.spec.ts`) pass without dismissing toasts in those tests; only one unrelated locator gained `exact: true` because the new bell label contains "active". **9.5 (2026-12-26)** changed shared components, dialog copy, cadence copy and motion; no E2E spec was added and the existing 21 specs pass (Vitest sets `MotionGlobalConfig.skipAnimations = true`). The pending-fallback route matcher in `clientsPage.spec.ts` was corrected to accept the Vite `?t=...` query before `tsr-split=component` (test-only; the old regex never matched).

**Assessment.** The unit and integration layers are genuinely good for a project this size. The maintenance problem is closed: plan tests compute dates relative to today, and a regression test asserts that the three plan mutations invalidate compliance. The browser layer covers the app shell, clients, plan building, subscriptions, notifications, settings and the 9.2 toast panel, and all 21 specs are green. The remaining risk is process, not coverage: the pre-push hook runs every gate including E2E on the developer machine, but CI still lands in Milestone 9.

---

## 12. Performance

**Measured — 9.4 route code splitting `[Verified, 2026-12-22]`.** All 8 routes are lazy chunks (`vite.config.ts` passes `TanStackRouterVite({ autoCodeSplitting: mode !== 'test' })`; Vitest keeps static imports because test routers have no pending configuration and splitting hung 5 integration tests). The router renders `RoutePending` — a labelled skeleton region with `aria-busy="true"` and a `role="status"` line — as `defaultPendingComponent` with `defaultPendingMs: 0`, so a slow chunk never blanks the page. `defaultPreload: 'intent'` plus `IntentLink` (50 ms hover / 300 ms focus `router.preloadRoute`) warms chunks before navigation, `usePrefetchClients` prefetches the next Clients page on pagination hover and focus (`queryClient.prefetchQuery`), and the list keeps the old rows with `placeholderData: keepPreviousData` under a visible `Loading clients…` status. A build-only `ResourceHintsPlugin` injects `preload` for the two Latin woff2 fonts (with `crossorigin`) and `modulepreload` for the Home and Clients route chunks; there is no third-party `preconnect` (the app makes no third-party requests). **Hint rule (owner decision 2026-12-22, superseding "remove any hint with no measurable gain"):** a hint with a clear, safe benefit stays even when the gain is not measurable at fixture scale; only a hint that measurably hurts is removed.

Method. Every number below is the median of 3 runs against the production build (`pnpm build` → `pnpm preview`), measured 2026-12-22. CDP: Playwright Chromium + CDP (`tests/perf/measure-cdp.mjs`), all 8 routes, mobile 390×844 with applied throttling (150 ms RTT, 1.6 Mbps down / 750 kbps up, 4× CPU), tablet 768×1024 and desktop 1350×940 unthrottled; bytes are `PerformanceResourceTiming.encodedBodySize` (gzip payload). Lighthouse: `tests/perf/measure-lighthouse.mjs` with Lighthouse 13.8.0 on the Playwright Chromium, Home and Clients at mobile 390×844 (simulated mobile throttling), tablet and desktop (simulated desktop throttling), recording Performance, Accessibility, Best Practices, SEO, LCP, CLS and TBT; `tests/perf/screenshot.mjs` saves a mobile Home screenshot per build. Baselines are production builds of `46bbf8f` (before 9.3) and `af83cf4` (after 9.3) built in temporary Git worktrees and measured in the owner's order (before-9.3, after-9.3, then the 9.4 build); the worktrees were removed immediately afterwards with `git worktree remove` + `git worktree prune` (the oxlint language server that held a hard-linked `.node` binding was stopped first) — `git worktree list` shows only the main checkout and no worktree directories remain. **Artifact note:** an earlier measurement pass in this task produced the same medians, but its raw artifacts under `test-results/perf/` were wiped when a later Playwright run cleared Playwright's output directory; everything here was therefore re-measured from clean worktrees and a fresh production build (2026-12-22 22:12–22:35 UTC). The artifacts regenerate after any wipe with: `pnpm build`, a `vite preview` server, then `node tests/perf/measure-cdp.mjs http://127.0.0.1:<port> test-results/perf/<name>-cdp.json`, `node tests/perf/measure-lighthouse.mjs http://127.0.0.1:<port> test-results/perf/lighthouse-<name>` and `node tests/perf/screenshot.mjs http://127.0.0.1:<port> test-results/perf/screenshot-<name>.png`. Raw reports, per-run JSON, build logs and screenshots are under the Git-ignored `test-results/perf/` (`baseline-before-93*`, `baseline-after-93*`, `final*`) and are not committed.

Route JS per route (gzip, CDP medians; CSS 10.5 KB gzip and fonts 66 KB are unchanged in every run):

| Route         | Before 9.4 (single bundle) | After 9.4                                                                                                      | Change |
| ------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------- | ------ |
| Home          | 354,815 B                  | 145,541 B                                                                                                      | −59%   |
| Clients       | 354,815 B                  | 179,959 B                                                                                                      | −49%   |
| Plan Builder  | 354,815 B                  | 227,153 B                                                                                                      | −36%   |
| Check-ins     | 354,815 B                  | 154,510 B                                                                                                      | −56%   |
| Notifications | 354,815 B                  | 144,379 B                                                                                                      | −59%   |
| Subscriptions | 354,815 B                  | 185,144 B                                                                                                      | −48%   |
| Settings      | 354,815 B                  | 181,087 B                                                                                                      | −49%   |
| Client Page   | 354,815 B                  | 357,021 B (own chunk; 1.17 MB decoded — Recharts and the date picker ride with it, fetched only on that route) | —      |

The Clients route additionally loads ~105 KB gzip of `zod` shared with its dialog forms in a second wave.

LCP / CLS / INP (CDP medians):

| Viewport                   | Route   | Before 9.4               | After 9.4               |
| -------------------------- | ------- | ------------------------ | ----------------------- |
| Mobile 390×844 (throttled) | Home    | 2560 ms / 0.0001 / 40 ms | **2056 ms** / 0 / 40 ms |
| Mobile 390×844 (throttled) | Clients | 2612 ms / 0.0241 / 64 ms | **2248 ms** / 0 / 64 ms |
| Tablet 768×1024            | Home    | 136 ms / 0 / 0           | 396 ms / 0 / 0          |
| Tablet 768×1024            | Clients | 168 ms / 0.0037 / 16 ms  | 400 ms / 0 / 16 ms      |
| Desktop 1350×940           | Home    | 148 ms / 0 / 16 ms       | 404 ms / 0 / 16 ms      |
| Desktop 1350×940           | Clients | 164 ms / 0.01 / 16 ms    | 408 ms / 0 / 16 ms      |

Throttled-mobile after-9.4 for the remaining routes: Client Page 3060 ms, Plan Builder 2452 ms, Check-ins 2192 ms, Notifications 2064 ms, Subscriptions 2220 ms, Settings 2208 ms; CLS ≤ 0.034 and INP ≤ 56 ms everywhere.

Lighthouse medians (Performance / LCP / CLS / TBT; Accessibility 100, Best Practices 100 and SEO 82 are unchanged on every run; the after-9.3 baseline is within noise of before-9.3):

| Viewport           | Route   | Before 9.4                      | After 9.4                           |
| ------------------ | ------- | ------------------------------- | ----------------------------------- |
| Mobile (simulated) | Home    | 100 / 753.4 ms / 0.0001 / 91 ms | 98 / 2475.1 ms / 0.0086 / **19 ms** |
| Mobile (simulated) | Clients | 99 / 753.0 ms / 0.0241 / 109 ms | 94 / 3087.8 ms / 0 / **31 ms**      |
| Tablet             | Home    | 100 / 203.6 ms / 0 / 0          | 100 / 546.2 ms / 0 / 0              |
| Tablet             | Clients | 100 / 203.1 ms / 0.0111 / 0     | 100 / 711.2 ms / 0 / 0              |
| Desktop            | Home    | 100 / 203.2 ms / 0 / 0          | 100 / 542.1 ms / 0 / 0              |
| Desktop            | Clients | 100 / 203.3 ms / 0.01 / 0       | 100 / 707.9 ms / 0.0068 / 0         |

How to read the LCP columns honestly:

- **Real throttled loads improved.** On throttled mobile the 355 KB single bundle is replaced by a 145–180 KB critical set, so Home LCP fell 2560 → 2056 ms and Clients 2612 → 2248 ms (CDP, applied throttling).
- **Unthrottled desktop/tablet LCP got worse by roughly 250 ms** (136–184 → 392–408 ms CDP; ~203 → ~542–711 ms simulated): one request became a waterfall (HTML → index → route chunk → shared chunks), and each hop pays latency the single bundle did not. This is the standard code-splitting trade-off and stays far inside budget on those profiles.
- **Lighthouse's simulated mobile LCP is not comparable across the two builds.** Lantern reports ~753 ms LCP for the single-bundle baseline — physically implausible on its own profile (355 KB gzip ≈ 2 s at 1.5 Mbps before execution), so the baseline number is a simulation artifact for a single-request client-rendered page. After splitting, Lantern does model the multi-chunk waterfall (~2.5 s Home / ~3.1 s Clients). The same runs show what splitting genuinely improves: TBT 91 → 19 ms (Home) and 109 → 31 ms (Clients). Both numbers are reported as measured; the CDP throttled run is the real-world check.

Assessment. The bundle is no longer the first thing a reviewer experiences: every route pays only for itself, the heaviest chunk (Client Page, 357 KB gzip) is fetched only there, and the measured trade is transparent. Runtime hygiene is unchanged — only six `memo`/`useMemo`/`useCallback` in `src/` (four in the shadcn carousel), the shell syncs notifications once per app open, and the client list still fetches every row and filters in memory (fine at fixture scale; moving the filter into the data function is a v2 data-layer concern). Explicit byte/metric budgets were not adopted; the measured numbers stand on their own, and any future hint change must beat them.

**Measured — 9.5 UI polish `[Verified, 2026-12-26]`.** Apples-to-apples production builds (`pnpm build`; every emitted asset gzipped at Vite's default level and summed): baseline `cbc1a63` emitted 39 JS files / 1,237,267 raw / 377,535 gzip B and 1 CSS file / 63,552 raw / 10,498 gzip B; the 9.5 tree after the 2026-12-26 cleanups emits 40 JS files / 1,314,952 raw / 405,118 gzip B and 1 CSS file / 63,904 raw / 10,596 gzip B. The delta is **+27,583 gzip B (about 26.9 KB) of JS** and +98 gzip B of CSS, within the approved **≤ 50 KB** animation budget. The JS delta covers every 9.5 JS change (Framer Motion route and card-grid entrances, per-screen error states, shared components, the inert toast panel), not Framer alone. The route-level numbers in the tables above were measured before 9.5 and are not re-run here.

Motion runtime: `LazyMotion features={domAnimation} strict` + `MotionConfig reducedMotion="user"` wrap the app in `src/routes/__root.tsx`. The root outlet fades and slides 6 px over 180 ms on pathname change; `MotionGrid` / `MotionGridItem` stagger four card grids (Plan Builder, assigned plans, Check-ins inbox, Subscriptions) at 35 ms per item, 180 ms per card, 8 px rise. CSS adds `--scale-press` (0.98) press feedback on `interactive-base` and a `prefers-reduced-motion: reduce` media query that collapses animation and transition durations to 0.01 ms and disables smooth scrolling, so reduced motion is honoured in two layers (Framer's `MotionConfig` and the CSS query). Vitest sets `MotionGlobalConfig.skipAnimations = true`. No Lottie, no audio cues and no React Bits component were added; React Bits' `AnimatedList` imports `@hugeicons/react` + `@hugeicons/core-free-icons` and ships its own CSS, so the extra icon dependencies were not justified.

Polish metrics (same tool on both sides, 2026-12-26): class strings over 20 utility tokens outside `src/components/ui/` **0 → 0** (six existing shadcn primitives remain exempt); nested ternaries with the same TypeScript AST scanner **22 directly nested in 15 files / 28 root chains / 52 contained (26 files) → 19 in 12 files / 24 / 37 contained (22 files)** (re-measured 2026-12-26 at `cbc1a63` and `660011f`; the earlier 31 → 25 root-chain count came from a scanner that was not kept and could not be reproduced, while directly nested and contained reproduce exactly); jscpd (`pnpm dlx jscpd@4 src`) **24 clones / 346 lines (1.79%) across 310 files → 12 clones / 174 lines (0.86%) across 327 files** after the helper reverts (§5, §15); `.gitkeep` files **16 → 0**; non-exempt hand-written files over 200 lines: only `src/styles/globals.css` (288 lines, owner exception), with `src/data/progress.ts` (216 lines) reviewed and left cohesive. The 2026-12-22 audit's earlier jscpd figure (19 clones / 192 lines) was not reproduced with that command; the re-measured baseline and after numbers are the ones recorded here.

---

## 13. Security and reliability

**Surface `[Verified]`.** No secrets, no `.env*` files, no hardcoded credentials, no Supabase client initialised. No `dangerouslySetInnerHTML`, `eval`, `new Function`, or `innerHTML`. `localStorage` holds only `ares-theme`.

**Route hardening `[Verified]`.** The client route validates the parameter as a UUID before querying, then checks coach ownership. Invalid, unknown and foreign ids render the same not-found state.

**Authentication `[Owner-confirmed scope]`.** There is none. Every route is accessible and the data layer assumes one coach. The client-page check is defence in depth, not access control. Release 2 replaces it with Supabase Auth and Row-Level Security; the UI check remains as an additional layer.

**Dependencies `[Verified, 2026-12-26]`.** No unused packages remain. `@supabase/supabase-js` and eight individual `@radix-ui/*` packages were removed in T2. `tw-animate-css` is retained, not unused: the shadcn dialog, alert-dialog, popover and select primitives rely on its `animate-in` / `fade-in-0` / `zoom-in-95` classes. `framer-motion` is now used from 9.5 through `LazyMotion` + `domAnimation` (§12); 9.5 added **no new dependency** and rejected React Bits because its `AnimatedList` needs `@hugeicons/react` and `@hugeicons/core-free-icons`. The `radix-ui` meta-package is used by nine shadcn primitives, and `@radix-ui/react-dialog` is used directly by `SidebarDrawer`.

**Reliability `[Verified, 2026-12-26]`.** The shell has a top-level Error Boundary, every route has an error screen, unknown URLs render a 404, and both Query and Mutation caches report unexpected failures through one deduplicated error toast. Since 9.5 every main screen also renders the shared `QueryErrorState` with a `Try again` action (21 sites across 21 files); a few secondary lookups still rely on the global toast.

---

## 14. Trade-offs

### 14.1 Fixture functions instead of a mock network layer

**Chosen:** plain typed functions over an in-memory store, explicitly not MSW.

**Bought:** no request contracts to maintain, no async plumbing in tests, a data layer that reads like a repository, and a fast test suite.

**Cost:** no asynchronous failure paths, so error states are dead code in v1; no loading realism despite skeletons. Store/cache aliasing (§3.4) was removed in 9.3 by returning deep copies.

**Verdict:** right call for v1, and the seam now behaves like a boundary (every read returns a copy) before the backend arrives.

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

**Cost:** unexpected failures have no domain-specific owner. T1c gave them a generic owner — the boundary, the route error screen and the global error toast — but the message cannot explain what failed.

**Verdict:** good strategy. T1c closed the boundary and `onError` gap; the typed-result pattern itself was never the problem.

### 14.5 Per-plan-type compliance instead of one number

**Bought:** honest reporting — a client can be compliant on nutrition and slipping on cardio. **C2** added the second number on each card: adherence (quality of what was logged) and cadence (whether due check-ins arrived), so a client who logs every day but changes everything is not confused with one who does not log at all.

**Cost:** three cards, three queries, more screen space; two labels and explanations per card instead of one percentage. Local calendar period math is pure but non-trivial (day / Monday-start week / month keys, clipped to the plan start and the selected window).

**Deferred edge cases (owner decision 2026-12-15).** (1) **Positive changes in adherence:** a changed item that is an improvement over the plan should count as adherent; deferred because "positive" depends on plan type and goal and workout logs have no target weight. (2) **Rest/free days in cadence:** workout rest days and optional cardio/nutrition free days must not count as missed periods; deferred, so v1 expects every due period. Both are recorded in `SPEC.md` §3.8 and `PROJECT_CONTEXT.md` §3.12.

**Verdict:** correct. A blended number would hide the only information a coach can act on; the two separate numbers make the tradeoff visible without splitting the card.

### 14.6 Deferring authentication

**Bought:** focus on the coach workflow, which is the product's differentiator, and no half-built auth to unwind.

**Cost:** the demo has no login, and the codebase's access-control story is "trust the UI".

**Verdict:** defensible for a portfolio MVP, but it must be stated plainly rather than implied away.

---

## 15. Technical debt register

**Priority:** **H** correctness or stated-rule violation · **M** maintainability or type safety · **L** hygiene.
Milestones marked **T1–T4 / M8 / M9** are owner-confirmed; **Cleanup**, **Refactor**, **Proposed** and **v2** are recommendations, not committed work. Every action below is a recommendation unless the milestone says otherwise.
Rows 3, 7 and 8 were fixed in T1 (2026-12-04) and are kept for traceability. Rows 4, 14, 19, 20 and 21 were fixed in T2 (2026-12-05). **Row 15 was only partly fixed in T2** — three Recharts casts remained — so it moved to **T2b**, together with the duplication (row 18) and `setup.test.tsx`; the remaining `any` in `CardioContentForm` (not a numbered row) was fixed there too, and rows 15 and 18 now read **Done (T2b)**. Row 5 was fixed in **T1c**; rows 16, 17 and 22 were fixed in **T1d**. Row 1 was fixed in **T4** (2026-12-15), which also closed the temporary T1b risk of one `plan_overdue` toast per live plan when a replaced plan was edited. **Row 2 was fixed in C2 (2026-12-15)**: compliance now returns adherence plus cadence, with the positive-change and rest/free-day rules explicitly deferred. **Rows 6, 9, 11 and 13 were fixed in 9.3 (2026-12-21)**; rows 10 and 39 were fixed in **9.4** (2026-12-22); rows 23–25 to **T5**. **Row 27** records the `PhotoDropzone` accessibility debt assessed during Milestone 8 (2026-12-16) and confirmed for **9.6**. **Rows 28–40 were added from the 2026-12-22 read-only audit.** Each finding has its own row and milestone; the `9.5` rows belonged to the simplify/DRY pass and were resolved or reviewed in 9.5 (2026-12-26), while rows 38 and 40 remain for `9.6` and `9.7`. The owner asked for one row per finding.

| #   | Item and evidence                                                                                                                                                                                                                                                                                                                                                                          | Priority | Engineering impact                                                                                                                               | Recommended action                                                                                                                                             | Depends on            | Milestone                                                                                                                                                                                                                                                     |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `updatePlan` sets `isActive = true` (`src/data/plans.ts:59`; a test asserts this behaviour)                                                                                                                                                                                                                                                                                                | H        | Several plans of one type can be live; compliance and plan cards read the wrong plan, and T1b then raises one `plan_overdue` toast per live plan | Removed the assignment; the test was rewritten to assert `isActive` is unchanged, plus a toast-sync regression test                                            | —                     | Done (T4)                                                                                                                                                                                                                                                     |
| 2   | Compliance measured item adherence only (`src/data/progress.ts`)                                                                                                                                                                                                                                                                                                                           | H        | The reported rate did not reflect check-in cadence; the owner wanted both metrics                                                                | Added cadence to `getComplianceRate` with local calendar due periods, updated SPEC §3.8/§4.2, the card and tests; positive-change and rest-day rules deferred  | #1                    | Done (C2)                                                                                                                                                                                                                                                     |
| 3   | Plan mutations do not invalidate `progressKeys.compliance` (`useUpdatePlan`, `useDeletePlan`, `useAssignPlanToClient`)                                                                                                                                                                                                                                                                     | H        | Compliance cards stay stale after a plan edit, delete or assignment                                                                              | Add the compliance key to each `onSuccess`                                                                                                                     | —                     | Done (T1)                                                                                                                                                                                                                                                     |
| 4   | `tagStore` holds domain data (`TagPicker.tsx`, `routes/clients/index.tsx`) while SPEC §4.2 defines the data-layer contract                                                                                                                                                                                                                                                                 | H        | Two sources of truth; tags diverge after reload or mutation                                                                                      | Implement `getCustomTags` / `registerCustomTags`, add `customTags` to fixtures, delete the store                                                               | SPEC contract (done)  | Done (T2)                                                                                                                                                                                                                                                     |
| 5   | No Error Boundary and no route `errorComponent` (0 hits in `src/`)                                                                                                                                                                                                                                                                                                                         | H        | A render exception blanked the whole application                                                                                                 | Added `ErrorBoundary`, `RouteError`, `NotFound` and the global query/mutation error toast                                                                      | —                     | Done (T1c)                                                                                                                                                                                                                                                    |
| 6   | Store objects are shared with the query cache (`fixtures/index.ts`, `clients.ts:59-63`)                                                                                                                                                                                                                                                                                                    | H        | UI correctness depends on invalidation timing; behaviour will change when a network layer returns fresh objects                                  | Returned deep copies from every read and mutation result (`src/data/clone.ts`); added 20 copy-isolation tests                                                  | —                     | Done (9.3)                                                                                                                                                                                                                                                    |
| 7   | E2E suite red: 3 of 4 tests fail (Playwright run 2026-12-04)                                                                                                                                                                                                                                                                                                                               | H        | No browser-level regression safety; M7 regressions shipped undetected                                                                            | Scope navigation locators to the sidebar; constrain the toast stack so it cannot cover page actions                                                            | Toast layout refactor | Done (T1)                                                                                                                                                                                                                                                     |
| 8   | Tests hardcode `2026-12-01` (`planSchema.test.ts`, `planBuilder.test.tsx`); count varies per run                                                                                                                                                                                                                                                                                           | M        | The suite fails as soon as the date passes, with no code change                                                                                  | Use relative dates or a fake clock                                                                                                                             | —                     | Done (T1)                                                                                                                                                                                                                                                     |
| 9   | Feature dependency cycles (`clients ↔ check-ins ↔ plans`, `plans ↔ plan-builder`, `plans → progress → check-ins`)                                                                                                                                                                                                                                                                          | M        | Features cannot be reasoned about, tested or lazy-loaded in isolation                                                                            | Extracted `src/features/client-page/` and `src/features/plan-editing/`; added `pnpm cycles` Tarjan SCC check to pre-push                                       | —                     | Done (9.3)                                                                                                                                                                                                                                                    |
| 10  | One 1.22 MB bundle, no code splitting (`pnpm build`)                                                                                                                                                                                                                                                                                                                                       | M        | 357 KB gzip before the first screen                                                                                                              | All 8 routes are lazy chunks with a pending skeleton, intent preloading and Clients next-page prefetch; Home route JS 354,815 → 145,541 gzip bytes (−59%), §12 | —                     | Done (9.4)                                                                                                                                                                                                                                                    |
| 11  | `getDatabase().coaches[0]` hardcoded in `clients.ts` and `coach.ts`                                                                                                                                                                                                                                                                                                                        | M        | Every call site becomes a tenant boundary; a missed one is a cross-tenant read                                                                   | Centralised behind `getCurrentCoach()` and private `requireCurrentCoach()`; `useCoach` moved to `src/hooks/useCoach.ts`                                        | Supabase Auth         | Done (9.3; v2 replaces with Auth)                                                                                                                                                                                                                             |
| 12  | `Plan.type` and `Plan.content` are independent fields (`types.ts`)                                                                                                                                                                                                                                                                                                                         | M        | A plan whose type and content disagree is representable and type-safe                                                                            | Model `Plan` as a discriminated union                                                                                                                          | Schema change         | v2                                                                                                                                                                                                                                                            |
| 13  | `noUncheckedIndexedAccess` is off (`tsconfig.app.json`)                                                                                                                                                                                                                                                                                                                                    | M        | Indexed access is unsound in a codebase that treats arrays as tables                                                                             | Enabled in both tsconfigs and fixed 48 errors; added `tests/helpers/collections.ts`                                                                            | —                     | Done (9.3)                                                                                                                                                                                                                                                    |
| 14  | Four files exceeded the 150–200 line guideline (273 / 272 / 251 / 246)                                                                                                                                                                                                                                                                                                                     | M        | Harder to review and test; logic and view are mixed                                                                                              | Extracted subcomponents and pure modules                                                                                                                       | —                     | Done (T2)                                                                                                                                                                                                                                                     |
| 15  | Recharts `as` casts remain in `MeasurementsSection.tsx` (lines 71, 80, 112)                                                                                                                                                                                                                                                                                                                | M        | Render props are forced through the wrong type; T2 removed only part of the set                                                                  | Remove the three casts; type the render-function props                                                                                                         | -                     | Done (T2b)                                                                                                                                                                                                                                                    |
| 16  | Untested M7 UI: tag-editing dialog, progress add dialogs and plan content forms (subscriptions and the notifications page are now covered)                                                                                                                                                                                                                                                 | M        | Regressions ship unseen in the remaining screens                                                                                                 | Add component tests                                                                                                                                            | —                     | Done (T1d)                                                                                                                                                                                                                                                    |
| 17  | `useToastStore` is unused while `ToastHost` keeps local `hiddenIds`                                                                                                                                                                                                                                                                                                                        | L        | Two visibility mechanisms with different lifetimes                                                                                               | Wire the store or delete it                                                                                                                                    | —                     | Done (T1d)                                                                                                                                                                                                                                                    |
| 18  | `PLAN_TYPE_LABELS` ×3, `formatSigned` ×2, `startOfToday` ×2 duplicated                                                                                                                                                                                                                                                                                                                     | L        | Labels and formatting drift over time                                                                                                            | Extract shared constants and helpers                                                                                                                           | —                     | Done (T2b)                                                                                                                                                                                                                                                    |
| 19  | Barrel file in `checkInDiff` (`index.ts`)                                                                                                                                                                                                                                                                                                                                                  | L        | Defeats tree-shaking, against the project rule                                                                                                   | Import directly from each module                                                                                                                               | —                     | Done (T2)                                                                                                                                                                                                                                                     |
| 20  | Dead files: `App.css`, `index.css`, `docs/design-system/.gitkeep`                                                                                                                                                                                                                                                                                                                          | L        | Noise and confusion                                                                                                                              | Delete                                                                                                                                                         | -                     | Done (T2)                                                                                                                                                                                                                                                     |
| 21  | Unused dependencies: 8 individual `@radix-ui/*` and `@supabase/supabase-js` (`framer-motion` retained for M9)                                                                                                                                                                                                                                                                              | L        | Extra supply-chain surface and install time                                                                                                      | Remove the unused ones                                                                                                                                         | -                     | Done (T2)                                                                                                                                                                                                                                                     |
| 22  | Home invalidated three query namespaces on every mount (`useCheckAndArchiveExpiredPackages`)                                                                                                                                                                                                                                                                                               | L        | Refetched even when the expiry sweep archived nothing                                                                                            | T1d skipped empty results; T1b moved the sweep into the shell sync and deleted the hook                                                                        | —                     | Done (T1d, superseded by T1b)                                                                                                                                                                                                                                 |
| 23  | Pagination does not clamp after archiving (`clients/index.tsx`)                                                                                                                                                                                                                                                                                                                            | L        | Archiving the last row on page 2 leaves an empty table                                                                                           | Clamp to the last valid page                                                                                                                                   | —                     | Done (T5)                                                                                                                                                                                                                                                     |
| 24  | Streak breaks across a DST fall-back day (`checkInStats.ts`)                                                                                                                                                                                                                                                                                                                               | L        | A 25-hour day ends the streak                                                                                                                    | Compare calendar dates, not millisecond deltas                                                                                                                 | —                     | Done (T5)                                                                                                                                                                                                                                                     |
| 25  | Decimal macro sums compared with strict `!==` (`validation/plan.ts`)                                                                                                                                                                                                                                                                                                                       | L        | Valid decimal targets can be rejected                                                                                                            | Owner chose rejecting decimals over an epsilon, so the strict sum stays exact                                                                                  | —                     | Done (T5)                                                                                                                                                                                                                                                     |
| 26  | Deleted-plan check-ins silently skipped in the inbox (`checkIns.ts` scoped by plan ids)                                                                                                                                                                                                                                                                                                    | L        | A coach could not see or review check-ins of a deleted plan                                                                                      | Scope `getAllCheckIns` by the coach's clients and render orphans marked `(deleted)`                                                                            | —                     | Done (T5)                                                                                                                                                                                                                                                     |
| 27  | `PhotoDropzone` uses a `div` with `role="button"`, `tabIndex={0}` and manual Enter/Space handling (`PhotoDropzone.tsx`)                                                                                                                                                                                                                                                                    | L        | Keyboard-operable today, but native button semantics are preferred and automated a11y checks flag interactive `div`s                             | Replace with a native `<button>`/`<label>` while keeping drag-and-drop                                                                                         | —                     | 9.6                                                                                                                                                                                                                                                           |
| 28  | `src/App.tsx:24` uses `export default App`, the only default export in `src/` (`src/main.tsx` imports it)                                                                                                                                                                                                                                                                                  | L        | Breaks the established component convention (AGENTS.md §3, §10)                                                                                  | Use a named export and update the `src/main.tsx` import                                                                                                        | —                     | Done (9.5)                                                                                                                                                                                                                                                    |
| 29  | `PageContainer` returns `ReactNode` (`src/components/layout/PageContainer.tsx:22`); `ErrorBoundary.render` also returns `ReactNode`                                                                                                                                                                                                                                                        | L        | Components should return `ReactElement`; a wider union weakens typed JSX contracts                                                               | Narrow both return types to `ReactElement` (keep `ReactNode` only for the `children`/`actions` props)                                                          | —                     | Done (9.5)                                                                                                                                                                                                                                                    |
| 30  | Nested ternaries (re-measured 2026-12-26 with the same AST scanner at `cbc1a63` and `660011f`): 22 conditional expressions directly inside another conditional's branches across 15 files, 28 root chains, and 52 contained in a conditional subtree across 26 files (the audit's 23 / 18 / 52 / 26 was not reproduced; the earlier 31 → 25 root-chain count also could not be reproduced) | M        | Hard-to-read JSX render branches hide states and invite regressions; concentrated in data/check-ins/progress/route screens                       | Replace nested ternary chains with early returns, small helper components or variables; measure before/after with the same AST scan                            | —                     | Done (9.5): 19 directly nested in 12 files / 24 root chains / 37 contained in 22 files                                                                                                                                                                        |
| 31  | jscpd default thresholds on `src` (`pnpm dlx jscpd@4 src`, re-measured at baseline `cbc1a63`): 24 exact clones, 346 duplicated lines (1.79%) across 310 files (the audit's 19 clones / 192 lines / 204 files was not reproduced)                                                                                                                                                           | M        | Duplication drifts over time and is easy to miss without a check                                                                                 | Review the clones and extract real shared code (DRY); record before/after counts in `ENGINEERING_NOTES.md`                                                     | —                     | Done (9.5): 12 clones / 174 lines (0.86%) across 327 files after the 2026-12-26 helper reverts                                                                                                                                                                |
| 32  | `src/features/plan-builder/components/PlanTemplateCard.tsx` vs `src/features/plans/components/PlanCard.tsx`: similar card structure; default jscpd finds 0 clones, `--min-tokens 10 --min-lines 3` finds 12 clones / 68 lines (includes intra-file clones)                                                                                                                                 | L        | Two card layouts can drift in spacing, badges or actions                                                                                         | Compare the two cards and share the layout only where the structure is genuinely the same                                                                      | #31                   | Done (9.5): shared `CardActions` extracted; the rest reviewed and left separate                                                                                                                                                                               |
| 33  | `src/features/client-page/components/ClientPlansSection.tsx` vs `src/routes/plan-builder/index.tsx`: default jscpd finds 1 clone (15 lines, 63 tokens); `--min-tokens 30 --min-lines 10` finds 2 (17/49 and 15/63); claimed 3 clones not reproduced                                                                                                                                        | L        | The same delete-dialog/action block is maintained twice                                                                                          | Extract the shared dialog/block (or one shared component) and delete the duplicate                                                                             | #31, #34              | Done (9.5): shared `DeletePlanDialog` replaces the duplicated dialog/action block                                                                                                                                                                             |
| 34  | Delete-plan dialog wording: `ClientPlansSection.tsx:121–133` and `routes/plan-builder/index.tsx:110–122` both use title `Delete {title}?` and action `Delete plan`; the template copy does not say it is a template                                                                                                                                                                        | L        | Coaches may think deleting a template deletes assigned client plans, or the reverse                                                              | Use template vs assigned wording that states exactly what is deleted and what is kept (copies/check-ins)                                                       | —                     | Done (9.5): approved template/assigned copy                                                                                                                                                                                                                   |
| 35  | `src/features/check-ins/checkInCadence.ts` is unused: it exports `CADENCE_DESCRIPTIONS` and `CADENCE_LABELS`, with no imports in `src` or `tests` and no test file                                                                                                                                                                                                                         | L        | Dead code suggests the cadence copy is already wired when it is not                                                                              | Wire it when showing the 9.5 cadence copy, otherwise delete it; the 9.7 direct test for `checkInCadence.ts` depends on that decision                           | 9.5 cadence copy task | Done (9.5): moved to `src/lib/checkInCadence.ts`, wired into `PlanCard` with a direct test; direct module test stays in 9.7                                                                                                                                   |
| 36  | 16 `.gitkeep` files, all in non-empty folders: 12 under `src/features/*/components` and `src/features/*/hooks`, 1 in `src/lib/validation`, 3 under `tests/`                                                                                                                                                                                                                                | L        | Noise; Git does not need a placeholder when the folder has tracked files                                                                         | List them, delete all unnecessary ones, keep one only if a folder would otherwise become empty                                                                 | —                     | Done (9.5): 16 → 0                                                                                                                                                                                                                                            |
| 37  | Hand-written files over 200 lines in `src`: `src/data/fixtures/plans.ts` (455), `src/data/fixtures/checkIns.ts` (365), `src/styles/globals.css` (273), `src/components/ui/date-picker.tsx` (236), `src/data/types.ts` (229), `src/components/ui/carousel.tsx` (217), `src/data/progress.ts` (216); 13 tests also exceed 200 lines                                                          | L        | Large files are harder to review; fixtures/types and shadcn primitives are exempt by rule, the rest deserve a look                               | Review the non-exempt files during the 9.5 simplify pass; split only where it genuinely helps                                                                  | —                     | Done (9.5) review: only non-exempt hand-written file over 200 is `src/styles/globals.css` (288 lines, owner exception); `src/data/progress.ts` (216 lines) left cohesive; `AssignPlanDialog.tsx` split to `AssignPlanForm.tsx` (97 + 119 lines) on 2026-12-26 |
| 38  | oxlint `jsx-a11y` plugin is not enabled; `oxlint --help` reports `--jsx-a11y-plugin` support, config syntax in the installed version still to confirm                                                                                                                                                                                                                                      | M        | Accessibility lint issues are not caught at lint time                                                                                            | Enable the plugin if the installed version supports it, exclude `src/components/ui/`, record warning count before/after                                        | —                     | 9.6                                                                                                                                                                                                                                                           |
| 39  | `vite.config.ts` calls `TanStackRouterVite()` with no options; installed plugin turns `autoCodeSplitting` on only when configured, and routes are eager imports                                                                                                                                                                                                                            | M        | Confirms the single-bundle cause (row 10); the code-splitting approach must be explicit                                                          | Enabled `TanStackRouterVite({ autoCodeSplitting: mode !== 'test' })` (static imports under Vitest) with `RoutePending` as the router's pending component       | —                     | Done (9.4)                                                                                                                                                                                                                                                    |
| 40  | Vitest prints repeated `Not implemented: Window's scrollTo()` noise; `tests/setup.ts` stubs `scrollIntoView` and pointer/observer APIs but not `window.scrollTo`                                                                                                                                                                                                                           | L        | Noisy test output hides real warnings                                                                                                            | Stub `window.scrollTo` in `tests/setup.ts` and state in the report which code calls it                                                                         | —                     | 9.7                                                                                                                                                                                                                                                           |

Excluded by owner decision: fixture seed size (temporary data, deleted when Supabase lands) and the absence of auth, CI, deployment and the client app (roadmap, not debt). Manual check-in entry is deferred scope, not debt: it was judged useless when the client refuses the app and is recorded in `SPEC.md` §3.6 as a future task. Changing the coach's own subscription tier and toast/notification audio cues are deferred scope, not debt (recorded in `PROJECT_CONTEXT.md` §3.12).

**2026-12-22 audit confirmations (not debt).** No `any`, `@ts-ignore`, `@ts-expect-error`, `TODO`, `dangerouslySetInnerHTML`, or inline lint disables were found in hand-written `src/` or `tests/`; the only `as any` casts and the only lint disable are in the generated `src/routeTree.gen.ts` (lines 25–60 and line 1). `src/data/fixtures/index.ts` is an intentional fixture assembler, not a barrel file. `src/data/fixtures/plans.ts` and `src/data/types.ts` are exempt from the 150–200 line guideline by AGENTS.md §3.

---

## 16. Weaknesses

1. **The suites pass, but only locally.** The pre-push hook now runs lint, type-check, format check, the feature-cycle check, the unit suite and E2E, so a broken push is blocked on the developer machine. CI still does not exist until Milestone 9.8, so nothing verifies a pull request or a fresh clone.
2. **Secondary query lookups are still toast-only.** 9.5 added the shared `QueryErrorState` with `Try again` at 21 sites across 21 files, so every main screen recovers from a failed query; a few secondary lookups (for example tag options) still rely on the global error toast.
3. **~~The initial bundle is heavy~~ — fixed in 9.4 (2026-12-22).** Routes are code-split; the Home route loads 145 KB gzip (was one 357 KB gzip bundle). The remaining heavy chunk is the Client Page at 357 KB gzip (Recharts + date picker), acceptable while it is fetched only on that route.
4. **Documentation drift was already observed once.** A previous audit's findings lived only in chat. The new docs-sync rule exists because of it, and only time will show whether it holds.
5. **No automated accessibility verification.** The intent is strong; the proof is manual.

---

## 17. Improvement opportunities

**Correctness (small, high value)**

- ~~Add per-screen retry states where a query can fail.~~ — done in 9.5 (2026-12-26): shared `QueryErrorState` + `retryFailedQueries` at 21 sites across 21 files (helper kept behind an `isError` guard because `refetch()` always runs `queryFn`); a few secondary lookups still rely on the global toast.

**Performance (medium)**

- ~~Lazy-load five routes; keep Home and Clients eager~~ — done in 9.4 (2026-12-22): all 8 routes are lazy chunks, measured in §12. What remains here is moving the client-list filter into the data function when a real backend exists.

**Testing (medium)**

- Add extra E2E flows for global search when it lands in Milestone 10; the activity-log flow added in 9.1 went green with the 9.2 toast panel (2026-12-20).
- Configure coverage so the project can state a real number.

**Process (already started)**

- The docs-sync gate in `AGENTS.md` §6.1 keeps the two documents honest at task granularity, with a full re-audit reserved for milestone boundaries.

---

## 18. Prioritised roadmap

| Order | Item                                                                                                                                            | Why first                                                          | Effort | Risk   |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------ | ------ |
| 1     | **T1 — restore the suite**                                                                                                                      | Everything after this is blind without a working browser layer     | S      | Low    |
| 2     | **T2 — rule-compliance cleanup** (tags, fonts, splits, dead code)                                                                               | The tag contract just changed; migrating now is cheaper than later | M      | Medium |
| 3     | **T1d — toast and test leftovers**                                                                                                              | Closes the dismiss inconsistency and the remaining component gaps  | S      | Low    |
| 4     | **T2b — finish the T2 leftovers** (casts, `any`, duplication)                                                                                   | Small typed-code cleanup before more features land                 | S      | Low    |
| 5     | **A11y fixes — measured accessibility failures**                                                                                                | Real contrast, heading and label failures are known and cheap      | S      | Low    |
| 6     | **T1c — technical errors** (boundary, 404, `onError`) — **done**                                                                                | Unexpected failures were silent before T1c                         | S      | Low    |
| 7     | **T1b — runtime toasts** — **done**                                                                                                             | Makes the Notifications page reflect real expiries and checkpoints | M      | Medium |
| 8     | **T4 — one active plan per type** — **done**                                                                                                    | Small, high correctness value; also fixes compliance inputs        | S      | Low    |
| 9     | **C2 — compliance: both metrics** — **done**                                                                                                    | Requires T4 to be trustworthy; touches spec, data, UI and tests    | M      | Medium |
| 10    | **T3 — manual check-in entry** — **deferred 2026-12-15**                                                                                        | Only helps a client who refuses the client app (Release 2)         | L      | Medium |
| 11    | **T5 — edge cases** (DST, whole-number targets, deleted plan, pagination) — **done**                                                            | Small correctness fixes before the UI milestones                   | S      | Low    |
| 12    | **Cleanup commit** (delete `readme-setup.md`) — **done 2026-12-16**                                                                             | Its checklist lives in `PROJECT_CONTEXT.md` §9                     | S      | Low    |
| 13    | **M8 — settings and coach profile** — **done 2026-12-16**                                                                                       | Low risk, visible completeness                                     | M      | Low    |
| 14    | **M9 — toast panel, CI, performance, accessibility, RTL** — **in progress (9.1–9.5 done; 9.6 next)**                                            | CI last is fine; lazy routes should not wait if the demo is public | L      | Low    |
| 15    | **Milestone 10 — deferred features and small fixes** (search UI, Client renewal flow, client status badge, Home widgets, manual check-in entry) | New features wait until the polish and evidence work is done       | L      | Low    |
| 16    | **Release 2 — Supabase, auth, client app**                                                                                                      | Out of scope now                                                   | XL     | High   |

**Two reorderings worth arguing for:** the Error Boundary moved from M9 to **T1c** and shipped on 2026-12-14, and lazy-loading the heavy routes belongs at the start of **9.4**, because first-load size is the most visible quality signal a reviewer has.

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

| Concern                            | Location                                                                                                        |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Domain types and result wrappers   | `src/data/types.ts`                                                                                             |
| In-memory store and seeding        | `src/data/fixtures/index.ts`, `src/data/fixtures/seed.ts`                                                       |
| Data-access contract               | `src/data/{clients,plans,checkIns,progress,compliancePeriods,subscriptions,toasts,activityLog,search,coach}.ts` |
| Data-access copy helper            | `src/data/clone.ts`                                                                                             |
| Shared coach query hook            | `src/hooks/useCoach.ts`                                                                                         |
| Shared query error state           | `src/components/shared/QueryErrorState.tsx`, `src/lib/queryRetry.ts` (9.5)                                      |
| Cadence labels and meanings        | `src/lib/checkInCadence.ts` (9.5)                                                                               |
| Feature-cycle check                | `scripts/check-feature-cycles.mjs` (`pnpm cycles`)                                                              |
| Query-key factories                | `src/lib/queryKeys.ts`                                                                                          |
| Validation schemas                 | `src/lib/validation/{client,plan,progress,coach}.ts`                                                            |
| Shared image reading               | `src/lib/imageFile.ts` (coach photo, `PhotoDropzone`)                                                           |
| App shell and providers            | `src/App.tsx`, `src/routes/__root.tsx`                                                                          |
| Client page composition            | `src/routes/clients/$clientId.tsx`, `src/features/client-page/components/Client*Section.tsx`                    |
| Shared plan editing UI             | `src/features/plan-editing/components/`                                                                         |
| Diff engine                        | `src/features/check-ins/checkInDiff/`                                                                           |
| Review modal                       | `src/features/check-ins/components/ClientCheckInModal.tsx`                                                      |
| Copy-on-assign                     | `src/data/plans.ts` (`assignPlanToClient`)                                                                      |
| Compliance calculation             | `src/data/progress.ts` (`getComplianceRate`) and `src/data/compliancePeriods.ts`                                |
| Toast host and queue cap           | `src/features/notifications/components/ToastHost.tsx`                                                           |
| Plan activation rule               | `src/data/plans.ts` (`updatePlan` never changes `isActive`; fixed in T4)                                        |
| Coach profile and popup preference | `src/data/coach.ts`, `src/features/settings/`, `src/lib/validation/coach.ts`                                    |
| Test suites                        | `tests/unit/`, `tests/integration/`, `tests/e2e/`                                                               |
| Performance measurement harnesses  | `tests/perf/measure-cdp.mjs`, `tests/perf/measure-lighthouse.mjs`, `tests/perf/screenshot.mjs` (§12)            |
| Gates and process                  | `AGENTS.md` §2 and §6.1                                                                                         |

---

## 21. AI-assisted development

The project was built with heavy AI assistance: the application code, tests, tests infrastructure and documentation were produced with coding agents working under an explicit specification and constitution (`SPEC.md`, `AGENTS.md`).

For an honest reading of this repository:

- **Architecture and product decisions are owner-led.** Scope, data shapes and rules were decided and recorded before generation, and remain the source of truth.
- **Implementation was largely AI-generated and then reviewed.** The layering patterns, consistency and documentation quality reflect the written rules; the gaps this document recorded over time (missing boundary, cyclic features, shared store objects, dead store, red E2E) were fixed as they surfaced.
- **The code has been type-checked, linted, built and tested.** 481 of 481 unit/integration tests in 56 files and 21 of 21 E2E tests pass on 2026-12-26 (9.2 fixed the two E2E failures from the earlier toast overlay; 9.3 added copy-isolation and invalidation tests; 9.4 added intent-link, pending-skeleton and clients-prefetch tests; 9.5 added `QueryErrorState` and retry-recovery tests, `checkInSummaries` tests, the direct `PlanCard` cadence-copy test, the inert toast-panel test and the template delete-copy test). The browser layer covers every built route, including Settings, plus the 404 screen.
- **This assessment was produced by reading the code and running the gates**, not by trusting the project's own descriptions. Where the spec and the implementation disagree, both are reported.

The value of the exercise is not that AI can generate a large React app. It is that a written spec, enforced quality gates and an honest audit make the result reviewable.
