# REPO_STATE.md — handover (cumulative)

> Generated 2026-12-17 by OpenCode after the **catch-up handover audit** (`OPENCODE_PROMPT_6`). Each finished task since the newest `claude-sync-*` tag has its own Task-log block below; earlier blocks are never overwritten.
> Baseline tag: `claude-sync-2026-12-08-2` (annotated) → commit `bd83ea1` (2026-12-08). The SYNC MARKER named commit `8a6ccbb`; the handover file content at that commit was the 2026-12-11 A11y handover.
> HEAD: `f8b6492` — `Merge branch 'feature/milestone-8-settings-profile' into develop`; branch `develop` = `origin/develop`.
> No `claude-sync-*` tag was created in this task (Claude creates it after reading this report). No source code was changed.

**Codes used in this report — plain words.**

| Code                | Meaning in plain words                                                                                                  |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `T1d`               | Finish Milestone 7 leftovers: toast close behaviour, unused store removal, missing dialog tests, E2E in pre-push.       |
| `T2b`               | Finish the rule-cleanup leftovers: last `any`, Recharts casts, shared helpers, delete the harness test.                 |
| `A11y fixes`        | Fix the measured accessibility failures (contrast, heading order, notification label) with Lighthouse before/after.     |
| `T1c`               | Technical errors: top-level Error Boundary, 404 page, route error screen, global error toast.                           |
| `T1b`               | Runtime toasts: create `package_expired` and `plan_overdue` notifications when the app opens.                           |
| `T4`                | One active plan per client and plan type; editing never changes which plan is active.                                   |
| `C2`                | Compliance shows two numbers per plan type: adherence (items on plan) and cadence (check-ins in due periods).           |
| `T3`                | Manual check-in entry — deferred by the owner on 2026-12-15.                                                            |
| `T5`                | Edge cases: daylight-saving streak, whole-number nutrition targets, deleted-plan check-ins, pagination clamp.           |
| `Cleanup`           | Delete `readme-setup.md` after every finding was covered; one-off direct commit to `develop`.                           |
| `M8`                | Milestone 8: Settings and coach profile (profile edit, photo, toast popup switch, display-only tier).                   |
| `M9` / `9.1`–`9.10` | Milestone 9: activity log, search, architecture, performance, UI polish, accessibility, tests, CI, Arabic/RTL, release. |
| `RTL`               | Right-to-left layout support (Arabic).                                                                                  |
| `Q1`–`Q19`          | Persistent owner questions in `PROJECT_CONTEXT.md` §7 / earlier handovers.                                              |
| `"reconstructed"`   | Rebuilt from git commits and committed docs, not from a first-hand handover written at that time.                       |

---

## 1. Header

| Item          | Value                                                                          |
| ------------- | ------------------------------------------------------------------------------ |
| Generated     | 2026-12-17                                                                     |
| HEAD          | `f8b6492` — `Merge branch 'feature/milestone-8-settings-profile' into develop` |
| Branch        | `develop` (`origin/develop` at the same commit)                                |
| Baseline tag  | `claude-sync-2026-12-08-2` → commit `bd83ea1` (2026-12-08)                     |
| Previous tag  | `claude-sync-2026-12-08` → commit `50f67bc`                                    |
| Prompt marker | `REPO_STATE.md` read at commit `8a6ccbb` (content dated 2026-12-11)            |
| Working tree  | 4 modified docs files, uncommitted; no source or test file changed             |

---

## 2. Working tree

```
 M AGENTS.md
 M PROJECT_CONTEXT.md
 M REPO_STATE.md
 M SPEC.md
```

| Group       | Files                                                         | One-line reason                                                                                                                  |
| ----------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Docs (task) | `AGENTS.md`, `PROJECT_CONTEXT.md`, `SPEC.md`, `REPO_STATE.md` | Cumulative handover process, docs-per-task rule, logical Tailwind rule, roadmap/backlog decisions and this report — uncommitted. |

No source, test, dependency or configuration file is modified. Nothing is staged. Commit approval is pending.

---

## 3. Task log (since `claude-sync-2026-12-08-2`)

**Note on scope.** The baseline tag points to `bd83ea1` (2026-12-08). Two docs-only commits landed right after it (`2809aff docs: record the second 2026-12-08 decisions`, merged as `05028df`); they have no task block because no code or feature changed. Every task from `T1d` through `M8` is below in order. Blocks for `T1d`, `T2b`, `A11y fixes`, `Cleanup` and `M8` use committed handovers and commit history; blocks for `T1c`, `T1b`, `T4`, `C2`, `T5` are **reconstructed** (their per-task gate counts were not stored in a first-hand handover). Every block is marked either way.

### T1d — Finish Milestone 7 leftovers — reconstructed from commits and the A11y handover

- **Commits:** `8064fb0` fix(notifications): keep popup close visual and drop dead toast store; `d2369cb` fix(notifications): refresh open notifications page on popup dismiss; `bead35e` perf(home): skip invalidation when sweep archives nothing; `2706a6b` test(clients,progress,plans): cover tag, progress and plan content dialogs; `79fd34e` chore(husky): run E2E and block arbitrary Tailwind values before push. Merged as `1c7cd5b` (`feature/t1d-t1-leftovers`, pushed before merge).
- **Files changed (15):** `.husky/pre-push`, `package.json`, `scripts/check-arbitrary-tailwind.mjs` (new), `src/features/notifications/components/ToastHost.tsx`, `src/features/notifications/hooks/useNotifications.ts`, `src/features/clients/hooks/useCheckAndArchiveExpiredPackages.ts`, `src/stores/toastStore.ts` (deleted), `tests/e2e/notifications.spec.ts`, `tests/integration/expirySweep.test.tsx`, `tests/integration/notificationsPage.test.tsx`, `tests/unit/features/clients/EditClientTagsDialog.test.tsx`, `tests/unit/features/plans/PlanContentForms.test.tsx`, `tests/unit/features/progress/AddBodyMeasurementDialog.test.tsx`, `tests/unit/features/progress/AddProgressPhotoDialog.test.tsx`, `tests/unit/stores/toastStore.test.ts` (deleted). `+613 / -98` across the merge.
- **Doc changes:** refreshed in place and committed in the A11y docs commit `a59037d`. `README.md` Testing/Roadmap: T1d marked done, counts updated; `ENGINEERING_NOTES.md` §11/§21: test counts and testing description; `SPEC.md` unchanged by T1d. _Exact T1d-only wording is missing; reconstructed from the batch handover._
- **Decisions:** Toast X is visual only (session `hiddenIds`, never persists `dismissed`); "Don't show again" is the only dismissing control on a popup; the Notifications card has its own dismiss control; dismissing a popup updates an open Notifications page immediately via `structuralSharing: false` (workaround to be replaced in 9.3); `MAX_VISIBLE_TOASTS` lives in `ToastHost.tsx`; asymmetry is intended (card dismiss also removes popup, close changes nothing); pre-push runs E2E and the arbitrary-Tailwind check; `lint:tailwind` stays supplementary, not a sixth gate.
- **Tests added:** 22 test-case lines added and 4 removed; new component/integration tests for tag dialog, plan content forms, add progress photo, add measurement, expiry sweep and notifications dismiss; notifications E2E extended.
- **Deviations:** First T1d build persisted `dismissed` on the toast X; owner rejected it and it was reverted. `AGENTS.md` push-before-merge gate was an outside edit, not part of T1d.
- **Five gates:** per-task counts not recorded (reconstructed). Batch result at `a59037d`: lint 0, Prettier clean, types 0, Vitest **316/316** in 39 files, Playwright **10/10**.
- **Open questions:** `Q9` (is a purely visual close acceptable from an accessibility/product view?) and `Q10` (does `structuralSharing: false` risk hiding a change until 9.3?) remain recorded for Claude.

### T2b — Finish the T2 leftovers — reconstructed from commits and the A11y handover

- **Commits:** `8036851` refactor(plans): use `unknown` for cardio form generic; `5e888a8` refactor(lib): share plan labels, `formatSigned`, `startOfToday`; `13e58c4` refactor(progress): type Recharts render props without casts; `ae083ac` test(lib): cover shared formatting/date helpers; `a2f8b8d` chore(tests): delete harness setup test. Merged as `f42aff9` (`feature/t2b-finish-t2-leftovers`, pushed before merge).
- **Files changed (11):** `ClientOverviewSection.tsx`, `PlanTemplateCard.tsx`, `CardioContentForm.tsx`, `PlanCard.tsx`, `BodyWeightSection.tsx`, `MeasurementsSection.tsx`, `src/lib/planPresets.ts`, `src/lib/utils.ts`, `src/lib/validation/plan.ts`, `tests/unit/lib/utils.test.ts` (new), `tests/unit/setup.test.tsx` (deleted). `+101 / -98`.
- **Doc changes:** same batch commit `a59037d`; `README.md` Roadmap marks T2b done; `ENGINEERING_NOTES.md` counts/testing reflect the cleanup; exact T2b-only old→new wording missing (reconstructed).
- **Decisions:** Replace the last `any` with `unknown`; replace 3 Recharts `as` casts with type guards; one home each for `PLAN_TYPE_LABELS`, `formatSigned`, `startOfToday`; delete `tests/unit/setup.test.tsx`.
- **Tests added:** 5 test-case lines added, 1 removed; `tests/unit/lib/utils.test.ts` added (+36 lines); setup test removed (-10 lines). Recorded result at `a2f8b8d`: **315/315**, **10/10**.
- **Deviations:** none recorded.
- **Five gates:** `a2f8b8d`: lint 0, Prettier clean, types 0, Vitest **315/315**, Playwright **10/10** (from the A11y handover); build not recorded.
- **Open questions:** none.

### A11y fixes — Fix measured accessibility failures (+ follow-up focus-ring commit) — from the committed A11y handover and commits

