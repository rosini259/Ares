# Ares Coach App — documentation audit & handover

> **What this file is.** The working record of a documentation audit (README + ENGINEERING_NOTES) and the
> handover list of everything the audit found. The owner asked to keep it so the findings can be resolved later.
> It is **not** a deliverable document for the public repo.
>
> **Rules for this task:** only `README.md`, `ENGINEERING_NOTES.md` and this file may be written.
> No source code is changed. Findings are evidence-based; nothing is presented as done before it is.
>
> Last rewritten: 2026-12-02 (after both documents were generated; gates re-run and corrected).
> Refreshed 2026-12-04 before the documentation commit — see section 12.

---

## 1. Owner decisions (all dates recorded)

| #   | Date       | Question                       | Decision                                                                                                                                                               |
| --- | ---------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | 2026-11-30 | Which state to document?       | Treat **Milestone 7 as finished** and document the current working tree (Subscriptions, Notifications, Home metrics).                                                  |
| 2   | 2026-11-30 | Product name / deployment      | **Ares Coach App**. No deployment yet; deployment follows V1. README will be updated as the project grows. Getting Started is local-only.                              |
| 3   | 2026-11-30 | AI-assisted development        | Mentioned **only** in `ENGINEERING_NOTES.md`, never in the public README.                                                                                              |
| 4   | 2026-11-30 | Roadmap status                 | T1–T4 and Milestones 8–9 have **not** started. M7 = complete.                                                                                                          |
| 5   | 2026-11-30 | `seed.ts`                      | Intentional temporary fixture data. **Do not report its bulk as debt.** Deleted when Supabase lands.                                                                   |
| 6   | 2026-11-30 | Memory file                    | Authorized for the duration of the task; owner now wants the findings kept for handover.                                                                               |
| 7   | 2026-11-30 | README diagrams                | **Four** diagrams: layered architecture, route→feature→data map, logical ERD, check-in review sequence. The read/mutation lifecycle diagram goes in ENGINEERING_NOTES. |
| 8   | 2026-11-30 | ERD framing                    | Label it a **logical data model** (TypeScript), not a database schema. Relations are convention-only.                                                                  |
| 9   | 2026-11-30 | Planned architecture in README | **README shows only what exists today.** No dashed "planned" nodes.                                                                                                    |
| 10  | 2026-11-30 | Compliance metric              | **Both metrics** must be tracked and shown: item-level adherence _and_ cadence-based expectation. Not implemented.                                                     |
| 11  | 2026-11-30 | One-active-plan rule           | Document as **planned**, not implemented (T4).                                                                                                                         |
| 12  | 2026-11-30 | SPEC custom-tag contract       | Continue documenting **as if the new SPEC is fixed**, until the code migration lands.                                                                                  |
| 13  | 2026-12-01 | README length                  | **Roughly 300–400 lines**, split across **two files** (README + ENGINEERING_NOTES), not one long README.                                                               |

---

## 2. Repository snapshot

| Item                   | Value                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------- |
| Branch                 | `feature/milestone-7-subscriptions-notifications`                                                 |
| HEAD                   | `cd6c1eb docs: record T4 rule and established patterns`                                           |
| Working tree           | Milestone 7 code uncommitted (modified + untracked); `SPEC.md` modified with the new tag contract |
| Structure              | Single-package Vite SPA — **not** a monorepo                                                      |
| CI                     | None (`.github/` absent)                                                                          |
| Env / secrets          | None (`.env*` absent, no Supabase client initialised)                                             |
| `README.md`            | **Delivered 2026-12-02** — replaced the Vite template; 375 lines                                  |
| `ENGINEERING_NOTES.md` | **Delivered 2026-12-02** — new file; both carry a Document status block                           |

### Verified quality gates

| Gate               | Command                        | Result                                                       | Date       |
| ------------------ | ------------------------------ | ------------------------------------------------------------ | ---------- |
| Lint               | `pnpm lint` (oxlint)           | 0 errors / 0 warnings                                        | 2026-12-02 |
| Format             | `pnpm exec prettier --check .` | clean                                                        | 2026-12-02 |
| Types              | `pnpm typecheck`               | 0 errors                                                     | 2026-12-02 |
| Unit + integration | `pnpm test`                    | **32 files / 255 passed, 3 failed** (hardcoded `2026-12-01`) | 2026-12-02 |
| Build              | `pnpm build`                   | succeeds; **1,199.89 kB / 352.59 kB gzip**                   | 2026-12-04 |
| E2E                | `pnpm test:e2e`                | **1 passed / 3 failed** (Chromium, 32.0 s)                   | 2026-12-02 |

