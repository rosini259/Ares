# REPO_STATE.md — handover

## 1. Header

- **Generated:** 2026-12-04
- **HEAD:** `21806ec` — `docs: refresh test counts and gate table after the new coverage`, with this handover commit on top (tagged `claude-sync-2026-12-04`).
- **Branch:** `feature/milestone-7-subscriptions-notifications`
- **Baseline tag:** `claude-sync-2026-12-04` → the tip commit carrying this handover, created 2026-12-04.
- **Previous baselines:** `claude-sync-2026-11-30-3` → `cd6c1eb`; `claude-sync-2026-11-30-2` → `1331bf5`; `claude-sync-2026-11-30` → `d5e2597`
- **Audited predecessor:** `f92b27d`
- **Scope:** the Milestone 7 code and tests, committed as ten focused commits after the documentation commit, followed by this handover commit and the `claude-sync-2026-12-04` tag.

## 2. Working tree

`git status --short` — clean after the handover commit; every Milestone 7 change and the documentation refresh are committed.

- **UI:** new shared `FilterChipGroup`, `.filter-chip*` and `.card-interactive` styles, `CheckInInbox` switched to the card class.
- **Notifications:** `ToastHost` driven by data hooks, `NotificationItem`, the three notification hooks, the Notifications page, `formatElapsed` and its tests.
- **Subscriptions:** offer and package types, data functions, seed offers, `subscriptionKeys.offers`, the `subscriptions` page key, its generated route, the sidebar entry and badge, seven components and nine hooks, the route, the client package card, the `Switch` primitive and the shared offer schema.
- **Clients:** tag editing from the table and the info card, plus the streak/compliance comment in `checkInStats`.
- **Forms and Home:** submit disabled until a form changes (`NewClientForm`, `AssignPlanDialog`, `NewPlanDialog`, `EditPlanDialog`), and the Home metrics.
- **Follow-up review fixes:** `FilterChip` replaced by the options-driven `FilterChipGroup`, `handleSubmit(...)()` replaced by `trigger`/`getValues` in both plan dialogs, `useMemo` removed from `AssignOfferDialog`, the offer schema moved to `src/lib/validation/subscription.ts`, and every remaining native checkbox replaced by the `Switch` primitive. The unused `FormSubmitButton.tsx` and `useHasChanges.ts` were deleted, along with `src/hooks/`.
- **Tests added:** `tests/unit/data/subscriptions.test.ts` (extended), `tests/integration/subscriptionsPage.test.tsx`, `tests/integration/notificationsPage.test.tsx`, `tests/unit/lib/formatElapsed.test.ts`.

## 3. Commits since baseline

`git log --oneline claude-sync-2026-11-30-3..HEAD` — twelve commits, eleven of them in this task:

```
docs: refresh the handover and status blocks after the milestone commits   (this commit, tagged claude-sync-2026-12-04)
21806ec docs: refresh test counts and gate table after the new coverage
c342303 test(notifications): cover the notifications page
e430fc5 test(subscriptions): cover offers, assignment and package renewal
e73ca01 feat(home): show revenue, active clients and pending check-ins
d3d7302 feat(progress): replace the share-note checkboxes with switches
0a6b91d feat(forms): disable submit until a form changes
c0b959d feat(clients): edit tags from the client list and info card
9b83f63 feat(subscriptions): add coach offers, client packages and assignment
f4afea5 feat(notifications): drive toasts from the data layer and build the notifications page
0de6822 feat(ui): add shared filter chip group and card interaction styles
f4e3711 docs: add README, engineering notes and handover files, sync SPEC, AGENTS and PROJECT_CONTEXT
```

## 4. Files changed since baseline

`git diff --stat claude-sync-2026-11-30-3..21806ec` — 66 files, 5,347 insertions, 227 deletions. The handover commit on top only rewrites the four documentation files.

Uncommitted: none after the handover commit.

## 5. Doc changes since baseline

