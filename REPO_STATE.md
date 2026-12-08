# REPO_STATE.md — handover

> Generated 2026-12-08 by OpenCode after `OPENCODE_PROMPT_4.md`.
> Baseline tag: `claude-sync-2026-12-08` (annotated) → commit `50f67bc`, created 2026-12-08.
> Previous baseline: `claude-sync-2026-12-04` → `df1959a`.

---

## 1. Header

| Item             | Value                                                                        |
| ---------------- | ---------------------------------------------------------------------------- |
| Generated        | 2026-12-08                                                                   |
| Branch           | `docs/sync-after-t2`                                                         |
| HEAD             | `50f67bc` — `docs: sync documents after T1 and T2`                           |
| Baseline tag     | `claude-sync-2026-12-08` → `50f67bc` (2026-12-08)                            |
| Previous tag     | `claude-sync-2026-12-04` → `df1959a`                                         |
| `origin/develop` | `2142f4f` — `Merge branch 'feature/t2-rule-compliance-cleanup' into develop` |

---

## 2. Working tree

`git status --short`:

```
 M ENGINEERING_NOTES.md
 M PROJECT_CONTEXT.md
 M README.md
 M REPO_STATE.md
 M SPEC.md
```

| Group                  | Reason                                                                                                                           |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `SPEC.md`              | Step 2 owner decisions: M9 split, roadmap order, client search scope, global search, C2 compliance, packages note, roadmap text. |
| `PROJECT_CONTEXT.md`   | Step 2: sync header, §0 change rows, §3.4 compliance, §3.8 search, §4 roadmap, §7 decisions.                                     |
| `README.md`            | Docs-sync: Document status block, corrected unit counts, Error Boundary task label, roadmap table, data-without-UI note.         |
| `ENGINEERING_NOTES.md` | Docs-sync: Document status block, §10 search and template-edit rows, corrected unit counts and E2E date.                         |
| `REPO_STATE.md`        | This handover (Step 3 answers + Step 4 plans).                                                                                   |

Per `AGENTS.md` §5, these sync docs stay uncommitted until the batch they belong to is pushed. No source code was changed.

---

## 3. Commits since baseline

None. The baseline tag is on `HEAD` (`50f67bc`).

---

## 4. Files changed since baseline

**Committed (`claude-sync-2026-12-08..HEAD`):** none.

**Uncommitted working tree:**

| File                   | Insertions | Deletions |
| ---------------------- | ---------: | --------: |
| `SPEC.md`              |         59 |        20 |
| `PROJECT_CONTEXT.md`   |         43 |        29 |
| `README.md`            |         19 |        14 |
| `ENGINEERING_NOTES.md` |         17 |        16 |
| `REPO_STATE.md`        |        355 |        61 |
| **Total**              |    **493** |   **140** |

---

## 5. Doc changes since baseline

### `SPEC.md`

| Section             | Old → new (one sentence)                                                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| §1 note on packages | Added: `framer-motion` stays for Milestone 9; `@supabase/supabase-js` returns in v2; the T2 fixture-seed split stays.                                         |
| §3.2                | Client-list search is narrowed to name/phone/email plus tag chips; intake/coach notes and plan/activity text move to global search.                           |
| §3.8                | Compliance now defines **two numbers** per plan type (adherence and cadence) and the `—` rule for empty windows.                                              |
| §3.9                | Global search rewritten: Home box, entity/field list, result groups, empty-query rule, `searchKeys.all` invalidation.                                         |
| §3.12               | Home hosts global search over the §3.9 entities instead of the old client-only description.                                                                   |
| §4.1                | `SearchResults` expanded to clients, plans, offers, notifications, check-ins, activity and a fixed pages list; added `SearchPageResult`.                      |
| §4.2                | `searchAll` comment updated to the new groups and invalidation rule.                                                                                          |
| §7                  | Roadmap reordered (T1d → T1c → T1b → T4 → C2 → T3 → T5 → cleanup) and Milestone 9 split into 9.1–9.9; Milestone 7 marked done; Milestone 8 gate list updated. |