- **Commits:** `3922e38` fix(a11y): raise contrast of success, accent and destructive tokens; `fb1bebc` fix(a11y): add section heading to three card pages; `8bfdc86` fix(a11y): notification card label matches visible text; `a59037d` docs: sync spec, context and handover for a11y fixes. Merged as `ca56bb5` (`feature/a11y-fixes`).
- **Follow-up on `develop`:** `651bca4` fix(a11y): show visible focus ring on buttons and stop focusing tab panels — `src/components/ui/tabs.tsx`, `src/styles/globals.css`, `tests/e2e/planBuilder.spec.ts` (+55), `tests/integration/clientPage.test.tsx` (+5); landed directly on `develop` on 2026-12-14 after T1c merge, not in the branch.
- **Files changed in merge (40):** `src/styles/globals.css`; 28 other `src/` files swapped `text-accent`→`text-accent-text` and `text-destructive`→`text-destructive-text` (Sidebar, FormField, TimeUnitInput, CheckInChangesList, ClientRow, NewClientForm, NotificationItem, plan-builder/plans/progress/subscriptions components); 3 route files added an `h2` (Plan Builder, Check-ins, Subscriptions); `NotificationItem.tsx` accessible name fix; 4 integration tests and `notifications.spec.ts`; 6 docs files. `+457 / -390`.
- **Doc changes (committed `a59037d`):** `SPEC.md` §6: palette lists `--accent-text`, `--destructive-text`, `--destructive-foreground` and their roles; `PROJECT_CONTEXT.md` §7: 2026-12-11 decisions (text-only tokens, dark destructive value, measurement method), §9 contrast rows marked fixed; `README.md` status/testing/accessibility/roadmap: all 16 route/theme runs score 1.00; `ENGINEERING_NOTES.md` §9 new before/after table and desktop viewport method, §11/§21 counts; `AGENTS.md` §5 push-before-merge gate was pre-existing, not this task.
- **Decisions:** Two text-only tokens (light `--accent-text` / dark `240 70% 70%`; `--destructive-text` light `4 60% 45%` / dark `4 60% 64%` lightened instead of changing background tokens); light `--success` `145 35% 40%`→`145 45% 32%`; dark `--destructive` `4 60% 55%`→`4 60% 50%` reaches 4.90:1; new `--destructive-foreground` `0 0% 100%` (was referenced but undefined); Lighthouse 13.8.0 through Playwright Chromium at 1350×940 desktop (old 2026-12-08 run used a narrow viewport and missed the sidebar); all 16 runs score 1.00; failures fixed: light badge 3.7:1, dark links 3.31–3.64:1, dark destructive buttons 3.72:1, three heading skips, 11 label-in-name mismatches.
- **Tests added:** heading assertions in three page integration suites; new Notifications label test; E2E locators updated; 1 test-case line added in merge. Follow-up `651bca4` added a visible-focus-ring E2E test and a tab-panel focus integration assertion (2 test cases). Batch result: **316/316** in 39 files, **10/10** E2E.
- **Deviations:** follow-up `651bca4` landed directly on `develop` outside the feature branch; owner flow note in context. `PhotoDropzone` role=button left for 9.6.
- **Five gates (at `a59037d`):** lint 0, format clean, types 0, Vitest **316/316** in 39 files, Playwright **10/10**, build ok 1,201.50 kB JS (353.26 kB gzip) + 60.59 kB CSS (10.27 kB gzip). Follow-up gate counts not recorded separately.
- **Open questions:** none new; `Q11` still open (place per-screen query error states in 9.5 or pull forward).

### T1c — Technical errors — reconstructed from commits and decisions

- **Commits:** `de175dc` feat(errors): add error screens and one deduplicated error toast; `b0e8321` test(errors): cover error screens and global error toast. Merged as `0e69be3` (`feature/t1c-technical-errors`).
- **Files changed (17):** `src/App.tsx`, `PageContainer.tsx`, new `src/components/shared/ErrorBoundary.tsx`, `NotFound.tsx`, `RouteError.tsx`, `src/components/ui/ActionToastHost.tsx`, `src/lib/pages.ts`, `src/lib/queryClient.ts`, `src/routes/__root.tsx`, `src/stores/actionToastStore.ts`; tests: `tests/e2e/appShell.spec.ts`, `tests/integration/app.test.tsx`, new `routeError.test.tsx`, `tests/unit/components/ActionToastHost.test.tsx`, `ErrorBoundary.test.tsx`, `tests/unit/lib/queryClient.test.ts`, `actionToastStore.test.ts`. `+544 / -37`.
- **Doc changes:** landed with the accumulated docs batch in the cleanup commit `96a76de` (no separate T1c docs commit): `README.md` Error handling/Limitations: global error toast and error screens described, limitations updated; `ENGINEERING_NOTES.md` §9/§13: error handling/security entries updated. Reconstructed; exact old/new lines not in a first-hand T1c handover.
- **Decisions:** Global failures use a distinct error toast (`variant: 'success' | 'error'`, default success); error toasts use destructive styling, `role="alert"`, 6 s, deduplicated by message. Failed query toasts only when it has no cached data; failed mutation always toasts. Two layers: router `defaultErrorComponent` (`RouteError`) keeps sidebar usable; custom `ErrorBoundary` wraps shell and resets on pathname change; unknown URLs render `NotFound`. `PageContainer` gained optional `focusOnMount` so error/not-found headings receive focus; screen is not `role="alert"`. Business outcomes stay typed results.
- **Tests added:** 17 test-case lines added, 1 removed; new unit tests for ErrorBoundary, ActionToastHost, queryClient; integration route-error test; app test and E2E 404 flow updated.
- **Deviations:** `PageContainer.focusOnMount` added; known gap: partial per-screen query error states (`Q11`, 9.5). No new schema/dependency.
- **Five gates:** not recorded per task — **reconstructed**. (The later cleanup handover records 364/364, 45 files, 13/13 after all intervening tasks.)
- **Open questions:** `Q11` per-screen query errors still open.

### T1b — Runtime toasts — reconstructed from commits and decisions

- **Commits:** `7bb2485` feat(notifications): create package and plan toasts at runtime; `e557986` test(notifications): cover runtime toast sync. Merged as `4a1caf3` (`feature/t1b-runtime-toasts`).
- **Files changed (8):** `src/data/toasts.ts`, `src/features/notifications/hooks/useSyncCoachNotifications.ts` (renamed from sweep hook), `src/routes/__root.tsx`, `src/routes/index.tsx` (Home sweep removed), `tests/e2e/notifications.spec.ts`, `tests/integration/expirySweep.test.tsx` (replaced by `notificationSync.test.tsx`), `tests/integration/notificationSync.test.tsx` (new), `tests/unit/data/toasts.test.ts`. `+298 / -78`.
- **Doc changes:** `SPEC.md` §3.11/§4.2 already gained `syncCoachNotifications`/`toastIssueKey` in the 2026-12-08 docs batch (`2809aff`); implementation status, README/ENGINEERING updates landed in `96a76de` and `794ab6a`. Reconstructed.
- **Decisions:** One `syncCoachNotifications(coachId)` runs in the shell once per app open; it calls the unchanged `checkAndArchiveExpiredPackages`, creates one `package_expired` per newly archived client and one `plan_overdue` per **active assigned** plan (`isActive: true`, `clientId !== null`) past checkpoint; plans of archived clients still count; replaced/inactive plans never toast. Duplicates skipped by `toastIssueKey` (type + client + plan type + trigger date), no schema change. `useSyncCoachNotifications` invalidates `toastKeys`, `clientKeys`, `subscriptionKeys`; no empty-result early return because a plan toast can exist when nothing was archived. Home sweep hook removed. Accepted side effect: Karim Nour (`client-4`) seeded expired package archived on first load, active client count 6→5. Temporary risk of multiple live plans closed by T4.
- **Tests added:** 9 test-case lines added, 2 removed; `notificationSync.test.tsx` (+79), `toasts.test.ts` (+122), E2E notifications +10.
- **Deviations:** T1d Home sweep optimization superseded; no schema change. Temporary multi-live-plan risk documented and closed by T4.
- **Five gates:** not recorded per task — **reconstructed**.
- **Open questions:** none; `Q1`, `Q2`, `Q12` answered (active-plans-only).

### T4 — One active plan per client and type — reconstructed from commits and decisions

- **Commits:** `225494a` fix(plans): stop `updatePlan` from marking edited plan active; `769570a` test(plans): assert editing never changes plan activation. Merged as `c88b964` (`feature/t4-one-active-plan-per-type`).
- **Files changed (3):** `src/data/plans.ts` (-1 line), `tests/unit/data/plans.test.ts` (+27/-1), `tests/unit/data/toasts.test.ts` (+25). `+51 / -2`.
- **Doc changes:** `SPEC.md` §3.5/§4.2 already described Option 2 (no change); roadmap item 8 and `PROJECT_CONTEXT.md` §7 decisions added and landed in `96a76de`; `README.md` assigned-plans line updated. Reconstructed.
- **Decisions:** Option 2 enforced with no contract change: `updatePlan` simply stopped setting `isActive = true`; signature/result unchanged; `assignPlanToClient` already deactivated same-type siblings; `deletePlan` already promotes nothing; no UI/hook changes needed. Tests that locked in the bug were replaced by three tests (active stays active, inactive stays inactive, template stays inactive) plus a toast regression test (editing an overdue inactive plan creates no `plan_overdue` toast); tests verified red before fix. No new E2E (no route/flow change; existing 13 stayed green). Owner asked for no merge/push until later; merged later.
- **Tests added:** 4 test-case lines added, 1 removed (3 plan activation tests + 1 toast regression); existing tests kept green.
- **Deviations:** none; merge delayed by owner instruction.
- **Five gates:** not recorded per task — **reconstructed**.
- **Open questions:** none.

### C2 — Compliance, two numbers — reconstructed from commits, decisions and 2026-12-17 review

- **Commits:** `25bb2c2` feat(progress): show adherence and cadence per plan type; `829b3a6` test(progress): cover compliance periods and two-number card. Merged as `1ada648` (`feature/c2-compliance-two-numbers`).
- **Files changed (6):** new `src/data/compliancePeriods.ts` (+64); `src/data/progress.ts` (+104/-?); `src/features/progress/components/ComplianceCard.tsx` (+34); new `tests/unit/data/compliancePeriods.test.ts` (+50); `tests/unit/data/progress.test.ts` (+123); `tests/unit/features/progress/ComplianceCard.test.tsx` (+33). `+359 / -49`.
- **Doc changes:** `SPEC.md` §3.8 updated to two numbers/cadence and deferred rules; §4.2 contract updated; Deferred list and roadmap item 9 updated; `PROJECT_CONTEXT.md` §3.4/§3.12/§7/§9 updated; `README.md` capabilities/limitations and `ENGINEERING_NOTES.md` §10/§14/§15 updated; docs landed in `96a76de` (reconstructed).
- **Decisions:** Build C2 per SPEC with two metrics: adherence = `as_planned` items ÷ logged items; cadence = distinct due periods with at least one check-in ÷ due periods. Due periods use plan `checkInFrequency` and `createdAt` as start date; local calendar keys (day / Monday-start week / month), clipped to window and plan start; current in-progress period counts as due. Windows are local calendar days including today (7/30/90), not rolling timestamps. Two rules deferred 2026-12-15: positive changes count as adherence; rest/free days excluded from cadence. Strict TDD (helper/data/card tests written first and seen failing); no schema change; no new dependency. 2026-12-17 review: `90day` window never tested at data layer; weekly/monthly leading period is widened outward, not clipped (deviation from the wording "clipped"); no integration/E2E compliance coverage; current-period-due behaviour listed as known issue under review after M9.
- **Tests added:** 15 test-case lines added, 3 removed across 6 files; exact test names and counts in §4 review package below.
- **Deviations:** see review package §4 (leading-edge widening; untested `90day`; current period counts as due).
- **Five gates:** not recorded per task — **reconstructed**.
- **Open questions:** known issue under review after Milestone 9 (no code change approved).