---

## 3. Documented status vocabulary

**Implemented** · **Partially Implemented** · **Planned** · **Intentionally Deferred** · **Not Implemented**
Every claim in the two documents uses one of these, plus an evidence tag: **Verified / Inferred / Owner-confirmed / Unknown / Proposed**.

---

## 4. What exists today (verified)

### Application

- 8 route screens: `/`, `/clients`, `/clients/$clientId`, `/plan-builder`, `/check-ins`, `/notifications`, `/subscriptions`, `/settings`.
- Client Page with 5 tabbed sections (Overview, Progress, Check-ins, Plans, Notes) + package card.
- Clients: search, status filter, tag chips (AND), 3-state column sort, pagination, create, archive/reactivate, tag editing.
- Plan Builder: template CRUD, assign with checkpoint date + frequency, copy-on-assign.
- Plans: in-place edit (meta + content), delete, per-plan-type compliance cards.
- Check-ins: review inbox with client cards, status filter, review modal (grouped diff, vs-plan/vs-previous, per-item coach notes), mark-all-reviewed.
- Progress: Recharts weight/measurement charts, change-per-check-in bars, photo gallery, measurement CRUD.
- Subscriptions: offer CRUD + assign-to-client (renews package and reactivates the client).
- Notifications: toast host (max 5 visible), Notifications page with type filter chips, navigation to client.
- Home: active clients, estimated revenue, pending check-ins, and an expiry sweep on mount.

### Codebase

| Layer                    | Count                                                       |
| ------------------------ | ----------------------------------------------------------- |
| Feature modules          | 8                                                           |
| Feature components       | 50 `.tsx`                                                   |
| Feature hooks            | 48 `.ts`                                                    |
| Data modules             | 9 + `types.ts` + `fixtures/`                                |
| Exported data functions  | 46                                                          |
| Query-key factories      | 9                                                           |
| Zustand stores           | 4 (`uiStore`, `actionToastStore`, `tagStore`, `toastStore`) |
| shadcn primitives        | 18                                                          |
| Shared/layout components | 8                                                           |
| Tests                    | 34 files / 283 tests                                        |
| E2E specs                | 3 flows                                                     |

### Architecture (verified)

`Route → feature component → TanStack Query hook → src/data/*.ts → getDatabase() singleton → fixtures`.
`getDatabase()` / `seedDatabase()` are imported only inside `src/data/`. No component calls a data function. No inline query keys.

### Cross-feature coupling (verified by import scan)

```
check-ins     → clients, plans
clients       → check-ins, plans, settings
notifications → settings
plan-builder  → clients, plans, settings
plans         → plan-builder, progress
progress      → check-ins
subscriptions → clients, settings
```

---

## 5. Findings backlog (the handover list)

> Ordered by what needs action. Every row has a file reference so it can be resolved without re-auditing.

### 5.1 Correctness and stated-rule violations

