# REPO_STATE.md — handover

> Generated 2026-12-17 by OpenCode for **Milestone 8 — Settings & Coach Profile** (including the approved photo-picker/viewer and popup-switch refinements). All five quality gates pass. Work is uncommitted on `feature/milestone-8-settings-profile`; commit approval is pending before any commit, push or merge.
> Baseline tag: `claude-sync-2026-12-08-2` (annotated, object `9fd75ed`) → commit `bd83ea1`, created 2026-12-08.

**Codes used in this report — plain words.**

| Code                                                    | Meaning                                                                                                                         |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `M8`                                                    | Milestone 8: Settings and coach profile. **Done in this working tree, uncommitted.**                                            |
| `M9`                                                    | Milestone 9 sub-tasks `9.1`–`9.9`: activity log, search, architecture, performance, polish, a11y, tests, CI, release. **Next.** |
| `T1b`, `T1c`, `T1d`, `T2b`, `T4`, `T5`, `C2`, `Cleanup` | Earlier tasks completed since the baseline (see commit list below).                                                             |
| `Q1`–`Q19`                                              | Persistent questions in section 9. `Q11` is still open; the rest are answered.                                                  |

---

## 1. Header

| Item             | Value                                                                         |
| ---------------- | ----------------------------------------------------------------------------- |
| Generated        | 2026-12-17                                                                    |
| Branch           | `feature/milestone-8-settings-profile` (created off `develop`)                |
| HEAD at report   | `96a76de` — `chore: delete readme-setup.md`                                   |
| New HEAD         | None yet — Milestone 8 changes are uncommitted and commit approval is pending |
| Baseline tag     | `claude-sync-2026-12-08-2` → `bd83ea1` (2026-12-08)                           |
| `origin/develop` | `96a76de` before this task's approved commit, push and merge                  |
| Working tree     | 15 modified tracked files + 11 new untracked files; no commit created         |

---

## 2. Working tree

`git status --short`:

```
 M ENGINEERING_NOTES.md
 M PROJECT_CONTEXT.md
 M README.md
 M REPO_STATE.md
 M SPEC.md
 M src/data/coach.ts
 M src/data/fixtures/coach.ts
 M src/data/types.ts
 M src/features/notifications/components/ToastHost.tsx
 M src/features/progress/components/PhotoDropzone.tsx
 M src/features/settings/hooks/useCoach.ts
 M src/lib/queryKeys.ts
 M src/routes/settings/index.tsx
 M tests/unit/data/coach.test.ts
 M tsconfig.test.json
?? src/features/settings/components/CoachPhotoField.tsx
?? src/features/settings/components/CoachProfileFields.tsx
?? src/features/settings/components/CoachProfileSection.tsx
?? src/features/settings/components/SubscriptionTierSection.tsx
?? src/features/settings/components/ToastPreferencesSection.tsx
?? src/features/settings/hooks/useSetToastPopupsEnabled.ts
?? src/features/settings/hooks/useUpdateCoachProfile.ts
?? src/lib/imageFile.ts
?? src/lib/validation/coach.ts
?? tests/e2e/settings.spec.ts
?? tests/integration/settingsPage.test.tsx
```

| Group                 | Files                                                                                                                                      | One-line reason                                                                                                                               |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Spec and living docs  | `SPEC.md`, `PROJECT_CONTEXT.md`, `README.md`, `ENGINEERING_NOTES.md`, `REPO_STATE.md`                                                      | Milestone 8 rules, refinements, roadmap status, decisions, test counts and handover.                                                          |
| Data layer and types  | `src/data/coach.ts`, `src/data/types.ts`, `src/data/fixtures/coach.ts`                                                                     | `ToastPopupsEnabled` field, `findCoach`, copy-returning `getCurrentCoach`, profile/popup mutations.                                           |
| Settings UI and hooks | `src/routes/settings/index.tsx`, `src/features/settings/**`, `src/lib/queryKeys.ts`, `src/lib/validation/coach.ts`, `src/lib/imageFile.ts` | Profile, tier badge and toast preference sections; Add/Change photo button and modal viewer; `settingsKeys`; Zod schema; shared image helper. |
| Notifications         | `src/features/notifications/components/ToastHost.tsx`                                                                                      | Returns `null` directly when `coach?.toastPopupsEnabled === false`.                                                                           |
| Progress refactor     | `src/features/progress/components/PhotoDropzone.tsx`                                                                                       | Uses the shared `src/lib/imageFile.ts` helper; its `role="button"` structure is unchanged.                                                    |
| Tests                 | `tests/unit/data/coach.test.ts`, `tests/integration/settingsPage.test.tsx`, `tests/e2e/settings.spec.ts`, `tsconfig.test.json`             | Data, integration and browser coverage, including copy-return regression, immediate popup hide and photo viewer; Node types for E2E `Buffer`. |