### T5 — Edge cases — reconstructed from commits, decisions and 2026-12-17 review

- **Commits:** `37fa515` fix(clients): clamp list to last page after archiving; `16ee9f2` fix(check-ins): count streak days by local calendar date; `b920801` fix(plans): require whole-number nutrition targets and macros; `477430d` fix(check-ins): keep check-ins of a deleted plan visible. Merged as `8a6ccbb` (`feature/t5-edge-cases`).
- **Files changed (15):** `src/data/checkIns.ts`, `src/features/check-ins/checkInGroups.ts`, `checkInStats.ts`, `CheckInCard.tsx`, `CheckInInbox.tsx`, `CheckInTypeGroupSection.tsx`, `CheckInsSection.tsx`, `ClientCheckInModal.tsx`, `src/lib/validation/plan.ts`, `src/routes/clients/index.tsx`; tests: `tests/integration/checkIns.test.tsx`, `clientsList.test.tsx`, new `tests/unit/features/check-ins/checkInGroups.test.ts` (+81), `checkInStats.test.ts` (+16), new `tests/unit/features/plans/planSchema.test.ts` (+45). `+355 / -73`.
- **Doc changes:** `SPEC.md` §3.2 (pagination clamp, check-in streak local days), §3.3 (streak wording), §3.6 (deleted-plan check-ins, whole-number nutrition rule in §3.4/§4.1 context), §7 roadmap item 11; `PROJECT_CONTEXT.md` §7 decisions, §9 findings E1–E4 fixed; `README.md` testing/roadmap; `ENGINEERING_NOTES.md` §10 edge cases/§15 debt; landed in `96a76de` (reconstructed).
- **Decisions:** Four small fixes, one commit each, no schema change: (1) clients list clamps to last existing page after archiving; (2) check-in streak compares local calendar day numbers (23/25-hour DST days neither break nor extend; strict TDD, test failed first); (3) nutrition calories and macros are whole numbers (owner choice over floating tolerance; `targetWater` stays decimal); (4) deleting a plan no longer hides check-ins: `getAllCheckIns` scoped by coach's clients, orphan check-ins shown in plan-type group with type from log, marked `(deleted)`, no deltas, changed count from entries marked `changed`. Template-edit notice already existed; not T5.
- **Tests added:** 11 test-case lines added, 0 removed; full names in §4 review package below.
- **Deviations observed in 2026-12-17 review:** SPEC §3.6 says deleted-plan check-ins are grouped by plan type, but the Client Page **Check-ins tab** groups all orphans under one `"Deleted plan"` heading (`CheckInsSection.tsx:85-101`); the inbox/modal do group by type. No code change made.
- **Five gates:** not recorded per task — **reconstructed** (cleanup handover after this batch: 364/364 in 45 files, 13/13 E2E).
- **Open questions:** none recorded; deviation noted above.

### Cleanup commit — Delete `readme-setup.md` and sync all six living docs — reconstructed from committed cleanup handover

- **Commit:** `96a76de` chore: delete readme-setup.md (2026-12-16, direct on `develop` by owner one-off exception; no feature branch, no merge).
- **Files changed (7):** deleted `readme-setup.md` (-425); updated `AGENTS.md`, `ENGINEERING_NOTES.md`, `PROJECT_CONTEXT.md`, `README.md`, `REPO_STATE.md`, `SPEC.md`. `+424 / -992`.
- **Doc changes:** `SPEC.md` §3.6/§3.8/§3.11/§4.2/§7: T3 deferred, C2/T4/T5 rules authoritative, cleanup done; `AGENTS.md` §5/§6.1: `readme-setup.md` references removed; `PROJECT_CONTEXT.md` §4/§5/§7/§9: cleanup done, direct-to-develop exception recorded, checklist stays permanent; `README.md` status/testing/limitations/roadmap: 364 unit/integration, 13 E2E, cleanup done; `ENGINEERING_NOTES.md` status/§10–§12/§15/§17–§18; `REPO_STATE.md` rewritten for cleanup.
- **Decisions:** Run cleanup now; every finding fixed or has roadmap pointer; checklist lives in `PROJECT_CONTEXT.md` §9; delete `readme-setup.md`; `REPO_STATE_FOLLOWUP.md` never existed; one-off direct-to-`develop` exception (owner-instructed), normal gates remain for later tasks.
- **Tests added:** none (docs only).
- **Deviations:** direct commit/push to `develop` — recorded one-off exception.
- **Five gates:** lint 0, format clean, types 0, Vitest **364/364** in 45 files, Playwright **13/13**; build ok 1,208.31 kB JS (355.08 kB gzip), 60.43 kB CSS (10.26 kB gzip).
- **Open questions:** `Q11` remains open.

### M8 — Milestone 8: Settings & Coach Profile — from committed M8 handover and commits

- **Commits:** `13198b3` feat(settings): add coach profile, photo viewer and popup preference; `6886b9d` test(settings): cover profile photo viewer and popup switch; `794ab6a` docs: sync milestone 8 spec, notes and handover. Merged as `f8b6492` (`feature/milestone-8-settings-profile`, branch pushed before merge).
- **Files changed (26):** docs 5; data/types: `src/data/coach.ts` (+49), `src/data/fixtures/coach.ts`, `src/data/types.ts` (`toastPopupsEnabled`); `ToastHost.tsx`, `PhotoDropzone.tsx`; new settings components `CoachPhotoField.tsx` (+148), `CoachProfileFields.tsx`, `CoachProfileSection.tsx`, `SubscriptionTierSection.tsx`, `ToastPreferencesSection.tsx`; hooks `useCoach.ts` (copy change), new `useSetToastPopupsEnabled.ts`, `useUpdateCoachProfile.ts`; `src/lib/imageFile.ts`, `queryKeys.ts` (`settingsKeys`), `validation/coach.ts`; `src/routes/settings/index.tsx`; tests `tests/unit/data/coach.test.ts` (+95), `tests/integration/settingsPage.test.tsx` (+184), new `tests/e2e/settings.spec.ts` (+88), `tsconfig.test.json`. `+1267 / -299`.
- **Doc changes (committed `794ab6a`):** `SPEC.md` §3.11/§3.13/§4.1/§4.2/§7: Settings page rules (profile, bio 500 live counter, Add/Change photo hidden input, modal viewer, delete, popup switch, display-only tier), `Coach.toastPopupsEnabled`, `updateCoachProfile`/`setToastPopupsEnabled`, `profile` parameter, shallow-copy `getCurrentCoach` with deep-copy caveat; `PROJECT_CONTEXT.md` §0/§3.1/§3.6/§3.10/§4/§7/§9: M8 done/refined, `settingsKeys` replaces `coachKeys`, `findCoach`, copy/structural-sharing side effects, deferred tier change, PhotoDropzone assessment; `README.md` status/features/architecture/modules/data model/notes/testing/accessibility/limitations/roadmap; `ENGINEERING_NOTES.md` status/§1/§3.1/§3.5/§4/§6/§7/§10/§11/§12/§15–§18/§20/§21: counts, settings state, debt row 27; `AGENTS.md` unchanged by M8 (cleanup refs from earlier).
- **Decisions:** One coach-wide "Show toast popups" switch hides popups only (toasts still generated and Notifications page unaffected); per-toast "Don't show again" unchanged; audio cues deferred. Subscription tier display badge only; changing tier deferred until business model final. Profile fields: name, email, bio (max 500 live counter), photo (hidden input behind Add photo / Change photo button; Delete photo; clicking photo opens modal viewer); v1 photo stored as data URL with 8 MB/image-type checks shared through `src/lib/imageFile.ts`; cleared bio/photo removes field; shallow copy `getCurrentCoach` + `useCoach` default `structuralSharing: true` fixes immediate popup switch (changed coach data re-renders all 17 `useCoach` call sites; deep-copy `structuredClone` needed if nested fields added); `settingsKeys` query key factory; `updateCoachProfile` param named `profile`; internal `findCoach`; PhotoDropzone remains `role="button"` `div`, assessed as acceptable temporary, native control planned for 9.6; `tsconfig.test.json` adds Node types for E2E `Buffer`.
- **Tests added:** 20 test-case lines added, 1 removed; `coach.test.ts` covers data + copy regression; `settingsPage.test.tsx` (+184) covers profile UI, immediate popup hide, photo viewer; `settings.spec.ts` (+88) covers 3 browser flows (profile edit + tier badge, add photo + viewer, popup switch off/on). Counts: unit +16 from 364 → **380/380** in 46 files; E2E +3 from 13 → **16/16**.
- **Deviations:** none; PhotoDropzone native replacement deferred to 9.6 as planned.
- **Five gates (2026-12-17):** lint 0, format clean, types 0, Vitest **380/380** in 46 files, Playwright **16/16**; build ok 1,216.73 kB JS (356.82 kB gzip), 60.49 kB CSS (10.28 kB gzip).
- **Open questions:** `Q11` remains open; tier change and audio cues deferred (not debt).

---

## 4. Step 3 — Review packages for two tasks the owner did not review

### C2 — Two compliance numbers

**Spec text implemented (quoted from `SPEC.md` §3.8):**

> **Adherence:** `as_planned` items ÷ logged items in the window (the current v1 number). Changes are counted as `changed` for now; see the deferred positive-change rule below.
> **Cadence:** distinct due periods with at least one check-in ÷ periods due in the window. Due periods come from the plan's check-in frequency and its assignment/start date (`Plan.createdAt`): days for `daily`, ISO weeks for `weekly`, calendar months for `monthly`. Period keys use local calendar time and are clipped to the selected window and the plan start date; the current in-progress period counts as due once it has started.
> Supports week / month / 90-day windows (local calendar days, including today: 7 / 30 / 90). A window with no logged items (adherence) or no due periods (cadence) renders `—`, never a misleading 0% or 100%.

