# REPO_STATE.md — handover (cumulative)

> Generated 2026-12-19 by OpenCode after **Milestone 9.1 activity log** (and the earlier prompt-7 docs sync / read-only bug reproduction, whose Task-log block is kept below). Each finished task since the newest `claude-sync-*` tag has its own Task-log block below; earlier blocks are never overwritten or deleted.
> Baseline tag: `claude-sync-2026-12-17` (annotated, created 2026-12-19) → commit `dd77fe6` (`docs: cumulative handover, task log and 2026-12-17 decisions`, commit dated 2026-12-18).
> HEAD: `dd77fe6`; branch `feature/9-1-activity-log` (no upstream; 9.1 source/tests and all six docs edits uncommitted). `develop` is also at `dd77fe6` (1 commit ahead of `origin/develop`).
> Old Task-log blocks were removed per Step 1.3 earlier because Claude read them (T1d, T2b, A11y fixes, T1c, T1b, T4, C2, T5, Cleanup, M8).

**Codes used in this report — plain words.**

| Code                  | Meaning in plain words                                                                                                                  |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `9.1`–`9.10`          | Milestone 9 subtasks: activity log, global search, architecture, performance, UI polish, accessibility, tests, CI, Arabic/RTL, release. |
| `M8`                  | Milestone 8: Settings and coach profile (done 2026-12-16/17).                                                                           |
| `Q5`                  | The earlier question whose answer listed stale doc lines.                                                                               |
| `Client renewal flow` | Proposed future task: renew/reactivate an expired package (not built; proposed before 9.1).                                             |
| `toast`               | Small popup notification in the bottom-right corner.                                                                                    |
| `query key`           | Name TanStack Query uses for cached data; invalidating a key refreshes that data.                                                       |
| `deleted`             | A check-in kept after its plan was deleted; shown with `(deleted)` and no deltas.                                                       |

---

## 1. Header

| Item         | Value                                                                                                         |
| ------------ | ------------------------------------------------------------------------------------------------------------- |
| Generated    | 2026-12-19                                                                                                    |
| HEAD         | `dd77fe6` — `docs: cumulative handover, task log and 2026-12-17 decisions`                                    |
| Branch       | `feature/9-1-activity-log` (local only, no upstream); `develop` at `dd77fe6` (ahead of `origin/develop` by 1) |
| Baseline tag | `claude-sync-2026-12-17` (annotated) → commit `dd77fe6` (commit dated 2026-12-18; tag created 2026-12-19)     |
| Previous tag | `claude-sync-2026-12-08-2` → commit `bd83ea1` (2026-12-08)                                                    |
| Working tree | 30 modified source/test files + 3 new files + 6 modified docs files, all uncommitted                          |

---

## 2. Working tree

```
 M AGENTS.md
 M ENGINEERING_NOTES.md
 M PROJECT_CONTEXT.md
 M README.md
 M REPO_STATE.md
 M SPEC.md
 M src/data/activityLog.ts
 M src/data/checkIns.ts
 M src/data/clients.ts
 M src/data/plans.ts
 M src/data/progress.ts
 M src/data/subscriptions.ts
 M src/features/check-ins/hooks/useMarkCheckInReviewed.ts
 M src/features/check-ins/hooks/useMarkClientCheckInsReviewed.ts
 M src/features/check-ins/hooks/useUpdateCheckInItemCoachNote.ts
 M src/features/clients/components/ClientOverviewSection.tsx
 M src/features/clients/hooks/useArchiveClient.ts
 M src/features/clients/hooks/useCreateClient.ts
 M src/features/clients/hooks/useReactivateClient.ts
 M src/features/clients/hooks/useUpdateClientNotes.ts
 M src/features/clients/hooks/useUpdateClientTags.ts
 M src/features/notifications/hooks/useSyncCoachNotifications.ts
 M src/features/plan-builder/hooks/useAssignPlanToClient.ts
 M src/features/plans/hooks/useDeletePlan.ts
 M src/features/plans/hooks/useUpdatePlan.ts
 M src/features/progress/hooks/useAddBodyMeasurement.ts
 M src/features/progress/hooks/useAddProgressPhoto.ts
 M src/features/progress/hooks/useDeleteBodyMeasurement.ts
 M src/features/progress/hooks/useDeleteProgressPhoto.ts
 M src/features/progress/hooks/useUpdateBodyMeasurement.ts
 M src/features/progress/hooks/useUpdateProgressPhoto.ts
 M src/features/subscriptions/hooks/useAssignSubscriptionOffer.ts
 M src/features/subscriptions/hooks/useRenewClientPackage.ts
 M tests/e2e/clientsPage.spec.ts
 M tests/integration/clientPage.test.tsx
 M tests/unit/data/activityLog.test.ts
?? src/features/clients/components/ClientActivitySection.tsx
?? src/features/clients/hooks/useActivityLog.ts
?? tests/unit/features/clients/activityLogInvalidation.test.tsx
```