### `PROJECT_CONTEXT.md`

| Section | Old → new (one sentence)                                                                                                       |
| ------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Header  | Sync date and baseline updated to 2026-12-08 / `claude-sync-2026-12-08` → `50f67bc`.                                           |
| §0      | Added rows for the M9 split, the new pre-M8 order, C2, client-search narrowing and the global-search scope.                    |
| §3.4    | Compliance now records adherence + cadence, the due-period rule and the `—` behaviour; notes the code is adherence-only today. |
| §3.8    | Global search scope widened to the full workspace; client search narrowed; notes that no mutation writes activity entries yet. |
| §4      | Roadmap order rewritten for 2026-12-08 and Milestone 8's gate list extended to T1d/T1c/T1b/C2/T5.                              |
| §7      | Added the 2026-12-08 decision block (M9 split, order, C2, search scope, packages, template-edit notice).                       |

### `README.md`

| Section         | Old → new (one sentence)                                                                |
| --------------- | --------------------------------------------------------------------------------------- |
| Document status | Verified against `50f67bc` on 2026-12-08; gates unchanged.                              |
| Testing         | Unit count corrected from 287 to 295 (35 files).                                        |
| Error handling  | The missing Error Boundary/route error is now scheduled for **T1c**, not the closed T1. |
| Data without UI | `activityLog`/`search`/`logCheckIn` now point at Milestone 9 (9.1–9.2) and T3.          |
| Roadmap         | Table expanded with T1d, T1c, T1b, C2, T5, the cleanup commit and the 9.1–9.9 split.    |

### `ENGINEERING_NOTES.md`

| Section         | Old → new (one sentence)                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Document status | Verified against `50f67bc` on 2026-12-08.                                                                                 |
| §10 row 8       | Client search scope now says it narrows to name/phone/email in the search task (9.2).                                     |
| §10 row 11      | Added "Template edited after assignment: nothing happens, by design (copy-on-assign); the coach gets no notice until T5". |
| §11 and §15     | Unit count corrected from 287 to 295; E2E verification date moved to 2026-12-08.                                          |

### `AGENTS.md`

No change since the baseline.

---

## 6. Decisions recorded since baseline

The owner's decisions of 2026-12-08:

1. **Milestone 9 is split into 9.1–9.9** — activity log → global search → architecture → performance → UI polish → accessibility → test infrastructure → CI → release. Each needs its own RADIO and approval.
2. **Pre-M8 order:** T1d → T1c → T1b → T4 → C2 → T3 → T5 → cleanup commit. Milestone 8 starts only after all are done.
3. **T1d:** toast close calls `dismissToast`; remove the unused `useToastStore`; skip the Home sweep invalidation when nothing was archived; add component tests for the tag dialog, the progress add dialogs and the plan content forms; run E2E in the **pre-push** hook.
4. **T1c:** top-level Error Boundary, 404 page, route `errorComponent`, global Query/Mutation `onError` action toast. Business outcomes stay typed results.
5. **T1b:** create `package_expired` when the sweep archives a client and `plan_overdue` from the checkpoint date; one per issue, no duplicates.
6. **T5:** DST streak, nutrition decimal sums, "Deleted plan" inbox group, pagination clamp after archiving, template-edit notice.
7. **Global search:** clients (name/phone/email/tags/intake/coach notes), plans (title/sub-type/tags), offers, notifications, check-in coach notes, activity log, fixed pages list. Client-list search narrows to name/phone/email + tag chips; intake notes move to global search.
8. **C2:** two numbers per plan type — adherence (`as_planned` ÷ logged) and cadence (distinct due periods with ≥1 check-in ÷ periods due).
9. **Packages:** `framer-motion` stays; `@supabase/supabase-js` returns in v2; the T2 seed split stays.
10. **Template edit:** nothing happens to assigned copies, by design; the coach gets no notice until T5.