### `SPEC.md`

- **§4.2 Clients:** replaced the "custom tag signatures are fixed in the cleanup task plan" placeholder with the final contract — `createClient` and `updateClientTags` register unknown tags, `getCustomTags(coachId): string[]`, the `getAllTags` merge order and case-insensitive dedupe, and the internal `registerCustomTags` validation rules. No new query key; reads use `clientKeys.tags(coachId)`.
- **§1 copy:** "fitness/life/business coaches" narrowed to "fitness and gym coaches".

### `AGENTS.md`

- **§2 item 10:** new docs-sync quality gate pointing at §6.1.
- **§6.1:** new documentation impact matrix, the Document status block and its rules.

### `PROJECT_CONTEXT.md`

- **§0:** new row recording that `README.md` and `ENGINEERING_NOTES.md` were added as living documents on 2026-12-02.
- **§5:** new paragraph requiring the §6.1 impact check on every task, with the reason it exists (the first documentation audit went stale).
- **§6:** root-document list now includes `README.md` and `ENGINEERING_NOTES.md`; the user description is narrowed to fitness and gym coaches.

### `README.md`

- Replaced the Vite template with the project README: status block, features, four Mermaid diagrams, data model, testing, getting started, limitations and roadmap.

### `ENGINEERING_NOTES.md`

- New: 21 numbered sections, evidence tags, architecture assessment, debt register, weaknesses and an AI-assisted-development note.

### `readme-setup.md`

- New working file: the documentation audit record and the README update queue of items to add when later milestones land.

### `REPO_STATE.md` / `REPO_STATE_FOLLOWUP.md`

- `REPO_STATE.md` refreshed to this handover for 2026-12-04. `REPO_STATE_FOLLOWUP.md` kept as historical evidence (the 2026-11-27 audit) with a status note; it is deleted when T2 finishes.

### This task's documentation edits (after `f4e3711`)

- **`README.md` and `ENGINEERING_NOTES.md`:** Document status blocks now read `21806ec` instead of "`cd6c1eb` plus the uncommitted working tree"; test counts 280/283, bundle 1,200.12 kB / 352.60 kB gzip, "nine shadcn primitives".
- **`ENGINEERING_NOTES.md` §21:** "255 of 258 tests pass" → "280 of 283".
- **`readme-setup.md`:** §1 HEAD/working-tree rows and §12 HEAD moved to `21806ec`, plus the follow-up table recording the five review fixes and the switch replacement.
- **`REPO_STATE.md`:** overwritten with this handover.

## 6. Decisions recorded since baseline

- **2026-12-04 — docs commit scope:** commit the eight documentation files together in one docs commit; that earlier docs commit carried no tag.
- **2026-12-04 — tag:** the owner asked for a `claude-sync-*` tag after the milestone commits, so `claude-sync-2026-12-04` is an annotated tag on the handover commit. Older tags are untouched.
- **2026-12-04 — handover files are tracked:** `REPO_STATE.md`, `REPO_STATE_FOLLOWUP.md` and `readme-setup.md` stay in the repository instead of being gitignored; an earlier `.gitignore` change for them was reverted before it was applied or committed.
- **2026-12-04 — the chip is a group, not a chip:** the duplicated unit was the options map, so `FilterChip` became the generic `FilterChipGroup` (options, `selected`, `onToggle`, optional `trailing`) and both the Clients tag row and the Notifications type row use it.
- **2026-12-04 — every checkbox is a switch:** the offer dialog and the two progress dialogs now use the new Radix `Switch` primitive instead of native checkboxes.
- **2026-12-04 — shared offer schema:** `subscriptionOfferSchema`, its inferred values type and its defaults live in `src/lib/validation/subscription.ts`, used by both offer dialogs and the shared fields component.
- No new product decisions. The T4 rule and the established-patterns section are inside the baseline commit; the three T3 questions are still open (section 9).

## 7. Quality gate table