| #   | Finding                                                                           | Evidence                                                                                                   | Fix                                                                                                                                        | Planned          |
| --- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------- |
| C1  | `updatePlan` sets `isActive = true`, breaking "one active plan per client + type" | `src/data/plans.ts:59`; test `tests/unit/data/plans.test.ts` — "marks the plan active on update"           | Remove the assignment; rewrite that test                                                                                                   | **T4**           |
| C2  | Compliance measures item adherence only, not cadence                              | `src/data/progress.ts:114-146` divides `as_planned` by logged items; `expected = 0` when nothing is logged | Owner wants **both**: keep adherence, add expected check-ins from `Plan.checkInFrequency`; update SPEC §3.8, data, `ComplianceCard`, tests | Not scheduled    |
| C3  | Plan mutations never invalidate `progressKeys.compliance`                         | `useUpdatePlan.ts`, `useDeletePlan.ts`, `useAssignPlanToClient.ts`                                         | Add the compliance key to each `onSuccess`                                                                                                 | **T1**           |
| C4  | `tagStore` holds domain data in Zustand (two sources of truth)                    | `TagPicker.tsx`, `src/routes/clients/index.tsx`; new SPEC §4.2 defines the data-layer contract             | Implement `getCustomTags` + internal `registerCustomTags`, add `customTags` to fixtures, register on create/update, delete the store       | **T2**           |
| C5  | No Error Boundary and no route `errorComponent`                                   | 0 hits in `src/`                                                                                           | Add a boundary in `__root.tsx` + a test                                                                                                    | Proposed (cheap) |
| C6  | Live store objects cross the Query seam                                           | `src/data/fixtures/index.ts` (singleton by reference), `clients.ts:59-63`, in-place mutations              | Return shallow copies from read functions                                                                                                  | Proposed         |
| C7  | `coaches[0]` hardcoded instead of `getCurrentCoach()`                             | `clients.ts:47,61,69`, `coach.ts:5`                                                                        | Centralise the identity lookup                                                                                                             | v2               |
| C8  | No runtime creation of `plan_overdue` / `package_expired` toasts                  | `type ToastType` exists; only `seed.ts` creates toasts                                                     | Derive toasts in the data layer                                                                                                            | v2 (v1 scope)    |

### 5.2 E2E failures (open — blocks a green gate)

| Test                                              | Failure                                          | Cause                                                                              | Introduced by M7 |
| ------------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------- | ---------------- |
| `appShell.spec.ts` — shell navigation             | strict-mode violation: two links match "Clients" | Home's new "View all clients" link; locator not scoped                             | **Yes**          |
| `clientsPage.spec.ts` — create/archive/reactivate | `Add client` click intercepted 30 s              | Toast stack (5 seeded toasts, ~630 px) covers the page header on a 720 px viewport | **Yes**          |
| `planBuilder.spec.ts` — create/assign/edit        | `New plan` click intercepted 30 s                | Same overlay                                                                       | **Yes**          |

Fixes for **T1**: scope nav locators to the sidebar landmark (`AGENTS.md` §2.8) and constrain the toast stack height so it never covers page actions. Both are real user-facing issues, not only test issues.

### 5.3 Architecture

| #   | Finding                                                   | Detail                                                                                   | Action                                                                      |
| --- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| A1  | Feature dependency cycles                                 | `clients ↔ check-ins ↔ plans`, `plans ↔ plan-builder`, `plans → progress → check-ins`    | Move Client Page composition out of `clients/`; extract shared plan-meta UI | Proposed  |
| A2  | `settings` is the app-wide coach provider                 | `useCoach` imported by 6 features while the Settings route is a placeholder              | Rename to `features/coach/`                                                 | v2        |
| A3  | `Plan` is not a discriminated union                       | `type` + `content` independent; guards assert rather than prove (`checkInDiff/types.ts`) | Model as `{ type: 'workout'; content: WorkoutPlanContent } \| …`            | v2 schema |
| A4  | `noUncheckedIndexedAccess` off                            | `tsconfig.app.json`; indexed access unsound                                              | Enable and fix the handful of sites                                         | Cleanup   |
| A5  | Barrel file                                               | `src/features/check-ins/checkInDiff/index.ts`                                            | Inline imports                                                              | Cleanup   |
| A6  | `resetDatabase()` uses `Object.assign` on the same object | Tests depend on it                                                                       | Keep (test-only), document                                                  | —         |

### 5.4 Performance

| #   | Finding                                      | Detail                                                                                                 |
| --- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| P1  | Single bundle                                | 1.20 MB / 353 KB gzip; no `lazy()`/`Suspense`; all 8 routes eager                                      |
| P2  | Home invalidates 3 namespaces on every mount | `useCheckAndArchiveExpiredPackages` invalidates clients/subscriptions/toasts even when nothing expired |
| P3  | Client list fetches every row                | `pageSize = Number.MAX_SAFE_INTEGER` then filters/sorts/slices in memory                               |
| P4  | No premature memoisation                     | Only 8 `memo`/`useMemo`/`useCallback` — keep it that way                                               |
| P5  | Proposed split                               | Lazy-load `/plan-builder`, `/check-ins`, `/notifications`, `/subscriptions`, `/settings`               |