---

## 7. Quality gate table

Run on 2026-12-08 against the working tree above.

| Gate             | Command              | Result                                                             |
| ---------------- | -------------------- | ------------------------------------------------------------------ |
| Lint             | `pnpm lint` (oxlint) | **0 warnings, 0 errors** (exit 0)                                  |
| Format           | `pnpm format:check`  | **clean** (all matched files)                                      |
| Types            | `pnpm typecheck`     | **0 errors** (`tsc -b --noEmit`)                                   |
| Unit/integration | `pnpm test`          | **295 passed / 295**, 35 files                                     |
| E2E              | `pnpm test:e2e`      | **8 passed / 8**, 0 failed (Chromium, 6 workers)                   |
| Build (info)     | `pnpm build`         | ok — 1,201.49 kB JS (353.22 kB gzip), 59.90 kB CSS (10.13 kB gzip) |

Supplementary, not one of the five gates: `pnpm lint:tailwind` reports **2 warnings**, both `cssConflict` on `src/styles/globals.css:256` (`opacity-0` vs `group-focus-within:opacity-100` in `.photo-overlay`). This is a variant false positive, not a runtime bug.

---

## 8. Project copies to refresh

The Claude Project holds static copies. Replace these files there:

- `SPEC.md` (changed)
- `PROJECT_CONTEXT.md` (changed)
- `README.md` (changed)
- `ENGINEERING_NOTES.md` (changed)
- `REPO_STATE.md` (this file, rewritten)

`AGENTS.md` is unchanged since the baseline.

---

## 9. Open questions

**Rule:** this table is persistent. Answered questions stay here and move to **Answered — open for discussion**; they are never deleted from the report. The owner uses this section to argue decisions with Claude.

| ID  | Question                  | Options                                                                                                                                                                                                                             | Answer / decision                                                                     | Status            | Date       |
| --- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ----------------- | ---------- |
| Q1  | T1b data contract         | **A.** One `syncCoachNotifications(coachId)` that archives, creates both toast types and returns `{ archivedClients, createdToasts }`. **B.** Keep `checkAndArchiveExpiredPackages` and add a separate `generatePlanOverdueToasts`. | None. Approval was discussed, then withdrawn on 2026-12-08.                           | **Open**          | 2026-12-08 |
| Q2  | Runtime toast dedupe      | **A.** Match `type + clientId + planType + triggerDate` (no schema change). **B.** Add `Toast.dedupeKey` (`plan_overdue:<planId>:<checkpointDate>`, `package_expired:<packageId>:<expiryDate>`) for a stable identity.              | None. Approval was discussed, then withdrawn on 2026-12-08.                           | **Open**          | 2026-12-08 |
| Q3  | `lint:tailwind` as a gate | **A.** Keep it supplementary (currently exit 0 with 2 false-positive warnings). **B.** Make it a sixth gate after fixing/silencing the warnings. **C.** Replace it with a targeted no-arbitrary-values check.                       | None.                                                                                 | **Open**          | 2026-12-08 |
| Q4  | Cleanup commit timing     | **A.** "Covered" = fixed **or** moved into `PROJECT_CONTEXT.md` with a pointer; delete at the cleanup commit. **B.** "Covered" = fixed; delete at 9.9. **C.** Delete now and rely on this file.                                     | None. `REPO_STATE_FOLLOWUP.md` does not exist, so only `readme-setup.md` is affected. | **Open**          | 2026-12-08 |
| Q5  | T3 parked questions       | The three questions recorded in `PROJECT_CONTEXT.md` §4.                                                                                                                                                                            | Parked by decision; answered at T3 kickoff.                                           | **Open until T3** | 2026-12-08 |
| Q6  | Merged feature branches   | **A.** Keep them. **B.** Delete merged local/remote feature branches after `git branch --merged develop`.                                                                                                                           | None. `main` and `develop` are never deleted.                                         | **Open**          | 2026-12-08 |