| Gate               | Command                              | Result                                                         |
| ------------------ | ------------------------------------ | -------------------------------------------------------------- |
| Lint               | `pnpm lint` (oxlint)                 | **0 warnings, 0 errors**                                       |
| Format             | `pnpm exec prettier --check .`       | **clean**                                                      |
| Types              | `pnpm typecheck` (`tsc -b --noEmit`) | **0 errors**                                                   |
| Unit / integration | `pnpm test` (vitest run)             | **34 files, 280 passed, 3 failed** (283 total; run 2026-12-04) |
| Build              | `pnpm build`                         | **ok — 1,200.12 kB / 352.60 kB gzip**                          |
| E2E                | `pnpm test:e2e` (playwright)         | **1 passed, 3 failed** (4 total)                               |

The unit failures are date rot, not regressions: `planSchema.test.ts` and `planBuilder.test.tsx` hardcode a checkpoint date of `2026-12-01`, which the schema now treats as past. Two consecutive runs on 2026-12-04 reported 3 failures (2 files) and 4 failures (3 files), so the failing set varies between runs. T1 replaces the hardcoded dates.

The 3 E2E failures are the same pre-existing ones, unchanged by these commits: `appShell` (strict-mode "Clients" link), `clientsPage` and `planBuilder` (toast stack covering the page action). T1 fixes both causes.

## 8. Project copies to refresh

- `SPEC.md`, `AGENTS.md`, `PROJECT_CONTEXT.md`, `README.md`, `ENGINEERING_NOTES.md`

(`REPO_STATE.md` and `readme-setup.md` are working files that stay in the repository.)

## 9. Open questions

The three T3 decisions still need owner confirmation (details and recommendations in Appendix E, section "Questions"), plus one test-hygiene question:

1. **Changed item validity:** allow `status: 'changed'` with at least one actual **or** a non-empty note (recommended), so the Zod rule matches SPEC §3.6 ("notes on an item are treated as a change").
2. **Date rules:** block future dates and dates before the client's start date; allow a second check-in for the same plan on the same date (recommended).
3. **Plan with no items:** keep it selectable, show a clear message and disable submit (recommended).
4. **Date-sensitive unit tests:** replace the hardcoded `2026-12-01` checkpoint dates with relative dates and a fake clock where the exact value matters (recommended, scheduled for T1).

The earlier `readme-setup.md` formatting question is closed: the file is Prettier-clean and is committed with the docs.

---

## Appendix A — Font verification

| Package                           | Version | Axis           | Latin woff2 shipped |
| --------------------------------- | ------- | -------------- | ------------------- |
| `@fontsource-variable/montserrat` | 5.3.0   | `wght` 100–900 | 37,956 B (37.1 KB)  |
| `@fontsource-variable/cabin`      | 5.3.0   | `wght` 400–700 | 28,320 B (27.7 KB)  |

Only the two Latin files are fetched at runtime (~64.8 KB); the other subsets are declared with `unicode-range` and never requested. Family names are `Montserrat Variable` and `Cabin Variable`. Import at the top of `globals.css`, after the Tailwind imports; update `--font-heading`/`--font-sans` with the system fallback; verify with `pnpm build` that only the two woff2 files appear.

## Appendix B — T1 plan (finish Milestone 7, current branch)

**Objective:** green 4/4 E2E, correct compliance invalidation, complete M7 coverage, M7 work committed in logical commits.

**RADIO:** SPEC §3.10–§3.12b; AGENTS §2 item 8 (E2E stop rule, scoped locators), §3 (invalidation), §5 (commit approval); owner toast-cap decision.

**Implementation plan**