| Group            | Files                                                                                                       | One-line reason                                                                                                                                              |
| ---------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Data layer (9.1) | `src/data/activityLog.ts`, `checkIns.ts`, `clients.ts`, `plans.ts`, `progress.ts`, `subscriptions.ts`       | Write audit entries inside data mutations with no-op guards.                                                                                                 |
| Hooks (9.1)      | 20 feature hook files (check-ins, clients, notifications, plan-builder, plans, progress, subscriptions)     | Invalidate `activityLogKeys` on success.                                                                                                                     |
| UI (9.1)         | `ClientOverviewSection.tsx`, new `ClientActivitySection.tsx`, new `useActivityLog.ts`                       | Render the Overview Activity section with latest 5 + toggle.                                                                                                 |
| Tests (9.1)      | `activityLog.test.ts`, new `activityLogInvalidation.test.tsx`, `clientPage.test.tsx`, `clientsPage.spec.ts` | Writer, invalidation, integration and E2E coverage.                                                                                                          |
| Docs             | `AGENTS.md`, `SPEC.md`, `README.md`, `ENGINEERING_NOTES.md`, `PROJECT_CONTEXT.md`, `REPO_STATE.md`          | Prompt-7 docs sync still uncommitted, updated in place with 9.1 docs (activity log, deferred scroll box/fixture wording, known E2E failures, status blocks). |

Nothing is staged. No commit, push, merge or tag was created.

---

## 3. Task log (since `claude-sync-2026-12-17`)

### Prompt 7 — Docs sync, decisions and read-only bug reproduction — 2026-12-19

**Task in plain words.** Close the previous handover (tag and remove blocks Claude already read), reproduce two reported bugs read-only with Playwright, record the owner's decisions and the expired-package reactivation edge case in the docs, add the KISS/DRY/refactor rules to `AGENTS.md`, fix the stale doc lines from Q5, add the deployment section to `README.md`, and write this cumulative report.

**Commits.** None yet — one docs commit is proposed and awaits approval on a docs branch (see §10).

**Files changed (uncommitted):** `AGENTS.md`, `SPEC.md`, `README.md`, `ENGINEERING_NOTES.md`, `PROJECT_CONTEXT.md`, `REPO_STATE.md`. No source code changed.

**Tag.** `claude-sync-2026-12-17` is an annotated tag on `dd77fe6` with message `Claude read REPO_STATE.md generated at f8b6492 and the four docs`.

#### Step 2 findings — read-only Playwright reproduction (not source changes)

**A. Archive and Reactivate on the Clients page.**

Observed in a fresh Chromium context at 1280×720 against `http://localhost:5173/clients`:

- Page/component: `/clients` route (`src/routes/clients/index.tsx`, `ClientTable`, `ClientRow`) with the confirmation dialogs in `ArchiveClientDialog.tsx` / `ReactivateClientDialog.tsx`. The active status filter was **Active** before archiving; after switching views the **Archived** filter showed archived rows.
- **Archive Aya Mansour:** clicking the row button opens AlertDialog `Archive Aya Mansour?` (body: "Archived clients are hidden from the active list but all their data is kept."; Cancel / Archive). Confirming closes the dialog, shows action toast `Aya Mansour archived`, removes Aya from the **Active** list (rows become Omar, Lina, Tarek, Hany), and on the **Archived** tab Aya appears with an `Archived` badge. Data actually changed (`isActive = false`).
- **Reactivate Aya Mansour** from the Archived tab: clicking opens AlertDialog `Reactivate Aya Mansour?` ("Restores Aya Mansour to the active client list. All their data is kept."; Cancel / Reactivate). Confirming shows `Aya Mansour reactivated`, removes Aya from the filtered Archived view, and returns Aya to the **Active** list with an `Active` badge. Data changed (`isActive = true`).
- **Reactivate Karim Nour** (archived at first load because his package is expired): works the same way (`Karim Nour reactivated`; row leaves Archived and appears in Active with `Active` badge).
- **Query keys invalidated:** `useArchiveClient` and `useReactivateClient` both invalidate only `clientKeys.lists()` and `clientKeys.details()`. They do not invalidate `subscriptionKeys`, `toastKeys`, or `settingsKeys`. No compliance/search query exists on this page.
- **Does the click work?** Yes — the mutations work, a toast appears, the row moves and the badge/status changes, and the data actually changes, **once the confirmation dialog is confirmed**. The click works and the screen shows it.
- **Then why did the owner see "do nothing"? Likely toast overlay interception — under investigation.** On first app open, `syncCoachNotifications` creates 5 toast popups (fixed bottom-right, `right-4 bottom-4`, `max-w-sm`, `max-h-96`). At 1280×720 the toast stack spans x≈896–1248, starting at y≈320; the Clients-table Actions buttons sit at x=1204–1240, starting y≈269. `document.elementFromPoint` at the button centres showed:
  - Aya's archive button (y=287) is hit by its own button;
  - Omar's archive (y=344), Lina's (y=401), Tarek's (y=458) and Hany's (y=515) hit toast controls (`Close notification`, `Don't show again`, toast `DIV`);
  - Archived rows: Karim's Reactivate (y=287) is hit by its own button, but Sarah's and Dina's Reactivate hit toast controls.
  - A normal Playwright `.click()` on `Archive Hany Farouk` and `Reactivate Dina Adel` timed out — the toast overlay intercepted the click. The same overlap covered the Client Page section tabs `Plans` and `Notes` at y≈551.
  - So a real click while popups are open can land on a toast control (or be swallowed), leaving the client unchanged and looking like the button is broken. No fix is approved yet.