---

## 10. Step 3 — read-only answers

### A. T1 leftovers

| #   | Question                                                                        | Answer                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Status       |
| --- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| A1  | Are `package_expired` / `plan_overdue` created at runtime?                      | **Seed only.** `src/data/fixtures/toasts.ts` holds static rows; `src/data/toasts.ts` only reads and dismisses; `src/data/subscriptions.ts:39-55` archives without creating a toast; no code derives `plan_overdue` from `checkpointDate`.                                                                                                                                                                                                                                                                             | **Not done** |
| A2  | Does the ToastHost close button call `dismissToast`? Is `useToastStore` unused? | **Partly.** The X calls `handleClose` (`src/features/notifications/components/ToastHost.tsx:22-24,59`), which only adds to local `hiddenIds`; "Don't show again" calls `dismissToast` (`:71`). `useToastStore` (`src/stores/toastStore.ts:34`) is unused outside its file; only `MAX_VISIBLE_TOASTS` is imported by `ToastHost`.                                                                                                                                                                                      | **Partly**   |
| A3  | Does Home invalidate keys when the sweep archives nothing?                      | **Yes, unconditionally.** `src/features/subscriptions/hooks/useCheckAndArchiveExpiredPackages.ts:9-13` invalidates `clientKeys.all`, `subscriptionKeys.all`, `toastKeys.all`; `src/routes/index.tsx` calls it on mount.                                                                                                                                                                                                                                                                                               | **Not done** |
| A4  | Error Boundary, not-found route, route `errorComponent`, global `onError`?      | **None.** No `ErrorBoundary`, `errorComponent`, `notFoundComponent` or Query `onError` in `src/`; `src/routes/__root.tsx` is the plain root; `src/lib/queryClient.ts` has only default options.                                                                                                                                                                                                                                                                                                                       | **Not done** |
| A5  | Component tests for the tag dialog, progress add dialogs, plan content forms?   | **Missing.** `tests/unit/components/` has only `segmented.test.tsx`; `tests/unit/features/plans/` has `planSchema.test.ts` and `planMutationInvalidation.test.tsx`; no tag-dialog, progress-add or plan-content-form tests.                                                                                                                                                                                                                                                                                           | **Not done** |
| A6  | E2E for `/settings`?                                                            | **No.** `tests/e2e/` has `appShell`, `clientsPage`, `notifications`, `planBuilder`, `subscriptions`; no settings spec.                                                                                                                                                                                                                                                                                                                                                                                                | **Not done** |
| A7  | Husky hooks and `lint:tailwind`?                                                | **Partly.** Only `.husky/pre-push` exists; it runs `pnpm lint`, `pnpm lint:tailwind`, `pnpm typecheck`, `pnpm format:check`, `pnpm test` (Vitest) — **not** `pnpm test:e2e`. `tailwind-lint` uses Tailwind IntelliSense: it reports `cssConflict` and `suggestCanonicalClasses`, flags arbitrary values only when a canonical class exists (`h-[432px]` → `h-108`), and does **not** enforce the no-arbitrary-values rule (`text-[11px]`, `bg-[#f3a123]` pass). Recommended: keep it supplementary, not a sixth gate. | **Partly**   |

### B. T2 leftovers