1. **Toast stack (app side).** `ToastHost.tsx`: `max-h-96 overflow-y-auto` on the stack, `pointer-events-none` container, `pointer-events-auto` per toast; extract `.toast-stack` if the class string passes ~20 tokens. Keep the 5-toast cap.
2. **Sidebar-scoped locators.** Every E2E navigation click targets the sidebar landmark, never a page-wide role query.
3. **Compliance invalidation.** Add `progressKeys.compliance(...)` (or `progressKeys.all`) invalidation to `useDeletePlan`, `useAssignPlanToClient`, `useUpdatePlan`; audit every other plan mutation.
4. **Tests.** Offer CRUD + assign + archive at data level; assign-offer and auto-archive hooks; Subscriptions page integration; Notifications page integration (all toasts, OR chips, navigation, Message, dismiss); two E2E specs.
5. **Commit plan (approval required):**
   - `feat(notifications): add toast stack, notification item and hooks`
   - `feat(subscriptions): add offer CRUD, assignment and package renewal`
   - `feat(clients): add tag editing and shared form controls`
   - `feat(home): show dashboard metrics`
   - `fix(notifications): keep the toast stack clear of page actions`
   - `fix(plans): invalidate compliance on plan mutations`
   - `test(subscriptions): cover offers, assignment and archive`
   - `test(notifications): cover page filters and navigation`
   - `test(e2e): scope sidebar locators and cover subscriptions/notifications`

**Review checklist:** 4/4 E2E; landmark-scoped locators; compliance invalidated by every plan mutation; new tests fail before fixes; five gates clean; no arbitrary values; no `any`; no inline disables.

## Appendix C — T2 plan (rule-compliance cleanup, after T1)

**Objective:** close every AGENTS rule break and load the fonts, without behavior change.

**RADIO:** AGENTS §3–§5, §10; SPEC §3.2 (coach-level tags), §4.2 (tag contract), §6 (tokens + fonts); owner font decision.

### 1. Fonts

Install `@fontsource-variable/montserrat` and `@fontsource-variable/cabin`, import them in `globals.css`, set `--font-heading`/`--font-sans` to the `* Variable` names with the system fallback, run `pnpm build`, confirm only the two Latin woff2 files ship (~65 KB) and no external request is made.

### 2. Tag migration — final contract (SPEC §4.2)

**Storage.** The fixture database gains `customTags: { coachId: string; tag: string }[]` (implementation detail, not a new SPEC entity). Seeded empty; coach-scoped; reset on reload in v1, Supabase in v2.

**Functions in `src/data/clients.ts`**

| Function             | Signature                                                                  | Returns                  | Rules                                                       |
| -------------------- | -------------------------------------------------------------------------- | ------------------------ | ----------------------------------------------------------- |
| `getCustomTags`      | `(coachId: string) => string[]`                                            | coach's custom tags      | registration order                                          |
| `getAllTags`         | `(coachId: string) => string[]`                                            | merged list              | see merge order below                                       |
| `updateClientTags`   | `(clientId: string, tags: string[]) => Result<Client, 'client_not_found'>` | typed result             | normalises the stored tags, then calls `registerCustomTags` |
| `createClient`       | unchanged signature                                                        | `Client`                 | calls `registerCustomTags` with `data.tags`                 |
| `registerCustomTags` | `(coachId: string, tags: string[]) => string[]`                            | tags actually registered | **internal, not exported**                                  |

**`registerCustomTags` validation**

- Trim every tag; drop empty or whitespace-only tags (no error — a save must not fail because of a blank tag).
- Case-insensitive duplicate check against `PRESET_TAGS` and the coach's existing custom tags; skip silently (already known).
- Case-insensitive dedupe inside the submitted array; first spelling wins.
- Register with the trimmed spelling as typed (case preserved).
- No throw, no error result: registration is a side effect of a save, so "already known" is success.

**`updateClientTags` normalisation.** It stores the trimmed, empty-dropped, case-insensitively deduped list on the client (same rules as registration), then registers the unknown ones.

**`getAllTags` merge order**

1. Presets in `PRESET_TAGS` order: Weight Loss, Strength, Nutrition-only, VIP, New Client.
2. Custom tags in registration order.
3. Tags in use by the coach's clients that are not already listed, in client insertion order (legacy rows that were never registered).