**B. Deleted plan and Check-ins.**

Observed with popups dismissed first at 1280×720:

1. **Aya Mansour → Check-ins tab before deleting** (URL `/clients/283d2513-4bd7-559c-a204-1e607d6b1bd9`; the section control is a segmented group, not ARIA tabs): plans with check-ins are **Cutting Nutrition** (1 check-in: 2026-12-16, 3 items changed) and **Full Body Foundation** (3 check-ins: 2026-12-12, 2026-12-05, 2026-11-28; first shows 1 item changed, second 2, third none). Total 4 check-ins for Aya.
2. **Plans tab:** cards for Cutting Nutrition, Full Body Foundation, Old Strength Plan (plus compliance cards Workout compliance and Nutrition compliance). Clicking delete on **Full Body Foundation** opens AlertDialog `Delete Full Body Foundation?`; confirming shows toast `Full Body Foundation deleted` and the plan leaves the Plans tab.
3. **Back to the Check-ins tab without reload:** a single **`Deleted plan`** heading appears, containing the 3 orphaned Full Body Foundation check-ins. Each card has the **`(deleted)`** badge (3 badges total; 1 heading). Changed counts come from the log entries (`1 item changed`, `2 items changed`, none) and copy says "This plan was deleted. The check-in is kept, but there is no plan content to compare against." Works as designed.
4. **`/check-ins` page after deleting (same SPA session):** Aya's card reads `Aya Mansour | Submitted | Submitted 2026-12-16 | 6 items changed` (6 = 3 Cutting Nutrition + 3 from the deleted Full Body Foundation). Opening the review modal lists groups `Workout` (3 check-ins, 3 changes) and `Nutrition` (1 check-in, 3 changes) — grouped by plan type, with no `Deleted plan` fallback heading. Expanding `Workout` shows the 3 `(deleted)` badges and the deleted-plan message on each card. The badge only appears after expanding the group (it is not on the collapsed group button or the client card itself); by design the inbox/modal group deleted-plan check-ins by plan type.
5. **Does `useDeletePlan` invalidate the check-in queries?** **No.** It invalidates `planKeys.templates(coachId)`, `planKeys.forClient(clientId ?? '')`, `planKeys.forCoach(coachId)`, `planKeys.detail(planId)` and `progressKeys.all`; it does not invalidate `checkInKeys`. The UI still updates because the check-ins themselves did not change; their deleted look is derived from the plans lists (`usePlansForClient`, `usePlansForCoach`), and those plan keys are fresh. No stale check-in UI was observed in this flow.
6. **Deleting a plan with no check-ins** (Tarek Zaki → `Recovery Cardio`): Plans tab becomes empty, toast `Recovery Cardio deleted`; Check-ins tab still shows `No check-ins logged for this client yet.` and **no** `Deleted plan` heading. Correct — there are no check-ins to keep.
7. **Hard reload resets in-memory data:** reloading `/clients` restored `Full Body Foundation` on Aya's Plans tab and its check-ins (fixtures reseed on load). This is expected v1 behaviour.
8. **What the owner most likely did differently:** deleted the **template** "Full Body Foundation" in Plan Builder (`/plan-builder`) — it has the same title, and a template and an assigned copy share the name. The template delete dialog says "Deletes this plan. Client plans assigned from it are copies and are not affected." Deleting the template removes only the template; Aya's assigned Full Body Foundation and its check-ins stay unchanged (0 `(deleted)` badges). Other possibilities: looked at a plan with no check-ins, or reloaded before checking (which reseeds the fixtures). Deleting the **assigned** plan on Aya's page follows the expected flow above.
9. **Edge-case wording now accepted:** the Client Page Check-ins tab intentionally uses one `Deleted plan` heading; only the inbox and review modal group deleted-plan check-ins by plan type.

#### Doc changes in this task