| Item                                      | Answer                                                                                                                                                                            | Status                |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| `any` in form generics                    | **1 remains:** `src/features/plans/components/CardioContentForm.tsx:44` (`useForm<CardioFormInput, any, CardioFormValues>`); Nutrition (`:42`) and Workout (`:38`) use `unknown`. | **Partly**            |
| Duplicated `PLAN_TYPE_LABELS`             | **3 copies:** `PlanTemplateCard.tsx:9`, `ClientOverviewSection.tsx:10`, `PlanCard.tsx:8`.                                                                                         | **Not done**          |
| Duplicated `formatSigned`                 | **2 local copies:** `ClientOverviewSection.tsx:20`, `BodyWeightSection.tsx:30` (distinct from the `checkInDiff/formatting.ts` helpers).                                           | **Not done**          |
| Duplicated `startOfToday`                 | **2 copies:** `src/lib/validation/plan.ts:167`, `src/features/plans/components/PlanCard.tsx:91`.                                                                                  | **Not done**          |
| Client-list search matches `intakeNotes`? | **Yes:** `src/data/clients.ts:69` joins `client.intakeNotes ?? ''`. Must narrow in the search task (9.2).                                                                         | **Not done**          |
| Remaining `as` casts                      | **3:** `src/features/progress/components/MeasurementsSection.tsx:71,80,112` (Recharts prop shapes). Everything else is `as const` or import text.                                 | **Not done**          |
| Files over 200 lines                      | **3:** `src/data/fixtures/plans.ts` 455, `src/data/fixtures/checkIns.ts` 365, `src/data/types.ts` 228 — data declarations, no behaviour.                                          | **Done / acceptable** |
| `tests/unit/setup.test.tsx`               | Exists; renders a "vitest ready" component. It tests the harness, not the app. Candidate for deletion.                                                                            | **Not done**          |

### C. Router

**No code splitting.** `vite.config.ts` calls `TanStackRouterVite()` with no options; `autoCodeSplitting` is not set, and `src/routeTree.gen.ts` contains no `createLazyFileRoute` or dynamic imports. All eight routes are eagerly imported. **Not done** (scheduled for 9.4).

### D. Activity log

**No mutation writes entries.** `src/data/activityLog.ts` is read-only; there is no `activityLogs.push` or helper anywhere in `src/data/`. Only the fixtures populate `activityLogs`. **Zero events written today.** **Not done** (9.1).

### E. Template edit and assign dialogs

**Both mention copy-on-assign.**

- `src/features/plans/components/EditPlanDialog.tsx:31-35` (template mode): "Updates this plan. Any plans already assigned to clients are copies and are unaffected."
- `src/features/plan-builder/components/AssignPlanDialog.tsx:106`: "Creates a copy of this template as the client's active plan."

**Done** — the T5 template-edit notice already exists; only a regression test/wording check is needed.

### F. Search

| Item                 | Answer                                                                                                                                 |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Signature            | `searchAll(coachId: string, query: string): SearchResults` — `src/data/search.ts:10`.                                                  |
| Result groups/fields | `clients` (name, phone, email, tags), `plans` (title), `notes` (activity `description`). No offers, notifications, check-ins or pages. |
| `searchKeys`         | `src/lib/queryKeys.ts:72-75` — `all`, `results(coachId, query)`; **defined but unused**.                                               |
| Hook/screen          | No `useSearch` hook and no screen.                                                                                                     |
| Invalidations        | **None** invalidate `searchKeys.all`.                                                                                                  |
| Client-list search   | Separate, in `src/data/clients.ts`; also matches `intakeNotes`.                                                                        |

Status against the agreed scope: **Not done.**

### G. Git

| Item             | Value                                                                                                                                      |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `origin/develop` | `2142f4f` — `Merge branch 'feature/t2-rule-compliance-cleanup' into develop`                                                               |
| Local branches   | `develop`, `docs/sync-after-t2` (current), `main`, and nine `feature/*` branches                                                           |
| Remote branches  | `origin/main`, `origin/develop`, five `origin/feature/*`                                                                                   |
| Tags             | `claude-sync-2026-11-30` (6173655), `-2` (5c5c74f), `-3` (9f7d94f), `claude-sync-2026-12-04` (df1959a), `claude-sync-2026-12-08` (50f67bc) |
| HEAD             | `50f67bc` on `docs/sync-after-t2`                                                                                                          |
| Uncommitted      | `SPEC.md`, `PROJECT_CONTEXT.md`, `README.md`, `ENGINEERING_NOTES.md` (Step 2 + docs sync)                                                  |