Dedupe is case-insensitive across all three steps; the first spelling encountered wins.

**Query keys — no new key.** `clientKeys.tags(coachId)` already exists and `useAllTags` uses it. Because `getAllTags` returns presets plus custom tags, invalidating that one key refreshes the picker after a save. A `clientKeys.customTags` key would duplicate the same cache entry and is not added.

**`EditClientTagsDialog` — one mutation.** `TagPicker`'s "+" button only stages the typed tag in the dialog's local `tags` state (it already renders `...value` in the available list, so the staged tag appears immediately). Saving calls `useUpdateClientTags` once; the data function registers the unknown tags and the hook invalidates `clientKeys.detail`, `clientKeys.lists()` and `clientKeys.tags(coachId)`. No second mutation, so cancelling the dialog never leaves an abandoned custom tag behind. `NewClientForm` gets the same behavior through `createClient`, whose hook already invalidates `clientKeys.all` (covers tags).

**Files**

- `src/data/clients.ts` — storage read/write, the two read functions and `registerCustomTags`.
- `src/data/fixtures/seed.ts` — empty `customTags` array.
- `src/features/clients/components/TagPicker.tsx` — drop `useTagStore`; "+" stages locally.
- `src/features/clients/components/EditClientTagsDialog.tsx` — unchanged flow, remove the tag-store comment.
- `src/stores/tagStore.ts` + its unit test — delete.
- `SPEC.md` §4.2 — already updated in this sync.

**Tests.** Data: empty/whitespace tag dropped; preset skipped; case-insensitive duplicate skipped; new tag registered once; `getAllTags` order and dedupe; `updateClientTags` normalises the client's list; `createClient` registers; `client_not_found` still returned. Hook/UI: save invalidates the tags key; the picker shows a newly registered tag after save; no `tagStore` import remains.

### 3. Barrel

Delete `src/features/check-ins/checkInDiff/index.ts` and import from the specific modules.

### 4. Arbitrary values

`text-[11px]` ×3 → `text-xs`; `max-h-[85vh]` ×6 → one `.dialog-scroll-body` `@apply` class; `bg-black/30` → `bg-foreground/30` or a named overlay. The 24 values inside `src/components/ui/` stay exempt.

### 5. Casts

Remove the 4 `as unknown as` casts by fixing the types.

### 6. File size — three groups

**Must split (over ~200 lines or more than one job)**

- `src/data/fixtures/seed.ts` (1,308 lines) — see the target layout below; its own commit.
- `AddProgressPhotoDialog.tsx` (273).
- `AddBodyMeasurementDialog.tsx` (272).
- `ClientCheckInModal.tsx` (251; extract the grouping/diff assembly).
- `ClientTable.tsx` (246).
- `NutritionContentForm.tsx` (217).
- `WorkoutContentForm.tsx` (210).
- `AssignOfferDialog.tsx` (203).

**Optional (150–200 lines; split only if a clean seam appears)**

- `MeasurementsSection.tsx` (195).
- `AssignPlanDialog.tsx` (190).
- `ProgressPhotosSection.tsx` (162).

**Leave as is**

- `src/data/types.ts` (228, declarations only), `src/lib/validation/plan.ts` (172), `routes/clients/index.tsx` (171), `CheckInInbox.tsx` (169), `EditPlanDialog.tsx` (169), `NewPlanDialog.tsx` (165), `PlanMetaFields.tsx` (163), `ClientNotesSection.tsx` (160), `CardioContentForm.tsx` (154).

**Seed split — target layout**