**Functions and files:**

| Function / symbol                                                     | File                                                         | Role                                                           |
| --------------------------------------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------- |
| `periodKeyForDate(date, frequency)`                                   | `src/data/compliancePeriods.ts:26-34`                        | Day / Monday-week / month key                                  |
| `getDuePeriodKeys(start, end, frequency)`                             | `src/data/compliancePeriods.ts:36-64`                        | Lists due keys between start and end                           |
| `localDayKey`, `startOfLocalDay`, `startOfLocalWeek`, `localMonthKey` | `src/data/compliancePeriods.ts:3-24`                         | Local calendar helpers (Monday-start week)                     |
| `getComplianceRate(clientId, planType, period)`                       | `src/data/progress.ts:182-202`                               | Entry point (SPEC §4.2)                                        |
| `getWindowStart`, `getCheckInsInWindow`                               | `src/data/progress.ts:130-146`                               | 7/30/90 local-day window ending now                            |
| `getAdherenceMetric`, `getCadenceMetric`, `createMetric`              | `src/data/progress.ts:126-180`                               | Compute both metrics; rate 0 when expected 0                   |
| `useComplianceRate`                                                   | `src/features/progress/hooks/useComplianceRate.ts:6-11`      | TanStack Query hook                                            |
| `progressKeys.compliance(...)`                                        | `src/lib/queryKeys.ts:47-51`                                 | Query key `['progress','compliance',clientId,planType,period]` |
| `formatRate`, `ComplianceCard`                                        | `src/features/progress/components/ComplianceCard.tsx:21-69`  | Renders numbers, `—` when expected 0; default period `week`    |
| `ClientPlansSection`                                                  | `src/features/plans/components/ClientPlansSection.tsx:69-76` | One compliance card per plan type present for the client       |

Invalidation of `progressKeys.all`: `useUpdatePlan.ts:30`, `useDeletePlan.ts:23`, `useAssignPlanToClient.ts:25`. `checkInCadence.ts` holds copy only and has no direct test.

**Tests (names and counts):**

- `tests/unit/data/compliancePeriods.test.ts` — **7 tests**: `periodKeyForDate` daily/weekly/monthly (3); `getDuePeriodKeys` daily list, weekly list, monthly list, empty range (4).
- `tests/unit/data/progress.test.ts` — **6 tests** in `describe('getComplianceRate')`: `computes adherence and cadence for a fixture client`; `returns zeroed metrics when the client has no active plan of that type`; `counts due periods from the plan start date`; `counts a day as one cadence period even with multiple check-ins`; `shows cadence due periods for daily, weekly and monthly frequencies`; `limits cadence and adherence to check-ins inside the selected window`.
- `tests/unit/features/progress/ComplianceCard.test.tsx` — **4 tests**: renders label + period selector; shows adherence and cadence as two numbers; shows a dash for both when no active plan; switches period.
- `tests/unit/features/plans/planMutationInvalidation.test.tsx` — **4 tests**: invalidates compliance on plan edit/delete/assign; not on failed edit (checks `progressKeys.all`, not numbers).
- Integration/E2E compliance coverage: **0** (`clientPlans.test.tsx`, `clientPage.test.tsx`, all E2E specs contain no compliance assertions).

**What is not tested:** `90day` window never exercised at data layer (only its button exists); in-progress period counting as due is never directly asserted (one test uses `>= 4` instead of exact count); weekly/monthly leading-edge widening is untested; weekly check-in inside window whose period key is due but timestamp outside window (the Dec 11–17 edge); more than one active plan for the same client/type (`.find` order); coach scoping for another coach's client; `—` for one metric while the other is a number (only both zero tested); rendering compliance cards in the Client Page Plans tab (no integration/E2E); invalidation when check-ins change; real date independence (`getComplianceRate` calls `new Date()` with no injected clock and no fixture test mocks time).

**Deviations from spec / problems found (2026-12-17 review, no code changed):**

1. **Current period counts as due.** `getDuePeriodKeys` loops while `cursor <= now` (inclusive), so today, the current week and the current month count as due as soon as they start. This matches the current SPEC sentence but is the known issue under review.
2. **Weekly/monthly leading edge widens outward.** `getDuePeriodKeys` starts at `startOfLocalWeek(start)` / first of the month, so the first week/month counts as a full due period even when its earlier days fall outside the window — not strictly "clipped to the selected window". Daily is exact.
3. **Check-ins are filtered by timestamp window before period matching.** A check-in in a due week but outside the window does not count as met. Fixture example: Aya Mansour week window Dec 11–17 has due weeks Dec 7 and Dec 14 (2) but her Dec 10 check-in is outside the window → cadence 0/2 = 0%, adherence 0/0 → `—`.
4. **Card presence uses any plan of that type (including inactive)** (`ClientPlansSection`), while rates use only the active plan (`progress.ts:189`); inactive-only types show all dashes.
5. No integration/E2E test covers compliance cards.

**Numeric examples from the real fixtures (run 2026-12-17, TZ Africa/Cairo):**

- **Aya Mansour (`client-1`), Workout "Full Body Foundation"** (`weekly`, `createdAt` 300 days ago, active). Check-ins: 2026-11-26 (3 `as_planned`), 2026-12-03 (1 `as_planned`, 2 `changed`), 2026-12-10 (2 `as_planned`, 1 `changed`).
  - 30-day window (Nov 18–Dec 17): adherence **6/9 = 67%**; due weeks are generated from Monday Nov 16 (the Monday of the week that contains window start Nov 18), so Nov 16, Nov 23, Nov 30, Dec 7, Dec 14 = **5 due**, met Nov 23/Nov 30/Dec 7 = **3/5 = 60%** (the fixture test only checks `>= 4`).
  - 7-day window (Dec 11–17): adherence **0/0 → "—"** (helper `No items logged`); due weeks Dec 7 + Dec 14 = **2**, met **0** → **0%** (helper `0 of 2 periods checked in`). This is the window-edge issue above.
- **Omar Haddad (`client-2`), Nutrition "Maintenance Nutrition"** (`monthly`, created 120 days ago, active; check-in 2026-12-12: 1 `as_planned`, 2 `changed`).
  - 30-day window: adherence **1/3 = 33%**; due keys Nov 2026 + Dec 2026 = **2**, met Dec 2026 = **1/2 = 50%** (November counts as a full due month although only Nov 18–30 lies in the window).
- **Lina Saleh (`client-3`), Cardio "Endurance Cardio"** (`daily`, created 250 days ago, active; check-in 2026-12-14: 1 `changed`).
  - 7-day window: adherence **0/1 = 0%**; due days Dec 11–17 = **7** (today counted), met Dec 14 = **1/7 = 14%**.
  - 30-day window: adherence **0/1 = 0%**; due **30**, met **1** → **3%**. (Fixture test adds a Dec 7 check-in and gets 7/1/0/1 and 30/2.)
- **Aya Mansour, Nutrition "Cutting Nutrition"** (`weekly`, created 60 days ago, active; one check-in 2026-12-14 with empty meals → adherence 0/0 `—`, cadence due 5, met 1 = **20%**).

**Direct answers to the Step 3 questions:**

- **How is a period "due"? Is the current in-progress period counted?** Due keys are generated from `max(plan.createdAt, windowStart)` to `now` inclusive with `frequency` day / Monday-week / month keys. **Yes**, today for daily, this week for weekly and this month for monthly count as due as soon as they start. A daily plan at 9:00 before the client's check-in shows today as due (e.g. Lina: due 7, met 1 → 14%, not 6 days). A weekly plan on a Monday counts the new week as due (e.g. Aya week view on Thu Dec 17: due 2 including the current Dec 14 week; on Monday a new week key is added immediately).
- **How are periods counted at window edges?** Daily is exact (`startOfLocalDay(dueStart)` to `now`). Weekly starts at the Monday of the week containing `dueStart`; monthly starts at the 1st of the month containing `dueStart`. So the first week/month counts as a whole due period even if its early days are outside the window; the end is not rounded — the current in-progress week/month is always included. Example: monthly plan in a 30-day window gives 2 due months (for Omar: Nov and Dec; 1 met → 50%).
- **Mid-window plan creation?** `dueStart = max(plan.createdAt, windowStart)`; periods before `createdAt` are not due. A daily plan created today → 1 due period (today); a weekly/monthly plan created today → 1 due period (current week/month, widened outward). Long-lived plans are limited by the window (7 daily / 30 monthly days etc.). **Plans used:** only `clientId === clientId && type === planType && isActive === true`; templates (`clientId: null`) and inactive assigned plans are excluded; if two active plans of the same type existed, `.find` takes the first (no UI prevents this anymore post-T4, untested); no `coachId` filter in `getComplianceRate` (client ids unique).
- **Where does `—` appear?** `ComplianceCard.tsx:21-23` `formatRate` returns `'—'` (U+2014) when `metric.expected === 0`; rendered at lines 49 (adherence) and 58 (cadence); helper text `No items logged` (adherence) / `No periods due` (cadence). Card shown in the Client Page **Plans** tab via `ClientPlansSection.tsx:69-76` for each plan type where the client has any plan (including inactive types, which show dashes).

---

### T5 — Edge cases

**1. Daylight-saving streak fix**

- **Files:** `src/features/check-ins/checkInStats.ts` — `getCheckInStreak` (lines 8–23) builds a `Set` of `localDayNumber(checkIn.date)` (lines 71–74: local Y/M/D converted to a UTC day number via `Date.UTC`, so every calendar day is exactly 1); used by `src/features/clients/components/ClientInfoCard.tsx:21` (streak displayed on the Client Page info card).
- **Tests:** `tests/unit/features/check-ins/checkInStats.test.ts` (15 tests total; 6 in `describe('getCheckInStreak')`): consecutive days back from latest; stops at first gap; counts multiple check-ins same day once; **`counts consecutive calendar days even when the day is 25 hours long`** (lines 52–58); **`breaks the streak on a skipped calendar day even when the timestamps are close`** (lines 60–66); returns 0 with no check-ins.
- **Dates used in the two DST tests:** local **2026-10-29 00:30** + **2026-10-30 01:30** → expects streak **2**; local **2026-09-01 23:30** + **2026-09-03 00:30** → expects streak **1**. On this machine (TZ Africa/Cairo) the first pair is **26 hours** apart (Egypt DST ends end of Thu 2026-10-29) and the second is **25 hours**; naive timestamp-diff logic would return 1 for the first and 2 for the second, so both tests fail before the fix. No `TZ` pinned in config; tests use local `Date(y, m, d, h, min)` constructors so they work in any zone.
- **Not tested:** real 23-hour spring-forward day / pinned `TZ`; a streak that ended in the past (function ignores "today" entirely — still reports a stale streak, no test states that); mixed plan types (comment says it aggregates all types; tests use one type); invalid date strings (`NaN` not handled).