### Cleanup checklist (`readme-setup.md`)

`REPO_STATE_FOLLOWUP.md` does not exist. Findings from `readme-setup.md` still open:

- **Correctness:** C1 (T4), C2 (C2), C5 (T1c), C6 (9.3), C7 (9.3), C8 (T1b).
- **Architecture:** A1 (9.3), A2 (9.3/v2), A3 (v2), A4 (9.3), A6 (keep/documented).
- **Performance:** P1, P3, P5 (9.4); P2 (T1d); P4 (keep).
- **Reliability:** S2 (T1c), S3 (partial `isError` coverage).
- **Code quality:** Q2, Q3, Q4 (T5/9.5), Q5 (T1d).
- **Testing:** T-3 (T1d), T-4 (T1d for `/settings`), T-6 (9.7), T-7 (9.6), T-8 (T5/cleanup).
- **Edge cases:** E1–E4 (T5), E5 (C2), E8 (9.2).
- **Closed:** C3, C4, A5, Q1, Q6, Q7, T-9, and the 3 E2E failures (T1/T2); F-questions §7.1–.3 and .5 are decided.

**Therefore the cleanup commit cannot delete `readme-setup.md` yet** unless "covered" means "scheduled". See open question 4.

---

## 11. Step 4 — plans (not approved, not started)

### T1d — T1 leftovers

**Objective.** Close the T1 leftovers: the toast close button dismisses instead of session-hiding; the unused `useToastStore` is removed; Home skips invalidation when the expiry sweep archives nothing; add the missing component tests; run E2E in the pre-push hook.

**RADIO.**

- **R:** `SPEC.md` §3.11 (dismiss only stops the popup; the item stays on Notifications), §3.12, §3.15; `AGENTS.md` §2 (gates), §3 (hook/invalidation rules), §5 (pre-push), §9 (tests); `PROJECT_CONTEXT.md` §4 T1d.
- **A:** `dismissToast` is the single dismiss path; `hiddenIds` is a session fallback only; the sweep mutation returns `Client[]`; `MAX_VISIBLE_TOASTS` is the only export of `toastStore.ts` still used.
- **D:** close calls `dismissToast.mutate(id)` (and may still add to `hiddenIds` for instant feedback); keep `MAX_VISIBLE_TOASTS` by moving it to `src/lib/toast.ts`; `onSuccess` returns early when `archived.length === 0`; E2E in `pre-push`, never `pre-commit`.
- **I:** files below.
- **O:** closing a toast removes the popup and keeps the item on Notifications; Home stops refetching on every visit; the three untested UI areas have tests; the pre-push hook runs E2E.

**Files.**

- `src/features/notifications/components/ToastHost.tsx` — close calls `dismissToast`.
- `src/stores/toastStore.ts` — delete `ToastItem`, `ToastState`, `promote`, `useToastStore`; keep/move `MAX_VISIBLE_TOASTS` to `src/lib/toast.ts` and update the import.
- `src/features/subscriptions/hooks/useCheckAndArchiveExpiredPackages.ts` — skip invalidation when the sweep returns an empty array.
- `tests/unit/features/notifications/ToastHost.test.tsx` (new) — close and "Don't show again" dismiss; 5 visible + queue; elapsed text.
- `tests/unit/features/clients/TagDialog.test.tsx` (new).
- `tests/unit/features/progress/ProgressDialogs.test.tsx` (new) — add photo and add measurement validation/submit.
- `tests/unit/features/plans/PlanContentForms.test.tsx` (new) — nutrition meal-sum block, cardio reps vs duration, workout prescription fields.
- `tests/unit/features/subscriptions/useCheckAndArchiveExpiredPackages.test.ts` (new) — no invalidation when empty, invalidation when non-empty.
- `.husky/pre-push` — add `pnpm test:e2e`.
- `tests/e2e/notifications.spec.ts` — assert close hides the popup and the card remains on Notifications.