```
src/data/fixtures/
├── ids.ts                     # unchanged: deterministic UUIDs
├── index.ts                   # unchanged: singleton, getDatabase(), resetDatabase()
├── seed.ts                    # aggregator: Database, createId, seedDatabase(), PlanType
└── seed/
    ├── helpers.ts             # DAY_MS, now, nowMs, daysAgo, daysFromNow
    ├── coach.ts               # coach
    ├── clients.ts             # clients
    ├── plans.ts               # template contents + plans
    ├── checkIns.ts            # checkIns
    ├── progress.ts            # progressPhotos + bodyMeasurements
    ├── subscriptions.ts       # clientPackages + subscriptionOffers
    ├── activity.ts            # activityLogs
    └── toasts.ts              # toasts
```

- `seed.ts` stays the single module that imports the arrays and assembles `structuredClone({...})`. It is not a re-export barrel, so AGENTS §3 is respected.
- `helpers.ts` exports the shared `now`/`nowMs`, so every relative date still derives from one timestamp (splitting must not create several `new Date()` calls at import time).
- `ids.ts` is untouched; every seed row keeps its deterministic UUID.
- `fixtures/index.ts` is untouched: `getDatabase()` and `resetDatabase()` keep calling `seedDatabase()`.
- Commit on its own: `refactor(data): split seed fixtures by entity`.

### 7. Dead files

Delete `src/App.css` and `src/index.css`; delete `REPO_STATE_FOLLOWUP.md` when the task is finished.

### 8. Lint scope

Add `routeTree.gen.ts` to `.oxlintrc.json` ignores.

### 9. Comments

Remove the `ids.ts` JSDoc, the `EditClientTagsDialog.tsx` comment and the tag comment; keep the `checkInStats.ts` decision comment.

### 10. Design-system folder

Delete `docs/design-system/.gitkeep`.

### 11. Tests and gate

Custom-tag data + hook tests; tag UI tests; seed split leaves all data tests green; full five-gate run.

**Review checklist:** no `tagStore` import; tags survive a session and reset on reload; no arbitrary values outside `ui/`; no `as unknown as`; only the listed files split; no barrel; seed split keeps UUIDs, `resetDatabase()` and the single `now`; no dead CSS; fonts load from the bundle only; gate clean.

**Commit plan:** `feat(clients): store custom tags in the data layer`, `refactor(data): split seed fixtures by entity`, `refactor(styles): remove arbitrary values and load self-hosted fonts`, `refactor(check-ins): remove the diff barrel`, `chore: remove dead files and tighten lint scope`, `test(clients): cover custom tags and the tag picker`.

## Appendix D — T4 plan (Option 2: editing never changes `isActive`)

**Objective:** make `isActive` mean "live plan for this client and type" and nothing else. Editing a plan, template or assigned, never changes it. Only assignment makes a plan live.

**RADIO:** SPEC §3.5 (`isActive` rule), §4.1 (`Plan.isActive`), §4.2 (`updatePlan`, `assignPlanToClient`); PROJECT_CONTEXT §3.3; AGENTS §3 (data layer owns the rule), §7 (typed outcomes), §10 (copy semantics).

**Every place that reads `isActive` on a template — today:**

| Place                                                                     | What it does today                                                                                                              |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `src/data/plans.ts:34` (`createPlanTemplate`)                             | Already sets `isActive: false`. No change needed.                                                                               |
| `src/data/fixtures/seed.ts` (three templates: workout, nutrition, cardio) | Already `isActive: false` on all three. No change needed.                                                                       |
| `src/routes/plan-builder/index.tsx:28,74–76` (Plan Builder list)          | Maps `usePlanTemplates`; never reads `isActive`.                                                                                |
| `src/features/plan-builder/components/AssignPlanDialog.tsx`               | No `isActive` read; only copy text ("Creates a copy of this template as the client's active plan").                             |
| `src/data/plans.ts:92–101` (`assignPlanToClient`)                         | Deactivates the other **active** plans of the same client and type. Templates have `clientId: null`, so they are never touched. |
| `src/features/plans/components/PlanCard.tsx:51`                           | Shows an Active/Inactive badge; used for assigned plans in the Plans tab, not templates.                                        |
| `src/features/clients/components/ClientOverviewSection.tsx:81`            | Shows an Active badge on assigned plans only.                                                                                   |
| `src/data/progress.ts:120–122` (`getComplianceRate`)                      | Filters `clientId === clientId`, so templates can never be selected.                                                            |