**2. Nutrition whole numbers**

- **Files:** `src/lib/validation/plan.ts` — `mealSchema` (lines 45–69): `.int()` on `targetCalories`, `protein`, `carbs`, `fat`; `nutritionContentSchema` (lines 71–139): `.int()` on plan `targetCalories` and macros; `targetWater` stays decimal (`min(0, 'Water must be 0 or more')`). Meal-sum `superRefine` compares exact integers (`check.sum !== check.target`). UI fields `NutritionContentForm.tsx`/`NutritionMealFields.tsx` use `type="number" inputMode="numeric"` (decimal input is blocked by Zod, not HTML).
- **Exact validation message text:** `'Calories must be a whole number'`, `'Protein must be a whole number'`, `'Carbs must be a whole number'`, `'Fat must be a whole number'`; min messages `<Name> must be 0 or more`; water `'Water must be 0 or more'`.
- **Sum mismatch message format:** `` `Meal ${label} (${sum}) must equal target (${target})` `` with labels `calories`, `protein`, `carbs`, `fat` — examples asserted: `'Meal calories (0) must equal target (2000)'`, `'Meal protein (0) must equal target (150)'`.
- **Tests:** `tests/unit/features/plans/planSchema.test.ts` (22 tests total) — `rejects decimal plan targets and keeps water decimal` (lines 121–142; expects `'Protein must be a whole number'` and no `'Water must be 0 or more'`), `rejects decimal meal macros and calories` (lines 144–164; expects `'Calories must be a whole number'`); `tests/unit/features/plans/PlanContentForms.test.tsx` (7 tests) — `blocks saving when the meals do not match the plan targets` (lines 115–127; asserts exact sum-mismatch texts and `onSubmit` not called).
- **Not tested:** decimal messages for `carbs` and `fat` and their sum-mismatch strings; decimal plan-level `targetCalories`; a form-level test typing `150.5` into a macro field (only schema tested); a regression proving the original float issue (e.g. `0.1 + 0.2` vs `0.3`); the edit path (`EditPlanDialog`) and loading an old plan with decimal macros.

**3. "Deleted plan" inbox group**

- **Files:** `src/data/checkIns.ts:12-20` — `getAllCheckIns(coachId)` scopes by the coach's clients (`coachClientIds`), never plan ids, so a deleted plan cannot hide check-ins. `src/features/check-ins/checkInGroups.ts` — `DELETED_PLAN_LABEL = '(deleted)'` (line 13), `loggedType(checkIn)` derives `'workout' | 'nutrition' | 'cardio'` from whichever log exists (lines 28–33), `buildCheckInGroups` (lines 44–73) uses `plan?.type ?? loggedType(checkIn)`, sets `changes: []` when no plan (no deltas), skips logless/planless check-ins, `getLoggedChangedCount` counts entries marked `changed` (lines 35–42).
- **UI:** `CheckInInbox.tsx:60` uses `getChangedCount(plan, checkIn)` or `getLoggedChangedCount(checkIn)` for the inbox card count; `ClientCheckInModal.tsx:55-58` uses `buildCheckInGroups`; `CheckInTypeGroupSection.tsx:64` shows `<Badge variant="outline">{DELETED_PLAN_LABEL}</Badge>` per orphan entry; reusable `CheckInCard.tsx:33/40/46/88-91` shows `(deleted)`, fallback title `'Deleted plan'` and text `"This plan was deleted. The check-in is kept, but there is no plan content to compare against."`; Client Page tab `CheckInsSection.tsx:44/85-101` filters orphans and renders them under one heading **`'Deleted plan'`**.
- **Tests:** `tests/unit/features/check-ins/checkInGroups.test.ts` (**4 tests**, new file): `groups a check-in whose plan was deleted by the log it carries` (line 46), `keeps the plan and its changes while the plan exists` (line 55), `skips a check-in that has neither a plan nor a log` (line 63), `counts entries marked as changed without needing the plan` (line 77). `tests/integration/checkIns.test.tsx` (**14 tests**, 2 relevant): `keeps the check-ins of a deleted plan on the client Check-ins tab` (line 51 — asserts heading `'Deleted plan'`, at least one `'(deleted)'`, old title absent, other plan title present) and `keeps a client card in the inbox when its plans were deleted` (line 60 — deletes workout and nutrition plans, opens Aya Mansour dialog, expects `/4 check-ins/`, expands Workout and Nutrition, expects 4 `'(deleted)'` badges). `tests/unit/data/checkIns.test.ts` does not test deleted-plan scoping.
- **Not tested / deviation:** cardio or nutrition orphan grouping in modal (unit only covers workout log; integration deletes workout + nutrition); Client Page tab does not group orphans by plan type (single `"Deleted plan"` heading) and does not skip logless orphans — **SPEC §3.6 says grouped by plan type** (inbox/modal do this); a check-in whose log type differs from deleted plan type; two-coach `getAllCheckIns`; inbox card `changedCount` value for orphan; `'Deleted plan'` fallback title in `CheckInCard.tsx:40` not asserted.

**4. Page clamp after archiving**

- **Files:** `src/routes/clients/index.tsx` — `PAGE_SIZE = 10` (line 21), `totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))` (line 80), clamp effect lines 82–86 (`if (!isPending && page > totalPages) setPage(totalPages)`); `useClients.ts:18-28` slices client-side; page resets to 1 on search/status/tag/sort handlers (route lines 58–76); `ClientPagination.tsx` shows `Page {page} of {totalPages}` and disables Next at the end (lines 34, 42).
- **Tests:** `tests/integration/clientsList.test.tsx` (15 tests total): `paginates when there are more clients than the page size` (lines 197–219, adds 6 clients and goes to page 2); `clamps the page when archiving empties the last page` (lines 221–247, adds 6 clients, goes page 2 of 2, archives `Paged Client 5`, expects `Page 1 of 1` and `Aya Mansour` visible).
- **Not tested:** clamping when the list shrinks without a local archive action (expiry sweep/another tab); total becoming 0; no E2E for pagination or clamping (`clientsPage.spec.ts` covers create/archive/reactivate only).

---

## 5. Step 4 — Questions answered from the code (read-only)

All checks were read-only. No source file was changed.

### Q1 — Archived clients — Done

**Exact expiry-sweep condition.** `checkAndArchiveExpiredPackages(coachId)` in `src/data/subscriptions.ts` lines 39–55 loops over `database.clientPackages`. It skips a package when `!pkg.isActive || new Date(pkg.expiryDate).getTime() > now` (line 47). So it archives only when **the package is active AND the expiry date is today or in the past**. When it matches, it sets `pkg.isActive = false` and `client.isActive = false`, and returns the newly archived client. An inactive package is never archived again.

**What `reactivateClient(id)` does with the package.** Nothing. `src/data/clients.ts` lines 131–136 only sets `client.isActive = true`. It does not change `ClientPackage.isActive`, `expiryDate`, or `startDate`. The reactivation hooks (`useReactivateClient.ts`, `useArchiveClient.ts`) invalidate only `clientKeys.lists()` and `clientKeys.details()` — not package or toast keys.

**Walkthrough: expired package, reactivated by hand, app opened again.**

1. Client has a package whose `expiryDate` is in the past, package `isActive: true`, client `isActive: true`.
2. On an app open, `syncCoachNotifications` calls `checkAndArchiveExpiredPackages`. The sweep sets both `package.isActive = false` and `client.isActive = false`, and creates a `package_expired` toast for the client. On the Clients list the client now shows under Archived.
3. The coach clicks Reactivate. `reactivateClient` sets only `client.isActive = true`. The package stays `isActive: false` with its old past expiry date. The client now appears in the Active list.
4. On the next app open, the sweep sees that package has `isActive: false` and skips it at line 47. So the client is **not archived again**. The client stays active while the package is still inactive/expired. `ClientPackageCard.tsx` line 32 treats it as expired (`expiryDate <= now || !pkg.isActive`) and shows "Renew package" at line 65. Client state and package state now disagree.

Related: `syncCoachNotifications` never checks `client.isActive` when creating `plan_overdue` toasts (`src/data/toasts.ts` lines 71–91), so an active plan of an archived client can still raise an overdue toast.

**Which edit actions are allowed on an archived client today.** Almost all of them; only two pickers restrict archived clients.

| Place                                           | Allowed on archived client?                                                                                                                           | Where                                                                     |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Open Client Page                                | Yes — route checks only existence and ownership (`client.coachId === coach.id`), not `isActive`                                                       | `src/routes/clients/$clientId.tsx` lines 65–67                            |
| Edit client tags                                | Yes                                                                                                                                                   | `ClientInfoCard.tsx` (edit-tags button)                                   |
| Edit coach notes                                | Yes                                                                                                                                                   | `ClientNotesSection.tsx` (no active check)                                |
| Plans tab: edit/delete plans                    | Yes                                                                                                                                                   | `ClientPlansSection.tsx` (no active check)                                |
| Check-ins tab: view history                     | Yes                                                                                                                                                   | `CheckInsSection.tsx`                                                     |
| Review check-ins in inbox                       | Yes — inbox queries clients with `status: 'all'`                                                                                                      | `CheckInInbox.tsx` lines 80–85                                            |
| Progress: add/edit/delete photos & measurements | Yes                                                                                                                                                   | `ClientProgressSection.tsx` (no active check)                             |
| Package: renew / extend                         | Yes                                                                                                                                                   | `ClientPackageCard.tsx`                                                   |
| Clients list: edit tags, reactivate             | Yes                                                                                                                                                   | `ClientRow.tsx`                                                           |
| Assign a new plan                               | **No** — plan picker loads only active clients                                                                                                        | `AssignPlanDialog.tsx` lines 48–53 (`useClients` with `status: 'active'`) |
| Assign a subscription offer                     | **Yes by default** — `includeArchived` starts `true`; "Show archived clients" switch on. Assigning reactivates the client and sets the package active | `AssignOfferDialog.tsx` line 32, `OfferClientPicker.tsx` lines 29, 61–65  |

### Q2 — Demo photos — Done

**Fixture progress photo URLs — 6 photos**, all in `src/data/fixtures/progress.ts`:

| Photo id  | URL                            | Fixture line |
| --------- | ------------------------------ | -----------: |
| `photo-1` | `/fixtures/photos/aya-1.jpg`   |            9 |
| `photo-2` | `/fixtures/photos/aya-2.jpg`   |           16 |
| `photo-3` | `/fixtures/photos/aya-3.jpg`   |           23 |
| `photo-4` | `/fixtures/photos/omar-1.jpg`  |           30 |
| `photo-5` | `/fixtures/photos/omar-2.jpg`  |           36 |
| `photo-6` | `/fixtures/photos/karim-1.jpg` |           42 |

The coach fixture has `photoUrl: undefined` (`src/data/fixtures/coach.ts` line 9), so no seeded coach avatar URL.

**Do the files exist?** No. `public/` is empty (0 entries) and `src/assets/` is empty (0 entries). None of the six JPEG URLs exist in the repo, and no fixture image path is tracked by Git. `index.html` line 5 also points to `/favicon.svg`, which does not exist.

**Exact file names and recommended placeholder sizes** (create under `public/`; keep the fixture URLs unchanged):

- `public/fixtures/photos/aya-1.jpg`
- `public/fixtures/photos/aya-2.jpg`
- `public/fixtures/photos/aya-3.jpg`
- `public/fixtures/photos/omar-1.jpg`
- `public/fixtures/photos/omar-2.jpg`
- `public/fixtures/photos/karim-1.jpg`
- Recommended: **800×800 square JPEG** (1200×1200 also fine), quality ~80, each under ~300 KB.
- `public/favicon.svg` — small SVG icon (optional but avoids a 404 from `index.html`).
- Optional coach avatar placeholder: `public/fixtures/photos/coach-maya.jpg`, **512×512** — only if `coach.photoUrl` is also seeded to that path (currently `undefined`).

**Sizes used in the UI:**

| Place                     | Rendered size                                                                                                      | File                                                                               |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Progress grid tile        | square (`aspect-square`, `object-cover`), 1/3 of content width on desktop (`basis-full sm:basis-1/2 lg:basis-1/3`) | `ProgressPhotosSection.tsx` lines 52–59, `.photo-tile` in `src/styles/globals.css` |
| Progress photo lightbox   | width capped by `sm:max-w-4xl` (~896px) / `--container-lightbox: 95vw`; height capped at 85vh (`object-contain`)   | `ProgressPhotosSection.tsx` lines 123–136, `globals.css` lines 43, 263–268         |
| Coach photo avatar        | 80×80 CSS px round (`h-20 w-20`, `object-cover`)                                                                   | `CoachPhotoField.tsx` lines 61, 70                                                 |
| Coach photo viewer        | same lightbox cap as progress photos                                                                               | `CoachPhotoField.tsx` line 136                                                     |
| Upload preview (dropzone) | max height 192px (`max-h-48 w-auto`)                                                                               | `PhotoDropzone.tsx` line 78                                                        |

**`alt` text audit:** every `<img>` in the codebase has non-empty `alt` (5 sites, none missing):

| File line                                  | `alt` text                                                                                            |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `ProgressPhotosSection.tsx:57` (grid)      | `Progress photo from {formatted date}`                                                                |
| `ProgressPhotosSection.tsx:134` (lightbox) | `Progress photo from {formatted date}`                                                                |
| `PhotoDropzone.tsx:78` (upload preview)    | `Preview` (generic, but present; the dropzone itself is still a `div role="button"`, planned for 9.6) |
| `CoachPhotoField.tsx:65` (avatar)          | `{coachName} profile photo`                                                                           |
| `CoachPhotoField.tsx:136` (viewer)         | `{coachName} profile photo`                                                                           |

### Q3 — Milestone 8 — Done

**What was built vs `SPEC.md` §3.13 and the roadmap.** Matches.

- **Profile editing:** name, email, bio (max 500 characters with a live counter). Rendered by `CoachProfileFields.tsx` and `CoachProfileSection.tsx`; validated with Zod `coachProfileSchema` in `src/lib/validation/coach.ts` through React Hook Form + `zodResolver`. A cleared bio or photo removes the field (`delete coach.bio` / `delete coach.photoUrl` in `src/data/coach.ts`). Saves as a `Result`; failure maps `coach_not_found` to a toast.
- **Profile photo:** hidden native file input behind an **Add photo** (when empty) / **Change photo** (when present) button; **Delete photo** button (disabled when empty); clicking an existing photo opens a modal viewer. `CoachPhotoField.tsx`; files read through shared `src/lib/imageFile.ts`, which checks image type and an 8 MB limit and converts to a data URL. Stored as a data URL in v1. Avatar 80×80 px; viewer uses the lightbox style.
- **Toast popup switch:** `ToastPreferencesSection.tsx` renders a `Switch` labelled "Show toast popups" (`id="toast-popups"`) with helper text explaining that turning it off stops popups while notifications are still saved and listed. Calls `setToastPopupsEnabled`; success toast "Toast popups turned on/off". `ToastHost.tsx` line 27 returns `null` when `coach?.toastPopupsEnabled === false`; notifications are still generated and the Notifications page lists them. Per-toast "Don't show again" is unchanged. Popup cap 5, overflow queue, elapsed time from `triggerDate` unchanged.
- **Tier badge:** `SubscriptionTierSection.tsx` shows the coach's tier as a badge only, with the line "Changing your tier and billing are not available yet." No control to change it (deferred).
- **Settings route `/settings`:** `src/routes/settings/index.tsx` renders the profile section, tier section and toast preference section; loading skeletons and a query error state with a retry action; `h1` → `h2` headings.
- **Data layer / hooks:** `Coach.toastPopupsEnabled` added to `src/data/types.ts`; `getCurrentCoach()` now returns a shallow copy (`{ ...coaches[0] }`); new `updateCoachProfile(coachId, profile)` (parameter named `profile`) and `setToastPopupsEnabled(coachId, enabled)` both return `Result<Coach, 'coach_not_found'>`; internal helper `findCoach`; `updateCoachProfile` overwrites name/email/bio/photo. `settingsKeys` query-key factory replaced `coachKeys` in `src/lib/queryKeys.ts`; mutation hooks `useUpdateCoachProfile.ts` and `useSetToastPopupsEnabled.ts` invalidate `settingsKeys.coach()`.

**Decisions the owner may not know about:**

- Profile photo is stored as a **data URL** in v1 (like progress photos); upload checks allow image types up to **8 MB**, shared through `src/lib/imageFile.ts`; Release 2 replaces it with a Supabase Storage URL.
- The popup switch is one **coach-wide** flag. Turning it off hides popups only; `syncCoachNotifications` still creates toasts and the Notifications page still lists every one. Audio cues are deferred.
- Subscription tier is **display-only**. No change-tier control; billing/tier change deferred until the business model is final.
- `getCurrentCoach()` now returns a **shallow copy** so cached query data never aliases the fixture store, and `useCoach` keeps default `structuralSharing: true` so the popup switch updates immediately. Caveat recorded: if `Coach` ever gains a nested field, the copy must become a deep copy (`structuredClone`). Changing coach data re-renders all 17 `useCoach` call sites.
- `PhotoDropzone` remains a `div role="button"` (keyboard-operable). Decision: acceptable temporary pattern; native `<button>`/`<label>` replacement planned for **9.6**.
- `tsconfig.test.json` adds Node types so the new E2E spec can use `Buffer`.

**Tests and E2E specs for Milestone 8:**

- `tests/unit/data/coach.test.ts` — **7 tests**: seeded coach; fresh copy after mutation; update fields; clear bio/photo; missing coach; toggle off/on; missing coach (toggle).
- `tests/integration/settingsPage.test.tsx` — **10 tests**: renders profile/tier/preference; saves edits; rejects bio >500; uploads/previews photo; deletes photo; toggles switch; hides popups immediately; hides when preference off; shows when on; keeps notifications on the Notifications page when popups off.
- `tests/unit/features/notifications/ToastHost.test.tsx` — **5 tests**: no toasts; renders elapsed time; local close not persisted; dismiss persisted; overflow queue. (Existing suite, but affected by the popup switch.)
- `tests/e2e/settings.spec.ts` — **3 tests**: `coach edits the profile and sees the tier badge`; `coach adds a profile photo and opens the photo viewer`; `coach turns toast popups off and back on without losing notifications`.
- Totals: unit/integration 364 → **380** in **46 files**; E2E 13 → **16** in **6 files**.
- Gap: no Settings UI or E2E test covers rejecting a non-image or oversized (>8 MB) profile photo; the shared helper is covered indirectly through `PhotoDropzone`.

### Q4 — Housekeeping — Done

- **`e2e-run.log`:** **not tracked** by Git (no file exists on disk, no `*.log` in history). Nothing to delete.
- **`.gitignore`:** already contains `logs` and `*.log`. No change needed. The backlog chore about this is obsolete; noted in `SPEC.md` / `PROJECT_CONTEXT.md`.
- **`checkInCadence.ts`:** still exists (`src/features/check-ins/checkInCadence.ts`, 15 lines, exports `CADENCE_DESCRIPTIONS` and `CADENCE_LABELS`) but has **zero imports** anywhere in `src/` or `tests/` and **no direct test**. It appears to be dead copy left after C2 moved compliance logic to `src/data/compliancePeriods.ts` and `src/data/progress.ts`, yet docs still describe it as active (`README.md` line 150 "cadence copy", `ENGINEERING_NOTES.md` line 180). Recommended: delete it, or wire it into the compliance card copy and add the direct test planned for 9.7 — owner to choose.
- **`checkInGroups.ts`:** **does have direct tests** — `tests/unit/features/check-ins/checkInGroups.test.ts`, 4 tests (3 for `buildCheckInGroups`, 1 for `getLoggedChangedCount`). The 9.7 backlog item for it is already met. (`checkInStats.ts` also has direct tests, 15 cases.)
- **Pre-push hook:** `.husky/pre-push` runs `lint`, `lint:tailwind`, `lint:arbitrary`, `typecheck`, `format:check`, `test`, `test:e2e` — matches `README.md` line 329.

### Q5 — Docs changed since `8a6ccbb`, and stale claims — Done

**Commits touching docs since `8a6ccbb`:** `96a76de chore: delete readme-setup.md` (deleted `readme-setup.md`; modified `AGENTS.md`, `ENGINEERING_NOTES.md`, `PROJECT_CONTEXT.md`, `README.md`, `REPO_STATE.md`, `SPEC.md`); `794ab6a docs: sync milestone 8 spec, notes and handover` (modified `ENGINEERING_NOTES.md`, `PROJECT_CONTEXT.md`, `README.md`, `REPO_STATE.md`, `SPEC.md`). This task adds uncommitted edits to `AGENTS.md`, `PROJECT_CONTEXT.md`, `SPEC.md`, `REPO_STATE.md`.