### 5.5 Security and reliability

| #   | Finding                    | Detail                                                                                                             |
| --- | -------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| S1  | No auth in v1              | By design; README must state it plainly and must not imply access control                                          |
| S2  | No mutation `onError`      | Typed results cover expected failures; unexpected throws are silent                                                |
| S3  | Partial `isError` coverage | 16 sites across 10 files                                                                                           |
| S4  | Clean baseline             | No secrets, `.env*`, `dangerouslySetInnerHTML`, `eval`, `console.*`, or network calls. `localStorage` = theme only |
| S5  | Client route hardening     | UUID validated, coach ownership checked, identical not-found state for all failures                                |
| S6  | Unused dependencies        | `framer-motion`, `@supabase/supabase-js`, `radix-ui` meta-package                                                  |

### 5.6 Code quality

| #   | Finding                                    | Detail                                                                                                                                       |
| --- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Q1  | Four files over the 150–200 line guideline | `AddProgressPhotoDialog` 273, `AddBodyMeasurementDialog` 272, `ClientCheckInModal` 251, `ClientTable` 246                                    |
| Q2  | Duplicated constants/helpers               | `PLAN_TYPE_LABELS` ×3, `formatSigned` ×3, `startOfToday` ×2                                                                                  |
| Q3  | `any` in form generics                     | `useForm<Input, any, Values>` in 3 plan content forms                                                                                        |
| Q4  | 4 `as unknown as` casts                    | 2 in `AddBodyMeasurementDialog`, 2 Recharts `dot`/`activeDot` in `MeasurementsSection.tsx:182-183`                                           |
| Q5  | Two toast visibility mechanisms            | `toastStore.useToastStore` unused (tests only) while `ToastHost` keeps local `hiddenIds`; `MAX_VISIBLE_TOASTS` still imported from the store |
| Q6  | Dead files                                 | `src/App.css`, `src/index.css`, `src/lib/validation/.gitkeep`                                                                                |
| Q7  | No console/debug leftovers                 | Verified clean                                                                                                                               |

### 5.7 Testing

| #   | Finding                                       | Detail                                                                          |
| --- | --------------------------------------------- | ------------------------------------------------------------------------------- |
| T-1 | 255 of 258 tests pass (2026-12-02)            | Data 82, feature logic ~75, integration 56, stores 12, UI components 8          |
| T-2 | Strong integration harness                    | Real router + `createMemoryHistory` + fresh `QueryClient` + `resetDatabase()`   |
| T-3 | Untested UI areas                             | Subscriptions feature UI, Notifications page, tag editing, progress add dialogs |
| T-4 | No E2E for M7 routes                          | `/subscriptions`, `/notifications`, `/settings` uncovered                       |
| T-5 | One test locks in a bug                       | `plans.test.ts` — "marks the plan active on update"                             |
| T-6 | No coverage tool                              | No percentage can be claimed                                                    |
| T-7 | No automated a11y tests                       | Planned M9                                                                      |
| T-8 | `tests/unit/setup.test.tsx` tests the harness | Low value                                                                       |
| T-9 | Three tests hardcode `2026-12-01`             | Calendar-dependent; fail once the date is past — T1                             |

### 5.8 Edge cases (verified behaviour)

| #   | Case                              | Today                                                                   |
| --- | --------------------------------- | ----------------------------------------------------------------------- |
| E1  | Archive the last row on page 2    | Page stays 2, table renders empty, no clamp                             |
| E2  | Streak across a DST fall-back day | `<= 86_400_000` comparison breaks the streak on a 25-hour day           |
| E3  | Nutrition sums with decimals      | Schema allows decimals, comparison is strict `!==`                      |
| E4  | Delete a plan that has check-ins  | Check-ins kept with a dangling `planId`; inbox silently skips the group |
| E5  | Compliance with no check-ins      | `expected = 0`, card renders "—"                                        |
| E6  | Streak start point                | Counted back from the latest check-in (matches SPEC wording)            |
| E7  | Empty states                      | Present for clients (filtered vs none) and check-ins                    |
| E8  | Client search scope               | Also matches `intakeNotes` — wider than SPEC §3.2                       |

---

## 6. Action plan