- `AGENTS.md` §3: added **KISS and refactoring** subsection — KISS (simplest solution meeting `SPEC.md`; no abstractions/props/options/config for non-existent needs; extract only on second real duplication), KISS/DRY conflict (ask owner; prefer version a new reader understands fastest), refactor rule (separate commit with no behaviour change; gates pass before and after; never mix refactor with feature or fix); DRY wording aligned to allow extraction on the second real duplication.
- `SPEC.md`: §3.2 Clients-list search pending 9.2; reactivation edge case; Clients-page Archive/Reactivate button behaviour **under investigation**; §3.6 cadence copy in UI + direct test in 9.5; Client Page Check-ins tab single `Deleted plan` heading and only inbox/modal group by plan type; §3.9 Clients-list narrowing pending 9.2; §3.11 overdue-plan toasts still fire for archived clients and revisit with Client renewal flow; §3.12b Client renewal flow proposal with concrete reuse check (no new data-access function needed); §7 roadmap order/9.2 pending note, 9.5 per-screen error states + cadence copy, 9.7 added tests (DST timezone pin, carbs/fat whole-number messages, non-image/oversized profile photo, `90day` compliance window), known compliance cadence issue expanded (timestamp filtering drops check-ins before matching; first week/month counts in full; card appears for inactive plans while rates use only active plan); §7 Release 2 / backlog wording for docs.
- `README.md`: status block hash `dd77fe6` + 2026-12-19; Clients row search wording pending 9.2; data-access diagram now 10 modules / 53 typed functions; `check-ins` module cadence line clarifies `checkInCadence.ts` unused and cadence copy lands in 9.5; Live demo section (Vercel static site at https://ares-coaching-dashboard.vercel.app/, deployed from `develop` for now until merge to `main`); "No deployment" removed and "No CI" kept; stale "toast stack cannot cover actions" corrected to overlay overlap under investigation at 1280×720; new limitations for open issues/Client renewal flow, settings, data functions without UI, deferred compliance rules; expanded known compliance cadence note; Milestone 9 roadmap row expanded to 9.1–9.10 (Arabic/RTL as 9.9, release as 9.10) and proposed Client renewal flow before 9.1.
- `ENGINEERING_NOTES.md`: status block hash/date; "no production environment" updated to mention Vercel demo (not assessed) and no `main` environment; data layer counts 10 modules / 53 functions; `checkInGroups` active module, `checkInCadence.ts` unused (no imports/tests) with cadence copy in 9.5; error-handling note about in-memory fixture references vs copy-on-read kept consistent; §10 edge-case table rows 17 (expired-package reactivation) and 18 (Archive/Reactivate apparent no-op due to toast overlay under investigation); testing updates — three `/settings` E2E flows, 16 E2E total, `compliancePeriods.ts` added to data-access contract references.
- `PROJECT_CONTEXT.md`: header baseline tag `claude-sync-2026-12-17` → `dd77fe6`; §0 split 9.1–9.10 with Arabic/RTL as 9.9 and Release 9.10, search/activity UI milestones 9.2/9.1, CI Milestone 9.8, Client renewal flow proposed before 9.1; §3.1 Clients search pending 9.2 + under-investigation note; §3.2 reactivation edge case + Client renewal flow proposal + reuse check (no new function needed); §3.6 overdue toasts for archived clients confirmed 2026-12-19 + revisit with renewal flow; §3.7 Client Page Check-ins tab accepted single `Deleted plan` heading, inbox/modal only group by plan type; cadence copy decision for 9.5; §3.8 search pending 9.2, duplicate activity-log bullet removed; §3.9–§3.12 coach-level custom tags shipped in T2 (not "becomes a data-layer entity"), Zustand stores list corrected (only `uiStore`, `actionToastStore`; `tagStore`/`toastStore` removed), Supabase not in v1 stack (added Release 2), stale CI placement (9.8), deferred Client renewal flow row added; §7 M8 E2E count corrected to three flows, dated 2026-12-08 decision annotated as partly superseded (9.1–9.10); known compliance cadence issue expanded (timestamp filtering, leading period widening, inactive-plan card).
- `REPO_STATE.md`: rewritten in cumulative format; old Task-log blocks removed per Step 1.3; this block added.

#### Decisions recorded (owner, 2026-12-19)

1. **Reactivation edge case accepted and recorded:** manual Reactivate sets only `Client.isActive = true`; package stays inactive/expired (package card still shows Expired / Renew package). Proposed **Client renewal flow** before 9.1 (not built): expired-package Reactivate confirms last offer (title, price, duration, new expiry) and renews; no previous offer → offer list; hand-archived valid package → plain reactivate; Renew package opens offer list + Renew manually custom date. **Reuse check:** no new data-access function needed — offer-based uses `assignSubscriptionOfferToClient`; manual date uses `renewClientPackage` (leaves `startDate` and copied offer link unchanged); last offer looked up by `ClientPackage.subscriptionOfferId` through `getSubscriptionOffers(coachId)`; a deleted offer (only title kept) falls back to the offer list.
2. **Clients-page Archive/Reactivate button behaviour:** marked **under investigation** until Step 2A answer; Step 2A now shows buttons work once confirmed, likely overlay interception at 1280×720; no fix approved.
3. **Cadence copy:** daily/weekly/monthly meanings from `SPEC.md` §3.6 shown in UI (plan card or review modal header) with a direct test in **9.5**.
4. **Client Page Check-ins tab:** single `Deleted plan` heading accepted; `SPEC.md` §3.6 changed so only inbox and review modal group deleted-plan check-ins by plan type.
5. **Per-screen query error states:** stay in **9.5**; global error toast stays as safety net.
6. **9.7 additions:** pin timezone in daylight-saving streak tests (CI runs UTC), tests for carbs and fat whole-number messages, test rejecting non-image or oversized profile photo, test for `90day` compliance window.
7. **Clients-list search narrowing:** to name, phone and email only in **9.2**; docs say "pending 9.2" until then.
8. **Overdue-plan toasts still fire for archived clients** (earlier decision, confirmed 2026-12-19); revisit with the Client renewal flow.
9. **Compliance known issue expanded:** window drops check-ins by timestamp before matching them to periods (weekly plan in 7-day window shows 0 of 2 even with a check-in six days ago); first week/month counts in full; card appears for inactive plans while rates use only the active plan; no code change before Milestone 9 review.
10. **Docs updates:** fixed all stale lines from Q5 and added the Live demo deployment section (Vercel static site, `develop` branch for now until merge to `main`, this will change).

#### Tests added

None (docs and read-only reproduction only). Existing gates re-run and green (see §8).

#### Deviations from the plan / notes

- **Status block hash:** the five docs now point at `dd77fe6` (current HEAD), because the new docs commit hash does not exist until the commit is approved and created. If the owner wants the status block to name the docs commit itself, that can only be a follow-up edit after committing (a commit cannot contain its own hash).
- **Tag step:** the annotated tag `claude-sync-2026-12-17` was already created on `dd77fe6`; no extra tags were created. Old Task-log blocks were removed in this same uncommitted docs change as instructed by Step 1.3.
- **Step 2 read-only:** Playwright scripts ran from the temp folder (`C:\Users\PC\AppData\Local\Temp\opencode`) against the running dev server; no project file was modified by those scripts. A dev server is still running on `http://localhost:5173`.
- **No source changes:** exactly as required — no code fix was made for either reproduction, the renewal flow, compliance cadence, or toast overlap.

#### Quality gates (this task, 2026-12-19)

See §8.

---

### Milestone 9.1 — Activity log — 2026-12-19

**Task in plain words.** Make the per-client Activity log real. Every data-layer mutation that changes a client's record now writes a readable entry inside `src/data/*.ts`; the Client Page Overview tab ends with a newest-first Activity section showing the latest 5 entries (with Show all / Show latest 5) and `No activity yet.` when empty. Failed or no-change mutations and Plan Builder template operations write nothing.

**Commits.** None yet — two commits are proposed and await approval (see §4 and §10). Branch `feature/9-1-activity-log` exists locally only (no upstream).

**Files changed (uncommitted):**

- Data layer: `src/data/activityLog.ts` (`recordActivity` + stable newest-first `getActivityLog`), `clients.ts`, `plans.ts`, `checkIns.ts`, `progress.ts`, `subscriptions.ts`.
- Hooks: 20 feature hooks invalidate `activityLogKeys` on success (check-ins ×3, clients ×5, notifications ×1, plan-builder ×1, plans ×2, progress ×6, subscriptions ×2).
- UI: `src/features/clients/components/ClientActivitySection.tsx` (new), `useActivityLog.ts` (new), `ClientOverviewSection.tsx`.
- Tests: `tests/unit/data/activityLog.test.ts`, new `tests/unit/features/clients/activityLogInvalidation.test.tsx`, `tests/integration/clientPage.test.tsx`, `tests/e2e/clientsPage.spec.ts`.
- Docs: `SPEC.md`, `PROJECT_CONTEXT.md`, `README.md`, `ENGINEERING_NOTES.md`, `REPO_STATE.md` (the two later also carry the still-uncommitted prompt-7 docs edits).

**Tests added.** 48 new unit/integration tests (380 → 428, 47 files): every logged event and its no-op guard in `activityLog.test.ts`, hook invalidation coverage in `activityLogInvalidation.test.tsx`, and Client Page Overview integration coverage for latest-5, Show all / Show latest 5, empty state and refresh after saving a coach note. One new E2E flow in `clientsPage.spec.ts` ("coach sees new client activity on the Client Page Overview"); it is red until 9.2 because of the toast overlay.

**Doc changes in this task.**

- `SPEC.md`: §3.3 Overview now ends with Activity log (latest 5, Show all / Show latest 5); §3.11 records the toast-stack bell moved to 9.2 (hidden by default) and the two known E2E failures; §3.14 rewritten with the 9.1 location, writer location, exact logged-event wording, what is not logged, fixture-wording follow-up and stable newest-first ordering; §4.2 `getActivityLog` comment; Deferred list adds the scrollable activity panel with infinite loading and fixture wording normalisation; §7 marks 9.1 done, 9.5 bell moved to 9.2, 9.7 note, known E2E failures.
- `PROJECT_CONTEXT.md`: header updated for 9.1; §0 activity log UI now done, toast bell moved to 9.2, Milestone 9 9.1 done / 9.2 next; §3.1 Overview activity log built; §3.8 writer details and owner Q1–Q4 answers; §3.12 adds scroll box, fixture wording and 9.2 bell rows; §4 roadmap 9.1 done, 9.2 next; §7 adds the 9.1 decisions paragraph and notes the accepted E2E failures.
- `README.md`: status block and gate counts; Client page feature row mentions Activity log; module note says activity log is surfaced (search still data-only); Testing counts 428/47 and E2E 15/17 with the two known failures; Limitations note the 9.2 bell fix, deferred scroll box and fixture wording; Milestone 9 row updated.
- `ENGINEERING_NOTES.md`: status block; summary table notes 2 known E2E failures; §10 edge cases rows 18–19 (toast overlay, 9.1 E2E failure accepted until 9.2); §11 breadth 428 tests, E2E history and current 15/17, assessment, testing backlog and prioritised roadmap row, closing AI-assisted note.
- `REPO_STATE.md`: cumulative handover updated and this block appended; prompt-7 block kept.

**Decisions recorded.** Owner answers 2026-12-19: (Q1) expiry sweep logs `Client archived`; (Q2) Plan Builder templates not logged; (Q3) `updateCheckInItemCoachNote` logged with added/updated/cleared wording and deleted-plan/item fallbacks; (Q4) seeded fixture activity wording stays unchanged for now with a later docs/cleanup follow-up. Code choices: bare `return` in `getEntryItemName`, `const database = getDatabase()` readability, reverse-before-stable-sort for same-timestamp ordering, latest-5 cap in the Activity section for now, scroll box with infinite loading deferred. Toast panel bell moved to 9.2 (hidden by default). Owner accepted the two E2E failures for now.

**Deviations / notes.** Owner asked for bare `return` instead of `return undefined` in `getEntryItemName`, the latest-N cap in `ClientActivitySection`, and the scroll box recorded as a future item — all applied. A temporary baseline worktree removal damaged `node_modules` during E2E baseline checking; repaired with `pnpm install --frozen-lockfile --offline`, lockfile unchanged, fast gates re-run clean. E2E baseline on `dd77fe6` confirmed `planBuilder.spec.ts` was already failing before this task.

**Quality gates (9.1, 2026-12-19).**

| Gate             | Command              | Result                                                        |
| ---------------- | -------------------- | ------------------------------------------------------------- |
| Lint             | `oxlint`             | **0 warnings, 0 errors**                                      |
| Format           | `prettier --check .` | **clean**                                                     |
| Types            | `tsc -b --noEmit`    | **0 errors**                                                  |
| Unit/integration | `vitest run`         | **428 passed / 428**, 47 files                                |
| E2E              | `playwright test`    | **15 passed / 17**, 2 failed (accepted for now; fixed in 9.2) |

Build (`pnpm build`): **ok** — JS 1,220.86 kB (357.63 kB gzip), CSS 60.64 kB (10.33 kB gzip). E2E failures: `planBuilder.spec.ts:4` (pre-existing on `dd77fe6`) and `clientsPage.spec.ts:36` (new) — both caused by the always-visible toast stack at 1280×720 intercepting clicks on the Client Page tabs/header.

---

## 4. Commits since baseline (`claude-sync-2026-12-17..HEAD`)

No commits yet: `HEAD` equals the baseline tag commit `dd77fe6`.

Proposed after owner approval (not created yet):

1. `feat(activity-log): record activity in data mutations and show it on client Overview`
   - Exact files: `src/data/activityLog.ts`, `src/data/checkIns.ts`, `src/data/clients.ts`, `src/data/plans.ts`, `src/data/progress.ts`, `src/data/subscriptions.ts`, the 20 modified feature hook files (`src/features/check-ins/hooks/useMarkCheckInReviewed.ts`, `useMarkClientCheckInsReviewed.ts`, `useUpdateCheckInItemCoachNote.ts`; `src/features/clients/hooks/useArchiveClient.ts`, `useCreateClient.ts`, `useReactivateClient.ts`, `useUpdateClientNotes.ts`, `useUpdateClientTags.ts`; `src/features/notifications/hooks/useSyncCoachNotifications.ts`; `src/features/plan-builder/hooks/useAssignPlanToClient.ts`; `src/features/plans/hooks/useDeletePlan.ts`, `useUpdatePlan.ts`; `src/features/progress/hooks/useAddBodyMeasurement.ts`, `useAddProgressPhoto.ts`, `useDeleteBodyMeasurement.ts`, `useDeleteProgressPhoto.ts`, `useUpdateBodyMeasurement.ts`, `useUpdateProgressPhoto.ts`; `src/features/subscriptions/hooks/useAssignSubscriptionOffer.ts`, `useRenewClientPackage.ts`), `src/features/clients/components/ClientOverviewSection.tsx`, new `src/features/clients/components/ClientActivitySection.tsx`, new `src/features/clients/hooks/useActivityLog.ts`, and tests `tests/unit/data/activityLog.test.ts`, new `tests/unit/features/clients/activityLogInvalidation.test.tsx`, `tests/integration/clientPage.test.tsx`, `tests/e2e/clientsPage.spec.ts`.
2. `docs: sync prompt 7 and 9.1 activity log docs and handover`
   - Exact files: `SPEC.md`, `AGENTS.md`, `PROJECT_CONTEXT.md`, `README.md`, `ENGINEERING_NOTES.md`, `REPO_STATE.md` (carries the earlier uncommitted prompt-7 docs edits plus the 9.1 updates).

No push and no merge until the owner explicitly approves.

---

## 5. Files changed since baseline

**Committed since `claude-sync-2026-12-17`:** none.

**Uncommitted:** 30 modified source/test files + 3 new source/test files + 6 modified docs files (36 tracked files changed, plus 3 untracked). Run `git diff --stat` and `git status --short` for the final counts after formatting.

---

## 6. Doc changes since baseline (by document and section, old → new)

| Document               | Sections changed                                                                                                                                          | Old → new in one sentence                                                                                                                                                                                                                                                                                                                                                                                                     |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AGENTS.md`            | §3 Software Design Principles                                                                                                                             | No KISS/refactor rules → added KISS, KISS/DRY conflict ("ask owner; prefer the version a new reader understands fastest") and separate-refactor-commit rule; DRY wording now extracts on the second real duplication.                                                                                                                                                                                                         |
| `SPEC.md`              | §3.2, §3.3, §3.6, §3.9, §3.11, §3.12b, §3.14, §4.2, §5, §7 roadmaps/backlog/known issue/Deferred list                                                     | Clients search pending 9.2; reactivation edge case; accepted single `Deleted plan` heading; cadence copy to 9.5; renewal-flow proposal; compliance known issue; 9.5/9.7 additions; **9.1 done:** Overview Activity log latest 5 + toggle, §3.14 logged events/wording/fixture follow-up/stable order, toast bell moved to 9.2 with two known E2E failures, scroll box and fixture wording deferred, §7 9.1 done / 9.2 next.   |
| `README.md`            | Status block, What it does / Features (Client page), Architecture diagram/modules, Data model, Testing, Getting started (Live demo), Limitations, Roadmap | Status `96a76de` → `dd77fe6`; added Vercel Live demo; corrected data layer to 10 modules/53 functions; search/cadence wording; "no toast overlap" corrected to known overlap; events roadmap 9.1–9.10; **9.1 done:** Client Page Activity log, `activityLog` surfaced while `search` stays data-only, unit 380→428 in 47 files, E2E 16/16 → 15/17 with 2 known failures deferred to 9.2, deferred scroll box/fixture wording. |
| `ENGINEERING_NOTES.md` | Status block, §2, §3.1, §4, §5, §10 (edge cases), §11 (testing, E2E totals/flows), §17, §18, §20, §21                                                     | Status hash/date updated; Vercel demo noted (not assessed); counts 9→10 modules, 48→53 functions; `checkInCadence` unused; edge-case rows 17–19; settings E2E flows 2→3; **9.1:** status gates 428/428 and E2E 15/17 (2 known failures accepted until 9.2), edge cases 18–19, testing breadth 428/47, E2E current total 15/17, activity-log E2E noted, summary row and §21 counts updated.                                    |
| `PROJECT_CONTEXT.md`   | Header, §0 changed table, §3.1–§3.2, §3.6–§3.8, §3.9–§3.12, §4 roadmap, §7 decisions and remaining questions                                              | Header baseline `bd83ea1`/2026-12-08 → `dd77fe6`/2026-12-19; split 9.1–9.10; search pending 9.2; **9.1 done:** Activity log UI/Overview, writer details, owner Q1–Q4 answers, toast bell moved to 9.2, scroll box/fixture wording deferred, accepted E2E failures, 9.1 decisions paragraph added.                                                                                                                             |
| `REPO_STATE.md`        | All                                                                                                                                                       | Cumulative handover updated: prompt-7 block kept, 9.1 block appended, header/working tree/commits/files/docs/decisions/gates/copies/open questions refreshed.                                                                                                                                                                                                                                                                 |

---

## 7. Decisions recorded since baseline

- **Prompt-7 decisions (2026-12-19):** expired-package reactivation edge case and Client renewal flow proposal (no new data-access function); Clients-page Archive/Reactivate overlay reproduction; cadence copy in 9.5; single `Deleted plan` heading; per-screen error states in 9.5; 9.7 test additions; Clients-list search narrowing in 9.2; overdue-plan toasts for archived clients stay; expanded compliance cadence known issue; Vercel deployment section.
- **9.1 decisions (2026-12-19):** expiry sweep logs `Client archived`; Plan Builder templates not logged; `updateCheckInItemCoachNote` logged with added/updated/cleared wording and fallbacks; seeded fixture activity wording unchanged for now (follow-up); `getEntryItemName` uses bare `return`; `getActivityLog` stable newest-first via reverse-before-sort; Activity list shows latest 5 with Show all / Show latest 5 for now, scroll box with infinite loading deferred; toast panel bell moved from 9.5 to **9.2**, hidden by default; owner accepted the two E2E failures until 9.2.

Earlier retained decisions (2026-12-08 through 2026-12-17) remain recorded in `PROJECT_CONTEXT.md` §7 and previous handovers.

---

## 8. Quality gate table (9.1, 2026-12-19)

| Gate             | Command                               | Result                                                        |
| ---------------- | ------------------------------------- | ------------------------------------------------------------- |
| Lint             | `pnpm exec oxlint`                    | **0 warnings, 0 errors**                                      |
| Format           | `pnpm exec prettier --check .`        | **clean** — all matched files use Prettier code style         |
| Types            | `pnpm typecheck` (`tsc -b --noEmit`)  | **0 errors**                                                  |
| Unit/integration | `pnpm test` (Vitest)                  | **428 passed / 428**, 47 files, 0 failed                      |
| E2E              | `pnpm test:e2e` (Playwright Chromium) | **15 passed / 17**, 2 failed (accepted for now; fixed in 9.2) |

Build (`pnpm build`): **ok** — JS `index-*.js` 1,220.86 kB (357.63 kB gzip), CSS 60.64 kB (10.33 kB gzip). E2E failures: `planBuilder.spec.ts:4` (pre-existing on `dd77fe6`) and `clientsPage.spec.ts:36` (new) — both toast-overlay interception of Client Page tabs/header at 1280×720. Vitest prints harmless jsdom `Window's scrollTo() method` notices. `pnpm lint:tailwind` stays supplementary (not a sixth gate).

---

## 9. Project copies to refresh

Replace all six living docs in the Claude Project copy set with the committed versions after approval:

- `AGENTS.md` — KISS/refactoring/DRY wording.
- `SPEC.md` — prompt-7 items plus 9.1 Activity log §3.14, §3.3, §3.11 bell/known failures, Deferred list, roadmap.
- `README.md` — prompt-7 items plus 9.1 feature/testing/limitations/status.
- `ENGINEERING_NOTES.md` — prompt-7 counts/edge cases plus 9.1 counts, E2E 15/17 known failures, testing notes.
- `PROJECT_CONTEXT.md` — prompt-7 header/decisions plus 9.1 done, owner answers, deferred items.
- `REPO_STATE.md` — this cumulative handover.

---

## 10. Open questions

1. **Commit approval for 9.1:** approve the two single-line commits in §4 on `feature/9-1-activity-log`? The docs commit combines the earlier uncommitted prompt-7 docs edits and the 9.1 doc updates; say if you want them split with hunk staging instead.
2. **Push / merge approval:** no push or merge has happened. `feature/9-1-activity-log` has no upstream yet; after commit approval, do you approve `git push -u origin feature/9-1-activity-log`, then merging `--no-ff` into `develop` and pushing `develop`? (AGENTS §5 requires an explicit go-ahead for push and merge.)
3. **Two known E2E failures:** accepted for now; they will be fixed in **9.2** by the header bell button and hidden-by-default toast stack. Confirm 9.2 proceeds with that fix.
4. **Status block hash (`dd77fe6`):** docs state the current HEAD; the status blocks can be refreshed in a small follow-up after commits exist if desired.
5. **Earlier prompt-7 open questions 3–7 remain open:** Client renewal flow approval; Archive/Reactivate overlap fix scope beyond the 9.2 bell; deleted-plan template-vs-assigned copy changes; per-screen error states (9.5) and compliance cadence known issue (no code change approved); `useDeletePlan` `checkInKeys` invalidation question.