**Tests at three levels.**

- **Unit:** the four new suites above.
- **Integration:** `tests/integration/notificationsPage.test.tsx` — closing the popup keeps the notification listed; `tests/integration/app.test.tsx` — Home with an empty sweep does not invalidate.
- **E2E:** `notifications.spec.ts` close assertion; the hook itself is verified by running the pre-push script.

**Review checklist.** All five gates; no `any`; no inline query keys; close button has an accessible name; keyboard reachable; Prettier clean; docs impact (README testing/Husky line, ENGINEERING_NOTES §10 Q5); the pre-push hook does not duplicate a future CI run.

**Commit plan (single-line messages).**

1. `fix(notifications): dismiss the toast when the popup is closed` — `ToastHost.tsx`, `toastStore.ts`, `src/lib/toast.ts`, test.
2. `perf(home): skip invalidation when the expiry sweep archives nothing` — hook + test.
3. `test(clients,progress,plans): cover tag, progress and plan content dialogs` — new unit tests.
4. `chore(husky): run E2E in the pre-push hook` — `.husky/pre-push`.

---

### T1c — Technical errors

**Objective.** Add a top-level Error Boundary, a 404/not-found page, a route `errorComponent`, and a global query/mutation `onError` that shows an action toast. Expected business outcomes stay typed results.

**RADIO.**

- **R:** `AGENTS.md` §7 (throw only for invariants; Error Boundary separate from expected states), §2 (a11y); `SPEC.md` §3.15; `PROJECT_CONTEXT.md` §3.10.
- **A:** React Error Boundaries catch render errors only; TanStack Router `errorComponent`/`notFoundComponent` cover route errors; TanStack Query `QueryCache`/`MutationCache` `onError` is the global hook; `actionToastStore` is the short, non-dismissible feedback channel.
- **D:** one root boundary; root `notFoundComponent` (404) and `errorComponent`; global `onError` pushes a generic message (no stack or sensitive detail); never toast expected `Result` failures.
- **I:** files below.
- **O:** unexpected render/query errors show a recoverable screen or toast; unknown paths show a 404 with a Home link; no blank screen.

**Files.**

- `src/components/shared/ErrorBoundary.tsx` (new) — class component, fallback UI, "Reload" action.
- `src/components/shared/RouteError.tsx` (new) — route error fallback with retry and Home link.
- `src/components/shared/NotFound.tsx` (new) — semantic 404 page.
- `src/routes/__root.tsx` — wrap `<Outlet />`, set `notFoundComponent` and `errorComponent`.
- `src/lib/queryClient.ts` — `QueryCache`/`MutationCache` `onError` → `useActionToastStore.getState().push(...)`.
- Tests: `tests/unit/components/ErrorBoundary.test.tsx`, `tests/unit/lib/queryClient.test.ts`, `tests/integration/app.test.tsx`, `tests/e2e/appShell.spec.ts`.

**Tests at three levels.**

- **Unit:** a child throw renders the fallback and retry resets; a failing query/mutation triggers one action toast.
- **Integration:** an unknown path renders the 404 component; a throwing route renders `RouteError`.
- **E2E:** visit `/does-not-exist`, assert the 404 heading and that the Home link navigates back.

**Review checklist.** Fallback has `role="alert"` and focus management; no stack traces in UI; toast is generic; expected `Result` states are never toasted; all five gates; docs impact (README limitation removed, ENGINEERING_NOTES §13).

**Commit plan.**

1. `feat(errors): add a top-level error boundary`
2. `feat(errors): add 404 and route error components`
3. `feat(query): surface unexpected query and mutation errors as action toasts`
4. `test(errors): cover the boundary, 404 and global error toast`

---