| Order | Task   | Contents                                                                                                                                                                      | Effort | Risk   |
| ----- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------ |
| 1     | **T1** | Fix the 3 E2E failures (scoped locators, toast stack), the 3 date-hardcoded unit tests, C3 compliance invalidation, missing tests for M7 routes, Error Boundary (recommended) | S      | Low    |
| 2     | **T2** | Custom-tag migration per new SPEC §4.2, self-hosted fonts, arbitrary values, casts, file splits, dead files, unused deps                                                      | M      | Medium |
| 3     | **T4** | Remove `isActive = true` from `updatePlan`; fix the test; verify one active plan per type                                                                                     | S      | Low    |
| 4     | **C2** | Compliance = adherence + cadence (SPEC, data, UI, tests)                                                                                                                      | M      | Medium |
| 5     | **T3** | Manual check-in entry (shared plan-driven form, `reviewed: true` on manual entry)                                                                                             | L      | Medium |
| 6     | **M8** | Settings & coach profile (photo, bio, toast preferences, tier)                                                                                                                | M      | Low    |
| 7     | **M9** | Global search UI, activity-log UI, CI, lazy routes, a11y pass, refactor                                                                                                       | L      | Low    |
| 8     | **v2** | Supabase (Postgres/Auth/Storage), RLS, client app, external notifications                                                                                                     | XL     | High   |

---

## 7. Open questions (unconfirmed)

1. **Compliance definition** — owner chose "both", but the exact cadence formula is undefined (expected check-ins per weekly/monthly window, and how partial days count). Needs a written rule before implementation.
2. **`updatePlan` + compliance** — once T4 lands, should editing a non-active plan keep it non-active even if it is the only plan of that type? (SPEC says no automatic promotion.)
3. **Toast close vs dismiss** — should the X button persist dismissal, or stay session-local as it is now?
4. **Pagination clamp** — auto-return to the last valid page after archiving? Not specified.
5. **`checkInDiff/index.ts`** — keep the barrel for convenience or follow the no-barrel rule?

---

## 8. README update queue (add as each milestone lands)

| #   | Item                                       | Today                                     | Add when                                                      |
| --- | ------------------------------------------ | ----------------------------------------- | ------------------------------------------------------------- |
| 1   | Supabase backend replacing fixtures        | Not started                               | v2 — replace "mocked data" wording, ERD becomes a real schema |
| 2   | Coach auth, protected routes, RLS          | Not started                               | Release 2                                                     |
| 3   | Client Companion App                       | Not started                               | Release 2 — also drop the "coach-only" scope note             |
| 4   | Deployment / live demo / env vars          | None                                      | After V1                                                      |
| 5   | CI pipeline                                | None                                      | M9                                                            |
| 6   | Self-hosted fonts                          | Not implemented                           | T2                                                            |
| 7   | Global search on Home                      | `searchAll` exists, no UI                 | M9                                                            |
| 8   | Activity log UI (Overview tab)             | `getActivityLog` exists, no UI            | M9                                                            |
| 9   | Manual check-in entry                      | `logCheckIn` exists, no UI                | T3                                                            |
| 10  | Settings & coach profile                   | Placeholder page                          | M8                                                            |
| 11  | One active plan per client + type          | Rule violated                             | T4                                                            |
| 12  | Per-plan-template cap by tier              | Deferred                                  | When built                                                    |
| 13  | Plan version history                       | Deferred / undecided — **do not mention** | Only after a decision                                         |
| 14  | Automated a11y tests + performance numbers | None                                      | M9                                                            |
| 15  | Test coverage percentages                  | No tool                                   | When configured — never invent                                |
| 16  | Real payments                              | Out of scope                              | If scope changes                                              |
| 17  | External notifications                     | Out of scope                              | Release 2                                                     |
| 18  | RTL / Arabic                               | Out of scope                              | v2/v3                                                         |
| 19  | Runtime toast generation                   | Seed-only                                 | When implemented                                              |
| 20  | Data export                                | Out of scope                              | If scope changes                                              |

**Never claim until true:** auth · login · CI · deployment · live demo · client app · real database · external notifications · payments · coverage figures · automated a11y tests · the one-active-plan rule · both compliance metrics.

---

## 9. Documentation plan (for approval)

### README.md — 300–400 lines, public presentation