---

## 3. Commits since baseline

`git log --oneline bd83ea1..HEAD`:

```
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

**No Milestone 8 commits exist yet.** Proposed commits are in the task report and wait for explicit approval.

---

## 4. Files changed since baseline

**Committed (`bd83ea1..96a76de`):** 106 files, `+3,022 / -1,464` across T1d, T2b, A11y fixes, T1c, T1b, T4, C2, T5 and the cleanup commit.

**Uncommitted (Milestone 8):** 15 tracked files changed, `+537 / -299`; plus 11 new untracked files:

```
 ENGINEERING_NOTES.md                               |  92 ++++----
 PROJECT_CONTEXT.md                                 | 237 +++++++++++----------
 README.md                                          |  57 ++---
 REPO_STATE.md                                      | 206 ++++++++++--------
 SPEC.md                                            |  30 ++-
 src/data/coach.ts                                  |  49 ++++-
 src/data/fixtures/coach.ts                         |   1 +
 src/data/types.ts                                  |   1 +
 .../notifications/components/ToastHost.tsx         |   6 +-
 src/features/progress/components/PhotoDropzone.tsx |  19 +-
 src/features/settings/hooks/useCoach.ts            |   4 +-
 src/lib/queryKeys.ts                               |   6 +-
 src/routes/settings/index.tsx                      |  31 ++-
 tests/unit/data/coach.test.ts                      |  95 ++++++++-
 tsconfig.test.json                                 |   2 +-
 15 files changed, 537 insertions(+), 299 deletions(-)