**Stale or outdated claims found (on HEAD before this task's docs edits):**

`README.md`

- **Lines 5–8 — status block:** says verified against `96a76de`, but the latest doc sync commit is `794ab6a` and HEAD is `f8b6492`. Counts (`380/380`, `16/16`) are accurate.
- **Line 35 — search feature:** says `search (name, phone, email, tags, plan titles, activity text)`. This matches the current code (which still broad-searches) but conflicts with `SPEC.md` §3.2 ("name, phone, email only"; tags via chips; other fields move to global search in 9.2). `clientMatchesQuery` in `src/data/clients.ts` lines 63–79 still searches `intakeNotes`, tags, plan titles and activity log descriptions. **Code has not yet been narrowed to the spec; fix is 9.2 or a doc note.**
- **Line 100 — architecture diagram:** `DATA` box says `9 modules · 48 typed functions`. Actual: **10** non-`types.ts` modules in `src/data/` and **53** exported functions.
- **Line 150 — module map:** lists `cadence copy` under `check-ins`; `checkInCadence.ts` is unused.
- **Line 447 — roadmap:** still lists Milestone 9 as `9.1 … 9.9 release`, missing **9.9 Arabic/RTL** and **9.10 Release**. Stale against the new 9.1–9.10 split.
- **Line 424 — "No deployment or CI":** still accurate (no deployment config/workflow found). There is no deployment section yet (future small docs task).

`ENGINEERING_NOTES.md`

- **Lines 5–6 — status block:** same outdated hash (`96a76de` instead of `f8b6492`); counts accurate.
- **Line 80 and line 166 — data layer size:** "nine modules / 48 functions" and "48 functions" — actual **10 modules / 53 exported functions**.
- **Line 180 — feature-local pure modules:** lists `checkInCadence` as active; file is unused and untested.
- **Line 317:** says "two `/settings` E2E flows" — actual **3** (photo viewer flow added in the 2026-12-17 refinement).
- **Line 349:** says "Current E2E total: 15 passed, 0 failed" — actual **16 passed / 16** (6 spec files). Line 341's "10 passed" is dated 2026-12-09 historical; fine if read as history.
- **Line 575 — data-access contract list:** omits `src/data/compliancePeriods.ts` (exported module used by compliance).

`PROJECT_CONTEXT.md`

- **Line 30 — status header:** "Split into 9.1–9.9 (… → release)" — stale vs current 9.1–9.10 (9.9 Arabic/RTL, 9.10 Release).
- **Line 45 and line 137 — Clients-list search:** say it "now filters name, phone and email only" — false against the current code (`src/data/clients.ts` still broad-searches as above). Either the 9.2 code task narrows it or the wording should say "pending 9.2".
- **Lines 139–140 — duplicate activity-log bullets:** same plan stated twice.
- **Line 204 — custom tags:** still promises "Coach-level custom tags become a data-layer entity in the cleanup task"; that shipped in T2 (`customTags` on the fixture database, `getCustomTags`/`getAllTags`, `clientKeys.tags`).
- **Line 213 — Zustand stores:** says "toast queue" is UI state; `toastStore` was deleted in T1d — `src/stores/` holds only `uiStore.ts` and `actionToastStore.ts`.
- **Line 221 — Supabase:** says "Supabase Auth is in the stack but not wired in v1"; `@supabase/supabase-js` was removed in T2 and Supabase is Release 2 only.
- **Line 360 — M8 decisions:** says "two E2E flows in `tests/e2e/settings.spec.ts`"; actual 3 (the photo-viewer flow was added 2026-12-17, recorded at line 362).
- **Line 137 (first sentence):** says `searchAll` is narrower than the agreed global search scope (`clients`, `plans`, `notes` only). That is accurate as a **gap pending 9.2**, not stale.

`REPO_STATE.md`

- Before this rewrite it was stale: still said Milestone 8 uncommitted and "No Milestone 8 commits exist yet", listed the old working tree, and said 9.1–9.9. This rewrite replaces it with the cumulative format.

`SPEC.md` and `AGENTS.md`: current task edits applied; the only code-vs-spec mismatch found is the Clients-list search noted above (tracked for 9.2).

These stale lines were **not** edited in this task (Step 5 scope is the roadmap/backlog decisions only); they are listed in §11 and §12 so the owner can decide to fix them in the same docs commit or a follow-up.

---

## 6. Commits since baseline (`claude-sync-2026-12-08-2..HEAD`)

```
f8b6492 Merge branch 'feature/milestone-8-settings-profile' into develop
794ab6a docs: sync milestone 8 spec, notes and handover
6886b9d test(settings): cover profile photo viewer and popup switch
13198b3 feat(settings): add coach profile, photo viewer and popup preference
96a76de chore: delete readme-setup.md
8a6ccbb Merge branch 'feature/t5-edge-cases' into develop
477430d fix(check-ins): keep check-ins of a deleted plan visible
b920801 fix(plans): require whole-number nutrition targets and macros
16ee9f2 fix(check-ins): count streak days by local calendar date
37fa515 fix(clients): clamp the list to the last page after archiving
1ada648 Merge branch 'feature/c2-compliance-two-numbers' into develop
829b3a6 test(progress): cover compliance periods and two-number card
25bb2c2 feat(progress): show adherence and cadence per plan type
c88b964 Merge branch 'feature/t4-one-active-plan-per-type' into develop
769570a test(plans): assert editing never changes plan activation
225494a fix(plans): stop updatePlan from marking the edited plan active
4a1caf3 Merge branch 'feature/t1b-runtime-toasts' into develop
e557986 test(notifications): cover the runtime toast sync
7bb2485 feat(notifications): create package and plan toasts at runtime
651bca4 fix(a11y): show a visible focus ring on buttons and stop focusing tab panels
0e69be3 Merge branch 'feature/t1c-technical-errors' into develop
b0e8321 test(errors): cover the error screens and the global error toast
de175dc feat(errors): add error screens and one deduplicated error toast
ca56bb5 Merge branch 'feature/a11y-fixes' into develop
a59037d docs: sync the spec, context and handover for the a11y fixes
8bfdc86 fix(a11y): make the notification card label match its visible text
fb1bebc fix(a11y): add a section heading to the three card pages
3922e38 fix(a11y): raise the text contrast of the success, accent and destructive tokens
f42aff9 Merge branch 'feature/t2b-finish-t2-leftovers' into develop
a2f8b8d chore(tests): delete the harness setup test
ae083ac test(lib): cover the shared formatting and date helpers
13e58c4 refactor(progress): type the chart render props without casts
5e888a8 refactor(lib): share the plan labels, formatSigned and startOfToday
8036851 refactor(plans): use unknown for the cardio form generic
1c7cd5b Merge branch 'feature/t1d-t1-leftovers' into develop
79fd34e chore(husky): run E2E and block arbitrary Tailwind values before push
2706a6b test(clients,progress,plans): cover the tag, progress and plan content dialogs
bead35e perf(home): skip invalidation when the expiry sweep archives nothing
d2369cb fix(notifications): refresh the open notifications page when a popup is dismissed
8064fb0 fix(notifications): keep the popup close visual and drop the dead toast store
05028df Merge branch 'docs/sync-after-t2' into develop
2809aff docs: record the second 2026-12-08 decisions
```

---

## 7. Files changed since baseline

**Committed (`claude-sync-2026-12-08-2..f8b6492`):** 125 files, `+4057 / -1531` (includes 6 docs files changed 1,803 lines, the deleted `readme-setup.md` 425 lines, 23 `tests/unit` files 1,288 changed lines, 13 integration test files, 4 E2E files, and source under `src/` and `scripts/`). Main areas: error screens and global error toast, runtime notifications, accessibility tokens/headings/label, plan activation rule, compliance cadence/two-number card and edge-case fixes, cleanup deletion and six-doc sync, Milestone 8 settings/profile/photo/popup preference; plus all their tests and the M8 docs commit.

**Uncommitted:** 4 docs files (this task's doc edits): `AGENTS.md`, `PROJECT_CONTEXT.md`, `SPEC.md`, `REPO_STATE.md`; no source or test changes. (Exact stat is in the task report and below in §11.)

---

## 8. Doc changes since baseline (by document and section)

| Document               | Sections changed since `bd83ea1`                                                                                                            | Old → new in one sentence (high level)                                                                                                                                                                                                                                                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SPEC.md`              | §3.2, §3.3, §3.4, §3.5, §3.6, §3.8, §3.11, §3.13, §3.14?, §4.1, §4.2, §6, §7, Deferred, Out of scope                                        | Routes/capabilities updated for M8 Settings rules; `Coach.toastPopupsEnabled`; two-number compliance and deferred rules; T3 deferred; T5 rules (clamp, whole numbers, deleted-plan check-ins); Coach profile/photo copy rules; palette text-only tokens; Milestone 9 now 9.1–9.10 incl. Arabic/RTL before release, logical Tailwind rule reference, backlog items, known cadence issue. |
| `AGENTS.md`            | §4, §5, §6, §6.1, §6.2                                                                                                                      | New logical Tailwind direction utilities rule (2026-12-17); docs committed per task replaces batch-uncommitted rule; cumulative handover §6.2; `readme-setup.md` references removed (cleanup); push-before-merge gate added 2026-12-09.                                                                                                                                                 |
| `PROJECT_CONTEXT.md`   | §0, §3.1, §3.6, §3.10, §4, §5, §7, §8, §9                                                                                                   | Roadmap tasks through M8 marked done/refined; decisions for T1c/T1b/T4/C2/T5/cleanup/M8/T1d records; §8 handover protocol now cumulative with Task log and no OpenCode tag creation; §9 findings checklist updated; new 2026-12-17 owner decisions and backlog recorded.                                                                                                                |
| `README.md`            | Status, What it does, Architecture, Modules, Data model, Implementation notes, Error handling, Testing, Accessibility, Limitations, Roadmap | Status blocks and counts updated to gate results (380/380, 16/16); M8 Settings capability and notes; error handling/limitations; T1d/T2b/A11y/T1c/T1b/T4/C2/T3/T5/cleanup/M8 roadmap rows marked done; Lighthouse 1.00 statement; single-bundle note. (Stale relative to new 9.9/9.10 split: roadmap line still lists 9.9 as release and omits Arabic/RTL.)                             |
| `ENGINEERING_NOTES.md` | Status, §1, §3.1, §3.5, §4, §6, §7, §9–§12, §13–§21, §15–§18, §20, §21                                                                      | Counts and status updated; measured Lighthouse before/after table; M8 shallow-copy/structural-sharing notes; error handling/debt register rows; edge cases/deferred rules; PhotoDropzone debt row 27.                                                                                                                                                                                   |
| `REPO_STATE.md`        | All                                                                                                                                         | Rewritten by every earlier task handover; now cumulative format with preserved Task-log blocks (this file).                                                                                                                                                                                                                                                                             |
| `readme-setup.md`      | Deleted (cleanup)                                                                                                                           | Deleted after every finding fixed or given a roadmap pointer; checklist preserved in `PROJECT_CONTEXT.md` §9.                                                                                                                                                                                                                                                                           |

---

## 9. Decisions recorded since baseline

Earlier decisions (2026-12-08 through 2026-12-15: second-batch T2b/tailwind/cleanup rules; 2026-12-09 merged branches kept, A11y task, 9.4 Playwright, T1d toast X / `structuralSharing: false`; 2026-12-11 a11y tokens/viewport; 2026-12-14 T1c error toast/two layers/focusOnMount; 2026-12-14 T1b active-plan-only toasts / invalidation / no early return / Karim Nour side effect; 2026-12-15 T4 Option 2; 2026-12-15 T3 deferred; 2026-12-15 T5 four fixes; 2026-12-15 C2 two metrics and deferred positive-change/rest-day rules; 2026-12-16 cleanup direct-to-develop one-off exception; 2026-12-16/17 M8 popup switch, tier badge, profile fields, PhotoDropzone assessment, hidden input/Add-Change photo button/viewer, shallow-copy coach fix, `settingsKeys`, `findCoach`, `profile` param, 17 `useCoach` call sites, deep-copy caveat) are recorded in `PROJECT_CONTEXT.md` §7 and the Task log above.

New owner decisions recorded 2026-12-17 (this prompt, Step 1 and Step 5):

1. **Handover is cumulative.** `REPO_STATE.md` now keeps a Task-log block per finished task since the newest `claude-sync-*` tag; earlier blocks are never overwritten or deleted; blocks are removed only after the owner says Claude has read them (which coincides with a Claude prompt creating a new `claude-sync-*` tag). OpenCode does **not** create the tag in the task.
2. **Docs committed per task.** Replaces "sync docs stay uncommitted until a batch": at the end of each task, commit the docs the task changed in one `docs:` commit on the same task branch before the merge; never commit on `develop`; owner still approves commits, merges and pushes.
3. **Milestone 9 gets a new task 9.9 Arabic and RTL support** (i18n library, Arabic font, mirrored layouts/icons, chart behaviour, tests) before the release task, which becomes **9.10**. New code uses logical Tailwind utilities (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `text-end`) from now on; existing physical utilities migrate during 9.9. Added to `AGENTS.md` §4.
4. **Backlog after Milestone 9 and merge to `main`:** Home page widgets ("needs attention" list, check-ins per week, client growth, compliance per plan type, activity feed).
5. **Known issue under review after Milestone 9:** compliance cadence may count the current in-progress period as due; the 2026-12-17 Step 3 findings and numeric examples are recorded in this file, `SPEC.md` §7 and `PROJECT_CONTEXT.md` §4; no code change approved.
6. **9.5 UI polish additions:** measured bundle budget for any animation; Framer Motion and CSS first; Lottie only if lazy-loaded and small; sound effects as optional Settings preference (never the only feedback); reduced-motion support; toast panel can hide off-screen and return via a bell icon, hidden by default on mobile, hidden content cannot take focus, new toasts announce through a live region.
7. **9.7 test infrastructure additions:** user-journey stories document with a coverage matrix; E2E specs for gaps; Playwright projects for Chromium, Firefox and WebKit (Firefox/WebKit in CI, Chromium in pre-push); direct tests for `checkInCadence.ts` and `checkInGroups.ts`.
8. **9.8 CI additions:** workflow status badge in README; clean-clone check; pre-commit hook with lint-staged (format/lint staged files only; type-check/unit/E2E stay in pre-push); pull request per task with branch protection once CI exists.
9. **9.4 performance addition:** React Suspense fallback or router pending component with skeleton for route chunks alongside code splitting.
10. **README evidence section after 9.4 and 9.7:** Lighthouse mobile+desktop on live URL, coverage percentage, cross-browser results, screenshots.
11. **Later/deferred:** Sentry error monitoring in Release 2; Docker not needed in v1 (revisit for Supabase local dev); try Modern Web Guidance in 9.5/9.6 as advisory only (`AGENTS.md` wins); in v2 expiry archiving and toast creation move to a scheduled server job and "expired" is derived when the UI reads.
12. **Small docs tasks:** update README deployment section (live demo link, "deployed from `develop` for now, until the merge to `main`"); add "Code style and quality principles" section to `ENGINEERING_NOTES.md` listing `AGENTS.md` rules with a file example for each and marking where code breaks them.
13. **Chores to propose, not do:** replace demo photos once owner has placeholders. (`e2e-run.log` is not tracked and `*.log` is already in `.gitignore` — checked 2026-12-17; nothing to do.)

---

## 10. Quality gate table (this task, 2026-12-17)

Run on the working tree with the doc changes above; no source changed, so counts match the Milestone 8 baseline.

| Gate             | Command                      | Result                                           |
| ---------------- | ---------------------------- | ------------------------------------------------ |
| Lint             | `pnpm lint` (oxlint)         | **0 warnings, 0 errors**                         |
| Format           | `prettier --check .`         | **clean** — all matched files use Prettier style |
| Types            | `pnpm typecheck`             | **0 errors** (`tsc -b --noEmit`)                 |
| Unit/integration | `pnpm test` (Vitest)         | **380 passed / 380**, 46 files, 0 failed         |
| E2E              | `pnpm test:e2e` (Playwright) | **16 passed / 16**, 0 failed (Chromium)          |

Build (re-run in this task; source unchanged): `pnpm build` ok — 1,216.73 kB JS (356.82 kB gzip), 60.60 kB CSS (10.31 kB gzip). The Vitest run prints harmless jsdom `Window's scrollTo() method` not-implemented notices; all tests pass. `pnpm lint:tailwind` stays supplementary, not a sixth gate.

---

## 11. Project copies to refresh

The Claude Project holds static copies of the docs. Since baseline `bd83ea1`, all six living docs changed; for this task replace at least:

- `SPEC.md` — Step 5 roadmap/backlog updates, logical Tailwind/RTL task, known cadence issue with numeric findings; earlier M8/T5/C2/T1c/T1b/T4 schema/detail updates.
- `AGENTS.md` — cumulative handover §6.2, docs-per-task §5, logical direction utilities §4, push-before-merge gate.
- `PROJECT_CONTEXT.md` — §4 roadmap/backlog decisions, §8 cumulative handover protocol, §7 decisions log (all tasks through M8 + 2026-12-17 decisions), §6 working-file wording.
- `README.md` — changed since baseline (status/features/testing/limitations/roadmap through M8). Still has stale lines identified in §5 Q5: old status hash, roadmap still 9.1–9.9 (no Arabic/RTL task, no 9.10 Release), data-layer count says 9 modules / 48 functions, search line conflicts with SPEC §3.2, and "cadence copy" lists the unused `checkInCadence.ts`.
- `ENGINEERING_NOTES.md` — changed since baseline (counts, state management, debt register, Lighthouse table), but also still has stale lines from §5 Q5: old status hash, module/function counts (9/48 vs 10/53), "two `/settings` E2E flows" (actual three), "current E2E total 15" (actual 16), data-access list missing `compliancePeriods.ts`, and `checkInCadence` listed as active.
- `REPO_STATE.md` — this cumulative handover (new Task log + review packages + Step 4 answers).

---

## 12. Open questions

1. **Docs commit approval:** approve creating a docs branch (proposed `docs/catchup-handover-2026-12-17` off `develop`) with one commit `docs: cumulative handover, task log and 2026-12-17 decisions` containing `AGENTS.md`, `PROJECT_CONTEXT.md`, `SPEC.md`, `REPO_STATE.md`? Nothing has been committed or pushed yet.
2. **`Q11` (per-screen query error states):** still open from 2026-12-14 — keep per-screen recovery in 9.5, or pull it into its own task before 9.9? The global error toast is already in place.
3. **C2 known issue (in-progress period counted as due / weekly-monthly leading edge widening):** recorded for review after Milestone 9; confirm no code change now. Also confirm whether the `90day` window and compliance card rendering need tests (likely 9.7).
4. **T5 deviation:** the Client Page **Check-ins tab** groups all deleted-plan check-ins under one `"Deleted plan"` heading instead of grouping by plan type as SPEC §3.6 says (inbox/modal already group by type). Ask whether to fix this in a future code task or accept the simpler tab.
5. **Step 4 findings to decide (plain words):**
   - **Q1 archived clients:** manual Reactivate turns the client active but leaves an inactive, expired package. The next app open does not archive the client again, because the sweep skips inactive packages. Should manual reactivation also update the package (and how), or should the UI show this mixed state honestly? Also confirm: archived clients can edit almost everything today; only the plan picker excludes them, while the offer picker includes them by default. Keep or align?
   - **Q2 demo photos:** six progress photo files under `public/fixtures/photos/` (`aya-1/2/3.jpg`, `omar-1/2.jpg`, `karim-1.jpg`, recommended 800×800 JPEG) and `public/favicon.svg` are missing; the owner will supply placeholders. All `<img>` sites already have `alt` text.
   - **Q4 housekeeping:** `checkInCadence.ts` is unused and has no test. Delete it, or wire it into the compliance card copy and add the 9.7 direct test? `checkInGroups.ts` already has 4 direct tests; `e2e-run.log` is not tracked and `*.log` is already ignored.
   - **Q5 stale docs:** do you want the stale `README.md`, `ENGINEERING_NOTES.md` and `PROJECT_CONTEXT.md` lines from §5 Q5 fixed in the same docs commit, or in a separate docs task? Note the Clients-list search code still broad-searches while SPEC §3.2 says name/phone/email only; narrowing it belongs to the 9.2 code task or a doc note saying it is pending.
   - **Q3 Milestone 8 test gap:** no test rejects a non-image or >8 MB profile photo at the Settings UI level. Add one later or accept the shared helper coverage?