1. Title, one-paragraph overview, status line (V1, M7 complete) and scope note (coach-only, mocked data, no auth).
2. Problem statement — fragmented spreadsheets/WhatsApp/notes.
3. Feature overview — implemented only, grouped: clients, plans, check-ins, progress, subscriptions, notifications.
4. Engineering highlights — data seam, query-key factories, typed outcomes, diff engine.
5. Tech stack table + why each choice.
6. Architecture — layered diagram.
7. Modules — route→feature→data map.
8. Data model — logical ERD + caveat.
9. Key flows — check-in review sequence diagram.
10. Implementation details — copy-on-assign, computed diff, compliance, toast cap/queue, theme.
11. Error handling and edge cases — honest, including what is not covered.
12. Testing — strategy + 255/258 unit tests + the E2E status.
13. Getting started — prerequisites, install, scripts, no env vars.
14. Development workflow — Gitflow, Conventional Commits, five gates.
15. Contributing.
16. Current limitations and roadmap — planned vs deferred.
17. License.

### ENGINEERING_NOTES.md — critical assessment

1. Executive summary and verdict.
2. Architecture assessment (strengths + cycles + aliasing).
3. Strengths.
4. Code quality.
5. React and TypeScript.
6. State management.
7. Patterns and abstractions.
8. Error handling.
9. Edge cases.
10. Testing quality.
11. Performance (including the bundle and invalidation analysis).
12. Security and reliability.
13. Trade-offs (six deep dives).
14. Technical debt register.
15. Weaknesses.
16. Improvement opportunities.
17. Prioritised roadmap.
18. Interview discussion points.
19. Code references.
20. AI-assisted development note.

### Non-negotiable rules for both files

- Evidence tags on every non-obvious claim.
- Status vocabulary from §3.
- Never present planned work as implemented.
- No invented metrics, no coverage percentages, no secrets.
- Do not treat `seed.ts` bulk as debt.
- README diagrams: four, current state only, no planned nodes.
- ENGINEERING_NOTES carries the read/mutation lifecycle diagram and the v2 boundary discussion.

---

## 10. Phase log

| Phase                                      | Status                         |
| ------------------------------------------ | ------------------------------ |
| 1 — Repository discovery                   | Done                           |
| 2 — Architecture reconstruction + diagrams | Done (4 diagrams selected)     |
| 3 — Engineering quality assessment         | Done                           |
| 4 — Error handling, edge cases, testing    | Done (E2E re-run: 1/3 failing) |
| 5 — Decisions, trade-offs, roadmap         | Done                           |
| 6 — Documentation plan + approval          | Done (approved 2026-12-02)     |
| 7 — Generate the two files                 | Done (2026-12-02)              |
| 8 — Final audit                            | Done — see §11                 |

---

## 11. Delivery record and final audit

**Delivered 2026-12-02**

| File                   | State                                                                                           |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| `README.md`            | Replaced the Vite template. 375 lines, four Mermaid diagrams, current state only.               |
| `ENGINEERING_NOTES.md` | New. 21 sections, evidence tags, debt register (25 items), lifecycle diagram, AI-assisted note. |
| `AGENTS.md`            | Owner-approved: new gate §2.10 and new §6.1 impact matrix + Document status block.              |
| `PROJECT_CONTEXT.md`   | Owner-approved: docs-sync decision recorded in §0 and §5; root-document list updated.           |

**Final gate run (2026-12-02)**

| Gate               | Result                                          |
| ------------------ | ----------------------------------------------- |
| Lint               | 0 errors / 0 warnings                           |
| Format             | clean                                           |
| Types              | 0 errors                                        |
| Unit + integration | 255 of 258 (3 failures: hardcoded `2026-12-01`) |
| Build              | ok — 1,199.89 kB / 352.59 kB gzip               |
| E2E                | 1 of 4 passing                                  |

**Verification of the documents**

- Every metric quoted was measured in this task, not carried over.
- Planned items (auth, Supabase, CI, deployment, client app, both compliance metrics, one-active-plan rule) appear only in limitations/roadmap, never as implemented.
- `seed.ts` bulk is not listed as debt.
- Both files open with the Document status block defined in `AGENTS.md` §6.1.
- `REPO_STATE.md` was **not** overwritten: the task constraint allowed writes only to the two documents and this working file. Update it in the next task if the handover template is still required.