```

Untracked: `src/features/settings/components/{CoachPhotoField,CoachProfileFields,CoachProfileSection,SubscriptionTierSection,ToastPreferencesSection}.tsx`, `src/features/settings/hooks/{useSetToastPopupsEnabled,useUpdateCoachProfile}.ts`, `src/lib/imageFile.ts`, `src/lib/validation/coach.ts`, `tests/e2e/settings.spec.ts`, `tests/integration/settingsPage.test.tsx`.

---

## 5. Doc changes since baseline

| Document               | Sections                                                                                                                          | Old → new (one sentence each)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `SPEC.md`              | §3.11, §3.13, §4.1, §4.2, §7                                                                                                      | §3.13 now specifies the Settings page (profile, live bio counter, Add/Change photo button with hidden input, click-photo modal viewer, Delete photo, popup switch, display-only tier); §4.1 adds `Coach.toastPopupsEnabled`; §4.2 adds `updateCoachProfile`/`setToastPopupsEnabled`, the `profile` parameter, the shallow-copy `getCurrentCoach` contract with its deep-copy caveat, and the hidden-input photo wording; §3.11 and §7 record the popup preference, the Milestone 8 rules/refinements, the deferred tier change and the `PhotoDropzone` assessment. |
| `AGENTS.md`            | §5, §6.1                                                                                                                          | `readme-setup.md` references were removed in the cleanup commit; workflow and quality gates are unchanged.                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `PROJECT_CONTEXT.md`   | §0, §3.1, §3.6, §3.10, §4, §7, §9                                                                                                 | Milestone 8 is recorded as done and refined; `settingsKeys` replaces `coachKeys`; `getCurrentCoach` shallow copy, `findCoach`, `profile` and the structural-sharing side effects are recorded; the deferred list gains the coach tier-change control; `PhotoDropzone` is assessed and still pointed at 9.6; §9 updates `/settings` E2E coverage and A11y-4.                                                                                                                                                                                                        |
| `README.md`            | Status block, What it does, Architecture, Modules, Data model, Implementation notes, Testing, Accessibility, Limitations, Roadmap | Status is Milestone 8 of 9; Settings capability and notes cover the Add/Change button, viewer, shallow copy and structural-sharing re-render trade-off; test counts are 380/380 and 16/16; `PhotoDropzone` debt and deferred Settings items are stated; the bundle is recorded at 1.22 MB / 357 KB gzip.                                                                                                                                                                                                                                                           |
| `ENGINEERING_NOTES.md` | Status block, §1, §3.1, §3.5, §4, §6, §7, §10, §11, §12, §15, §16, §17, §18, §20, §21                                             | Milestone 8 and its refinements are reflected in counts, state management (shallow copy, default `structuralSharing: true`, 17 `useCoach` call sites and the deep-copy caveat), testing and roadmap; §6 and row 27 of the debt register record the `PhotoDropzone` `role="button"` assessment; deferred tier change and audio cues are noted as scope, not debt.                                                                                                                                                                                                   |
| `REPO_STATE.md`        | All                                                                                                                               | Rewritten for this Milestone 8 handover.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

---

## 6. Decisions recorded since baseline

Earlier owner decisions from T1d/T2b/A11y fixes/T1c/T1b/T4/C2/T3/T5/cleanup remain in `PROJECT_CONTEXT.md` §7. New on **2026-12-16** for Milestone 8:

1. **Toast popup preference — one coach-wide switch.** Turning it off hides popups only; toasts are still generated and the Notifications page still lists every one. Per-toast "Don't show again" is unchanged. Audio/sound cues stay deferred.
2. **Subscription tier is a display badge only.** Changing the coach's own tier and billing are deferred until the business model is final; recorded in `PROJECT_CONTEXT.md` §3.12 and `SPEC.md` §3.13.
3. **Editable profile fields — name, email, bio, photo.** Bio is capped at 500 characters with a live counter; the photo is stored as a data URL in v1. A cleared bio or photo removes the field.
4. **`PhotoDropzone` assessment.** It is a `div` with `role="button"`, `tabIndex={0}` and manual Enter/Space handling. It is keyboard-operable and has an accessible name, so it is acceptable as a temporary pattern, but a native `<button>`/`<label>` is preferred. Replacing it stays planned for **9.6**; recorded in `ENGINEERING_NOTES.md` §6, debt row 27, `README.md` and `PROJECT_CONTEXT.md`.

New on **2026-12-17** for the Milestone 8 refinements:

5. **Profile photo controls.** The native file input stays hidden; the button reads **Add photo** when empty and **Change photo** when a photo exists. Clicking an existing photo opens a modal viewer, like progress photos. `PhotoDropzone` is unchanged; its replacement stays in **9.6**.
6. **Immediate popup switch fix and its side effects.** Root cause: `getCurrentCoach()` returned the mutable fixture object, so invalidating the coach query kept the same cached reference and `ToastHost` only re-rendered after another interaction. Fix: `getCurrentCoach()` returns a shallow copy `{ ...coach }`; `useCoach` removes `structuralSharing: false`, restoring React Query's default `structuralSharing: true`; `ToastHost` checks `coach?.toastPopupsEnabled === false` directly. Side effects documented in all living docs: the shallow copy is safe only because `Coach` currently has primitive-only fields — any future nested object or array requires a deep copy (`structuredClone`). With structural sharing enabled, unchanged invalidation results reuse the previous cached reference, while a real profile or popup change creates a new top-level object and re-renders every mounted `useCoach` consumer (17 call sites: route shells, Settings, Sidebar, `ToastHost`, and client/plan/subscription dialogs). This re-render is the intended cost of real-time updates. Reads returning copies elsewhere remain part of **9.3**.
7. **Data and naming.** `updateCoachProfile`'s second parameter is `profile` (not `data`); both coach mutations use one internal `findCoach(coachId)` helper with `coach` as the callback name; no `Record` type is added.
8. **Settings query keys.** `coachKeys` is replaced by `settingsKeys = { all: ['settings'], coach: () => [...settingsKeys.all, 'coach'] }`; `useCoach`, `useUpdateCoachProfile` and `useSetToastPopupsEnabled` use it.
9. **Tests.** Added a copy-return regression in `tests/unit/data/coach.test.ts`, immediate popup-hide and photo-viewer tests in `tests/integration/settingsPage.test.tsx`, and a browser photo-upload/viewer flow in `tests/e2e/settings.spec.ts`; `tsconfig.test.json` includes Node types for the E2E `Buffer` import.

---

## 7. Quality gate table

Run on 2026-12-17 against the complete Milestone 8 working tree.

| Gate             | Command                      | Result                                                                 |
| ---------------- | ---------------------------- | ---------------------------------------------------------------------- |
| Lint             | `pnpm lint` (oxlint)         | **0 warnings, 0 errors**                                               |
| Format           | `pnpm format:check`          | **clean** — all matched files pass Prettier                            |
| Types            | `pnpm typecheck`             | **0 errors** (`tsc -b --noEmit`)                                       |
| Unit/integration | `pnpm test` (Vitest)         | **380 passed / 380**, 46 files, 0 failed (+16 tests from 364)          |
| E2E              | `pnpm test:e2e` (Playwright) | **16 passed / 16**, 0 failed (Chromium; +3 settings flows)             |
| Build (info)     | `pnpm build`                 | **ok** — 1,216.73 kB JS (356.82 kB gzip), 60.49 kB CSS (10.28 kB gzip) |

---

## 8. Project copies to refresh

Replace these static copies in the Claude Project:

- `SPEC.md` — §3.13 photo controls and viewer, §4.2 shallow-copy `getCurrentCoach` contract with deep-copy caveat, `profile` parameter and hidden-input photo wording, §7 Milestone 8 refinements.
- `AGENTS.md` — cleanup-commit reference change (from earlier in this batch).
- `PROJECT_CONTEXT.md` — Settings refinements, `settingsKeys`, shallow-copy coach lookup, structural-sharing side effects, Milestone 8 decisions.
- `README.md` — Settings capability, implementation notes with shallow-copy/structural-sharing side effects, counts and status block.
- `ENGINEERING_NOTES.md` — counts, state management including shallow-copy/structural-sharing side effects and deep-copy caveat, testing and status block.
- `REPO_STATE.md` — this handover.

---

## 9. Open questions

**Rule:** this table is persistent. Answered questions stay here with status **Answered — open for discussion**; they are never deleted.

| ID  | Question                      | Options                                                                                                                                                        | Answer / decision                                                                                                                                                                                                                                                       | Status              | Date       |
| --- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ---------- |
| Q1  | T1b data contract             | **A.** One `syncCoachNotifications(coachId)` that archives and creates both toast types. **B.** Keep the sweep and add a separate `generatePlanOverdueToasts`. | **A.** One function in the shell, once per app open. Built and merged.                                                                                                                                                                                                  | **Answered — open** | 2026-12-08 |
| Q2  | Runtime toast dedupe          | **A.** Match type + client + plan type + trigger date (no schema change). **B.** Add `Toast.dedupeKey`.                                                        | **A.** `toastIssueKey` helper, no schema change. Built and merged.                                                                                                                                                                                                      | **Answered — open** | 2026-12-08 |
| Q3  | `lint:tailwind` as a gate     | **A.** Keep supplementary. **B.** Make it a sixth gate. **C.** Replace it with a targeted no-arbitrary-values check.                                           | **A + C.** Targeted script in pre-push; `lint:tailwind` stays supplementary; not a sixth gate.                                                                                                                                                                          | **Answered — open** | 2026-12-08 |
| Q4  | Cleanup commit timing         | **A.** Covered = fixed or a roadmap pointer. **B.** Covered = fixed. **C.** Delete now.                                                                        | **A.** Checklist moved to `PROJECT_CONTEXT.md` §9; `readme-setup.md` deleted on 2026-12-16.                                                                                                                                                                             | **Answered — open** | 2026-12-08 |
| Q5  | T3 parked questions           | The three questions recorded in `PROJECT_CONTEXT.md` §4.                                                                                                       | **Closed:** one value or a note; block future/pre-start dates, allow same-day repeats; empty plan selectable, no submit. Kept for the future task.                                                                                                                      | **Answered — open** | 2026-12-08 |
| Q6  | Merged feature branches       | **A.** Keep them. **B.** Delete merged local/remote feature branches after approval.                                                                           | **A.** Keep them. No branch deletion step.                                                                                                                                                                                                                              | **Answered — open** | 2026-12-09 |
| Q7  | Accessibility findings        | Fix the measured contrast, heading-order and notification-label failures now, or fold them into **9.6**?                                                       | **Split.** The **A11y fixes** task fixed the tokens, headings and label. Structural work stays in **9.6**.                                                                                                                                                              | **Answered — open** | 2026-12-09 |
| Q8  | Measurement tool for 9.4      | **A.** Measure with Playwright on the production build. **B.** Install `chrome-devtools-mcp` before 9.4.                                                       | **A.** Playwright + CDP against the production build. Install the other tool later only if interactive traces are needed.                                                                                                                                               | **Answered — open** | 2026-12-09 |
| Q9  | Toast close button            | **A.** X persists `dismissed`. **B.** X hides the popup for the session only; "Don't show again" is the only dismissing control.                               | **B.** Closing a popup must not change the notification. **For Claude:** is a purely visual close acceptable from an accessibility/product view?                                                                                                                        | **Answered — open** | 2026-12-09 |
| Q10 | Popup dismiss latency         | **A.** Disable structural sharing on the Notifications query. **B.** Return copies from the data layer now.                                                    | **A.** `structuralSharing: false` remains on the Notifications query; returning copies is scheduled for 9.3. **For Claude:** does this risk hiding a real change later?                                                                                                 | **Answered — open** | 2026-12-09 |
| Q11 | Per-screen query errors       | **A.** Keep per-screen recovery in **9.5**. **B.** Pull it forward as its own task before Milestone 8.                                                         | **Not decided.** The global safety net ships; the gap is documented in `README.md` and `ENGINEERING_NOTES.md`.                                                                                                                                                          | **Open**            | 2026-12-14 |
| Q12 | Overdue-plan filter (T1b)     | **A.** Only active assigned plans raise `plan_overdue`. **B.** Every assigned plan.                                                                            | **A.** Active assigned plans only; a replaced plan never nags.                                                                                                                                                                                                          | **Answered — open** | 2026-12-14 |
| Q13 | Manual check-in entry         | **A.** Build T3 now. **B.** Defer it until clients use the app in Release 2.                                                                                   | **B.** Deferred 2026-12-15. Design and validation rules kept as reference.                                                                                                                                                                                              | **Answered — open** | 2026-12-15 |
| Q14 | Decimal nutrition targets     | **A.** Reject decimals with `.int()` so the strict meal-sum check is exact. **B.** Keep decimals and compare with a tolerance.                                 | **A.** Whole-number calories and macros; `targetWater` stays decimal. **For Claude:** is per-meal rounding ever needed for real food data in v2?                                                                                                                        | **Answered — open** | 2026-12-15 |
| Q15 | Cleanup branch exception      | **A.** Normal feature branch and merge approval. **B.** One-off direct commit and push to `develop`, explicitly instructed by the owner.                       | **B.** Used for this cleanup only. The normal feature-branch and review gates remain in force for later tasks.                                                                                                                                                          | **Answered — open** | 2026-12-16 |
| Q16 | Toast popup preference        | **A.** One global "Show toast popups" on/off switch; popups hidden only. **B.** Per-type controls or audio cues now.                                           | **A.** One coach-wide switch on `/settings`; Notifications page unaffected; audio cues deferred.                                                                                                                                                                        | **Answered — open** | 2026-12-16 |
| Q17 | Subscription tier on Settings | **A.** Display badge only; tier change deferred. **B.** Build a tier-changing control now.                                                                     | **A.** Display badge only until the business model is final.                                                                                                                                                                                                            | **Answered — open** | 2026-12-16 |
| Q18 | Profile fields and photo      | **A.** Name, email, bio (max 500, live counter), photo controls. **B.** Other fields.                                                                          | **A.** As defined in SPEC §3.13; photo stored as a data URL in v1. Refined 2026-12-17: hidden file input behind Add/Change photo button, click photo for modal viewer.                                                                                                  | **Answered — open** | 2026-12-17 |
| Q19 | Popup switch immediate hide   | **A.** Return a copy from `getCurrentCoach` and remove the structural-sharing workaround. **B.** Keep `structuralSharing: false` on `useCoach`.                | **A.** Shallow copy; default `structuralSharing: true`; `settingsKeys.coach()`; `ToastHost` checks `coach?.toastPopupsEnabled === false`. Side effects recorded: deep-copy caveat for future nested fields; changed coach data re-renders all 17 `useCoach` call sites. | **Answered — open** | 2026-12-17 |

---

## 10. Next actions

1. **Owner approval:** review the exact changes and revised commit plan in the task report, then approve commits and decide whether to push `feature/milestone-8-settings-profile` and merge with `--no-ff` into `develop` (push-before-merge gate). Nothing has been committed or pushed yet.
2. **Next task:** **Milestone 9**, starting with **9.1 Activity log**, using the normal feature-branch workflow.
3. **Q11 remains open:** whether per-screen query error states should be pulled forward from **9.5**.