**Conclusion:** `createPlanTemplate` and the seed already keep templates inactive; **no change is needed there**. The only code change is `updatePlan` (`src/data/plans.ts:59`), which must stop writing `plan.isActive = true`.

**Files**

- `src/data/plans.ts` — remove the `isActive` write in `updatePlan`.
- `src/features/plans/hooks/useUpdatePlan.ts` — no change needed; its invalidation already covers the affected keys (T1 adds compliance).
- `SPEC.md` §3.5/§4.2 and `PROJECT_CONTEXT.md` §3.3 — already updated in the previous sync.
- Tests: `tests/unit/data/plans.test.ts` (extend), `tests/integration/clientPlans.test.tsx` (extend).

**Tests**

1. Editing an **inactive assigned** plan leaves it inactive.
2. Editing an **active assigned** plan keeps it active.
3. Editing a **template** leaves `isActive: false`.
4. `assignPlanToClient` still deactivates siblings (regression guard).
5. Compliance follows the active plan: editing an inactive plan does not switch the compliance target.
6. Integration: after editing an inactive plan, Overview and Plans show exactly **one** Active badge per type.

**Compliance effect:** unchanged behavior, now deterministic. Compliance always follows the single plan made active by assignment; editing never silently switches it. Check-ins tied to a deactivated plan stay out of the rate, as today.

**Review checklist:** `updatePlan` performs no `isActive` write; templates stay `false` after edit; assignment still deactivates siblings; the six tests pass; compliance target does not move on edit; five gates clean.

**Commit plan:** `fix(plans): stop changing isActive when editing a plan` (data change) and `test(plans): cover isActive on edit, assignment and compliance` (tests).

## Appendix E — T3 plan (manual check-in entry, after T2)

**Objective:** let the coach log a check-in manually from `/check-ins` and the Client Page Check-ins tab, using one plan-driven shared form, writing a `coach_manual` check-in that starts reviewed.

**RADIO:** SPEC §3.6 (Option A, `reviewed: true`, notes count as a change), §4.1 (`CheckIn` and log-entry shapes), §4.2 (`logCheckIn`); AGENTS §3 (business logic in `data/`, Zod at the boundary, invalidation), §4, §7, §10.

### Files

**Create**

- `src/lib/validation/checkIn.ts` — Zod schemas.
- `src/features/check-ins/components/CheckInForm.tsx` — the shared plan-driven form.
- `src/features/check-ins/components/CheckInItemRow.tsx` — one item row (status toggle + change fields), extracted to keep the form under ~200 lines.
- `src/features/check-ins/components/CheckInFormDialog.tsx` — dialog wrapper with client/plan pickers.
- `src/features/check-ins/hooks/useLogCheckIn.ts` — mutation + invalidation.
- Tests: `tests/unit/features/check-ins/checkInSchema.test.ts`, `tests/unit/data/checkIns.test.ts` additions, `tests/integration/manualCheckIn.test.tsx`, `tests/e2e/manualCheckIn.spec.ts`.

**Change**

- `CheckInsSection.tsx` — "Log check-in" button + dialog.
- `CheckInInbox.tsx` — "Log check-in" action on `/check-ins` (client picker when none is preselected).
- `src/data/checkIns.ts` — `logCheckIn` forces `source: 'coach_manual'` and defaults `reviewed: true` + `reviewedAt: now` when not supplied.
- `SPEC.md` §4.2 — document the `logCheckIn` defaults.

### Zod schema (shape)