**Follow-up for the owner:** commit the two documents together with the `AGENTS.md` / `PROJECT_CONTEXT.md` rule change, then delete this working file.

---

## 12. Refresh 2026-12-04 (before the documentation commit)

Re-verified on 2026-12-04, just before the documentation commit. Nothing in sections 1–11 was rewritten; this section records the current numbers and closes the actions below.

| Item                   | Value                                                                                            |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| Branch                 | `feature/milestone-7-subscriptions-notifications`                                                |
| HEAD                   | `cd6c1eb docs: record T4 rule and established patterns`                                          |
| Baseline tag           | `claude-sync-2026-11-30-3` → `cd6c1eb`. No new tag created for this task.                        |
| `README.md`            | 433 lines (section 2 records the 375-line delivery figure of 2026-12-02)                         |
| `ENGINEERING_NOTES.md` | 569 lines, 21 numbered sections, debt register 25 items                                          |
| Document status blocks | refreshed in both documents: lint 0 · format clean · types 0 · unit 280/283 · build ok · E2E 1/4 |
| Tracked documentation  | `REPO_STATE.md`, `REPO_STATE_FOLLOWUP.md` and `readme-setup.md` are committed, not gitignored    |

### Gates re-run 2026-12-04

| Gate               | Command                        | Result                                                        |
| ------------------ | ------------------------------ | ------------------------------------------------------------- |
| Lint               | `pnpm lint`                    | 0 errors / 0 warnings                                         |
| Format             | `pnpm exec prettier --check .` | clean                                                         |
| Types              | `pnpm typecheck`               | 0 errors                                                      |
| Unit + integration | `pnpm test`                    | 34 files, **280 passed / 3 failed** (283)                     |
| Build              | `pnpm build`                   | ok — 1,199.89 kB / 352.59 kB gzip                             |
| E2E                | `pnpm test:e2e`                | **1 passed / 3 failed** (4), same three pre-existing failures |

The unit failures remain date rot: `planSchema.test.ts` and `planBuilder.test.tsx` hardcode `2026-12-01`. The failing set varies between runs (3 versus 4), so the suite is calendar-sensitive, not deterministic. This is debt #8 in `ENGINEERING_NOTES.md` and is scheduled for T1.

### Closed by this refresh

- The 2026-12-02 formatting question: `readme-setup.md` is Prettier-clean and is committed with the docs.
- `REPO_STATE.md` **was** overwritten (section 11 of this file recorded the opposite for the 2026-12-02 task).
- Commit scope: the eight documentation files are committed together in one docs commit, with no `claude-sync-*` tag (`SPEC.md`, `AGENTS.md`, `PROJECT_CONTEXT.md`, `README.md`, `ENGINEERING_NOTES.md`, `REPO_STATE.md`, `REPO_STATE_FOLLOWUP.md`, `readme-setup.md`).

### Follow-up review fixes 2026-12-04

Applied to the uncommitted Milestone 7 tree after the documentation commit; no new commit yet.

| Change                                                                             | Where                                                                                                                 |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `FilterChip` replaced by one options-driven `FilterChipGroup`                      | `src/components/shared/FilterChipGroup.tsx`, `routes/clients/index.tsx`, `routes/notifications/index.tsx`             |
| `handleSubmit(...)()` IIFE replaced with `trigger('title')` + `getValues('title')` | `NewPlanDialog.tsx`, `EditPlanDialog.tsx`                                                                             |
| `useMemo` removed from the client filter                                           | `AssignOfferDialog.tsx`                                                                                               |
| Native checkbox replaced with the new Radix `Switch` primitive                     | `src/components/ui/switch.tsx`, `AssignOfferDialog.tsx`, `AddProgressPhotoDialog.tsx`, `AddBodyMeasurementDialog.tsx` |
| Duplicate `offerSchema` extracted to the validation layer                          | `src/lib/validation/subscription.ts`, `CreateOfferDialog.tsx`, `EditOfferDialog.tsx`, `OfferFormFields.tsx`           |

### Still open

The owner decisions in section 7 are unchanged. The README update queue in section 8 is unchanged: every item waits for the milestone that implements it.