### T1b — Runtime toasts

**Blocked on Q1 and Q2.** This plan is written so either option can be executed without rewriting it.

**Objective.** Create `package_expired` when the expiry sweep archives a client and `plan_overdue` from the checkpoint date, one per issue, no duplicates.

**RADIO.**

- **R:** `SPEC.md` §3.11 (types, dynamic elapsed from `triggerDate`, one per issue, never daily re-fire, Notifications always lists, max 5), §4.1 (`Toast`), §4.2; `AGENTS.md` §3 (business logic in `data/*.ts`, mutations invalidate) and §7.
- **A:** `triggerDate` is the checkpoint/expiry date; `getActiveToasts` returns non-dismissed; `getNotifications` returns all; Home runs the sweep.
- **D:** generate in the data layer; dedupe using **Q2's chosen key** (if `dedupeKey` is approved, compare it; otherwise normalise `triggerDate` to `YYYY-MM-DD` and compare `type + clientId + planType + triggerDate`); `package_expired` per newly archived client; `plan_overdue` per active assigned plan with `checkpointDate < today` and an active client; a new key creates a new toast; dismissed issues never re-fire.
- **I:** files below, following **Q1's chosen shape**.
- **O:** after the Home sweep the coach sees both toast types; reruns create no duplicates; the Notifications page lists them.

**Files.**

- `src/data/toasts.ts` — **Q1 option A:** add `syncCoachNotifications(coachId)` returning `{ archivedClients, createdToasts }`, with the Q2 dedupe check. **Q1 option B:** add `generatePlanOverdueToasts(coachId)` and keep the sweep separate.
- `src/data/subscriptions.ts` — keep `checkAndArchiveExpiredPackages` as the archive primitive; create `package_expired` from the sync function (option A) or a dedicated expiry-toast function (option B).
- `src/features/subscriptions/hooks/useCheckAndArchiveExpiredPackages.ts` → replace with `useSyncCoachNotifications` (option A) or extend the existing hook (option B); invalidate `clientKeys.all`, `subscriptionKeys.all`, `toastKeys.all` only when something changed.
- `src/routes/index.tsx` — call the chosen hook.
- **Q2 option B only:** `SPEC.md` §4.1 `Toast.dedupeKey`, the seed fixtures, and every toast writer.
- Tests: `tests/unit/data/toasts.test.ts`, `tests/unit/features/subscriptions/useSyncCoachNotifications.test.ts` (or the existing hook test), `tests/integration/app.test.tsx`, `tests/e2e/notifications.spec.ts`.

**Tests at three levels.**

- **Unit:** one `package_expired` per archived client; one `plan_overdue` per overdue active plan; rerun creates none; dismissed not recreated; a new dedupe key creates a new toast; only the coach's clients.
- **Integration:** Home shows both toasts and they appear on Notifications; no duplicates after a second mount.
- **E2E:** after the sweep, both toast types are visible; dismissing one keeps the card on Notifications.

**Review checklist.** No duplicates under Q2's rule; `triggerDate` is the real checkpoint/expiry; elapsed time computed at render; the 5-toast cap/queue is untouched; no toast for inactive clients/plans; typed results; all five gates; docs impact (SPEC §3.11/§4.1/§4.2, README not-a-limitation, ENGINEERING_NOTES §10).

**Commit plan.**

1. `feat(notifications): create a toast when a package expires`
2. `feat(notifications): derive plan-overdue toasts from checkpoint dates`
3. `refactor(notifications): sync coach notifications in one data function`
4. `test(notifications): cover runtime toast generation and dedupe`

---

## 12. Proposed next actions (waiting for approval)

1. Approve and merge `docs/sync-after-t2` into `develop` (no-ff), then push `develop`.
2. Answer Q1–Q6 in §9; answered items stay in the table and move to "Answered — open for discussion".
3. Approve T1d, T1c or T1b (in that order) to start implementation.