- Top level: `date` required, `YYYY-MM-DD`; `notes` optional, trimmed, empty → `undefined`; `reviewed` fixed `true`.
- Workout: `exercises[]` of `{ planExerciseId, status: 'as_planned' | 'changed', actualSets?, actualReps?, actualWeight?, notes? }`. Numbers positive.
- Nutrition: `water` required ≥ 0, `bodyWeight?` positive, `meals[]` of `{ planMealId, status, actualCalories?, actualMacros? { protein, carbs, fat }, notes? }`.
- Cardio: `exercises[]` of `{ planExerciseId, status, actualReps?, actualDurationSeconds?, actualSets?, actualCaloriesBurned?, notes? }`; `actualReps` and `actualDurationSeconds` mutually exclusive.
- **Changed-item rule (decision 1):** `status: 'changed'` is valid with **at least one actual value or a non-empty note**. `as_planned` items must carry no actuals and no note. This matches SPEC §3.6 ("notes on an item are treated as a change") and the diff engine.
- Cross-field: every submitted `planExerciseId`/`planMealId` must belong to the selected plan; unknown ids are rejected.

### Date rules (decision 2)

| Rule                                  | Recommendation | Implementation                                                                              |
| ------------------------------------- | -------------- | ------------------------------------------------------------------------------------------- |
| Future date                           | **Block**      | `date <= today` (local date), message "Check-in date cannot be in the future."              |
| Before the client's start date        | **Block**      | `date >= client.createdAt` date part, message "Check-in date is before the client started." |
| Second check-in, same plan, same date | **Allow**      | No uniqueness check; last-write-wins per SPEC §3.6                                          |

The schema takes `today` and `clientStartDate` as refinement context from the dialog, so the rule is testable without mocking the clock.

### Plan with no items (decision 3)

- The plan stays selectable in the picker.
- The form shows "This plan has no items to log. Add items to the plan first."
- Submit is disabled, with the reason announced via `aria-describedby`.
- If every plan of the client is empty, the dialog shows that message instead of an empty form.

### Hook invalidation (`useLogCheckIn`)

Input `{ clientId, planId, coachId, data }`; on success invalidate `checkInKeys.forClient(clientId)` (prefix covers the per-plan key), `checkInKeys.inbox(coachId)`, `progressKeys.all` (compliance for every type/period) and `clientKeys.detail(clientId)` (streak and Home counts).

### Behavior

`reviewed: true`, `reviewedAt: now`, `source: 'coach_manual'`; the entry appears in history with the "Coach entered" label and does not raise "Check-ins to review". Success shows the action toast; typed failures map to messages.

### Tests

- Data: `logCheckIn` forces `source`, sets `reviewed`/`reviewedAt`, keeps entries intact.
- Schema: changed item with an actual passes; changed item with only a note passes; changed item with neither fails; `as_planned` with actuals fails; water required; unknown plan item ids rejected; reps/duration exclusive; future date rejected; pre-start date rejected; same plan/date twice accepted.
- Integration: one row per plan item; toggling reveals only that type's fields; submit writes and closes; both entry points render the same form; inbox count unchanged; empty plan disables submit with the message.
- E2E: log from the Client Page, then from `/check-ins`; verify history and the unchanged review count.

**Review checklist:** one shared form, no duplicate; Zod at the boundary; data-layer defaults documented in SPEC; invalidation covers check-ins, compliance and client; `reviewed: true` verified in UI and tests; changed-item rule matches SPEC §3.6; date rules tested; empty plan handled; accessible (labels, keyboard, focus); five gates clean.

**Commit plan:** `feat(check-ins): add manual check-in form and validation`, `feat(check-ins): wire log check-in into inbox and client page`, `test(check-ins): cover manual entry at unit, integration and E2E`.

### Questions (need owner confirmation)

1. **Changed item with only a note** — accept it as a change (recommended, matches SPEC §3.6), or require at least one actual?
2. **Date rules** — block future dates and pre-start dates, allow duplicates on the same plan/date (recommended), or a different combination?
3. **Plan with no items** — keep it selectable and disable submit with a message (recommended), or hide it from the picker?
