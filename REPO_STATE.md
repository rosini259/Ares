# REPO_STATE.md — handover

> Generated 2026-12-11 by OpenCode after **A11y fixes** (implemented on `feature/a11y-fixes`, not committed yet).
> Baseline tag: `claude-sync-2026-12-08-2` (annotated) → commit `bd83ea1`, created 2026-12-08.
> Previous baseline: `claude-sync-2026-12-08` → `50f67bc`.

**Codes used in this report — plain words.**

| Code         | Meaning                                                                                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `T1d`        | Small cleanup task: toast close button, unused toast store, Home refetch, missing component tests, E2E in pre-push. Now implemented, not committed.     |
| `T2b`        | Small cleanup task: finishes what `T2` (the rule-compliance cleanup) left behind. Now merged and pushed.                                                |
| `A11y fixes` | Task that fixes the measured contrast, heading-order and notification-label failures, with a before/after Lighthouse run. Now implemented, uncommitted. |
| `T1c`        | Task that adds error screens: top-level Error Boundary, 404 page, route error, global query error toast.                                                |
| `T1b`        | Task that creates toasts at runtime (package expired, plan overdue), one per issue, no duplicates.                                                      |
| `T4`         | Task that enforces one active plan per client and plan type.                                                                                            |
| `C2`         | Compliance task: show two numbers per plan type (adherence and cadence).                                                                                |
| `T3`         | Task that adds manual check-in entry, using one shared form.                                                                                            |
| `T5`         | Task that fixes small edge cases (DST streak, decimal sums, deleted-plan group, pagination).                                                            |
| `M8`         | Milestone 8: Settings and coach profile.                                                                                                                |
| `9.1`–`9.9`  | Milestone 9 is split into nine sub-tasks: activity log, search, architecture, performance, polish, accessibility, tests, CI, release.                   |
| `Q1`–`Q10`   | Open questions in section 9.                                                                                                                            |

---

## 1. Header

| Item             | Value                                                                           |
| ---------------- | ------------------------------------------------------------------------------- |
| Generated        | 2026-12-11                                                                      |
| Branch           | `feature/a11y-fixes` (local only; no upstream yet)                              |
| HEAD             | `f42aff9` — `Merge branch 'feature/t2b-finish-t2-leftovers' into develop`       |
| Baseline tag     | `claude-sync-2026-12-08-2` → `bd83ea1` (2026-12-08)                             |
| Previous tag     | `claude-sync-2026-12-08` → `50f67bc`                                            |
| `develop`        | `f42aff9`                                                                       |
| `origin/develop` | `f42aff9` (same commit; nothing to pull)                                        |
| T1d commits      | 5 commits `8064fb0`…`79fd34e`, merged as `1c7cd5b`; branch pushed and kept (Q6) |
| T2b commits      | 5 commits `8036851`…`a2f8b8d`, merged as `f42aff9`; branch pushed and kept (Q6) |

---

## 2. Working tree

The A11y fixes code, tests and documentation are modified but **not committed**: the owner's approval of the commit plan is still outstanding. Nothing is staged.

`git status --short`:

```
 M AGENTS.md
 M ENGINEERING_NOTES.md
 M PROJECT_CONTEXT.md
 M README.md
 M REPO_STATE.md
 M SPEC.md
 M src/components/layout/Sidebar.tsx
 M src/components/shared/FormField.tsx
 M src/components/shared/TimeUnitInput.tsx
 M src/features/check-ins/components/CheckInChangesList.tsx
 M src/features/clients/components/ClientRow.tsx
 M src/features/clients/components/NewClientForm.tsx
 M src/features/notifications/components/NotificationItem.tsx
 M src/features/plan-builder/components/AssignPlanDialog.tsx
 M src/features/plan-builder/components/NewPlanDialog.tsx
 M src/features/plan-builder/components/PlanTemplateCard.tsx
 M src/features/plans/components/EditPlanDialog.tsx
 M src/features/plans/components/MealItemsField.tsx
 M src/features/plans/components/PlanCard.tsx
 M src/features/plans/components/PlanContentSubmit.tsx
 M src/features/progress/components/AddBodyMeasurementDialog.tsx
 M src/features/progress/components/AddProgressPhotoDialog.tsx
 M src/features/progress/components/MeasurementDetailsFields.tsx
 M src/features/progress/components/MeasurementFields.tsx
 M src/features/progress/components/PhotoDropzone.tsx
 M src/features/progress/components/ProgressPhotoFields.tsx
 M src/features/subscriptions/components/OfferClientPicker.tsx
 M src/features/subscriptions/components/OfferFormFields.tsx
 M src/features/subscriptions/components/RenewPackageDialog.tsx
 M src/features/subscriptions/components/SubscriptionOfferCard.tsx
 M src/routes/check-ins/index.tsx
 M src/routes/index.tsx
 M src/routes/plan-builder/index.tsx
 M src/routes/subscriptions/index.tsx
 M src/styles/globals.css
 M tests/e2e/notifications.spec.ts
 M tests/integration/checkIns.test.tsx
 M tests/integration/notificationsPage.test.tsx
 M tests/integration/planBuilder.test.tsx
 M tests/integration/subscriptionsPage.test.tsx
```

| Group                      | Files                                                                                 | One-line reason                                                           |
| -------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| A11y code                  | `src/styles/globals.css`, 28 other `src/` files                                       | Token changes and `text-accent`/`text-destructive` swaps.                 |
| A11y pages and cards       | The three route files, `NotificationItem.tsx`                                         | New `h2` headings and the accessible-name fix.                            |
| A11y tests                 | 4 integration files, 1 E2E spec                                                       | Heading, label and locator assertions.                                    |
| Docs (uncommitted by rule) | `README.md`, `ENGINEERING_NOTES.md`, `REPO_STATE.md`, `PROJECT_CONTEXT.md`, `SPEC.md` | Refreshed in place; committed once with the batch, not as a docs commit.  |
| Pre-existing               | `AGENTS.md`                                                                           | The new push-before-merge gate, edited outside this task; not part of it. |

**Numbers.** Uncommitted: 34 code/test files (`+82 / -44`) and 6 documentation files (`+341 / -300`). `package.json` and `.husky/` are untouched; no dependency was added.

---

## 3. Commits since baseline

```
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

No A11y commit exists yet. Both earlier feature branches were pushed with upstream **before** their merge, and `origin/develop` is at `f42aff9`.

---

## 4. Files changed since baseline

**Committed (`claude-sync-2026-12-08-2..HEAD`):**

| File                   | Insertions | Deletions |
| ---------------------- | ---------: | --------: |
| `AGENTS.md`            |          4 |         2 |
| `ENGINEERING_NOTES.md` |         73 |        65 |
| `PROJECT_CONTEXT.md`   |        140 |        56 |
| `README.md`            |         20 |        18 |
| `REPO_STATE.md`        |        237 |       233 |
| `SPEC.md`              |         35 |        19 |
| **Total**              |    **509** |   **393** |

**Uncommitted:** 40 files, `+423 / -344`. Code and tests: 34 files, `+82 / -44`. Documentation: 6 files, `+341 / -300` (mostly this file's own rewrite).

---

## 5. Doc changes since baseline

### Committed with the docs batch (`2809aff`)

| Document               | Section                            | Old → new (one sentence)                                                                                                              |
| ---------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `SPEC.md`              | §3.6                               | Added the three T3 validation rules (a change needs a value or a note; block future/pre-start dates; an empty plan stays selectable). |
| `SPEC.md`              | §3.11                              | Added runtime generation through `syncCoachNotifications` once per app open and the `toastIssueKey` duplicate rule.                   |
| `SPEC.md`              | §4.2                               | Added `syncCoachNotifications(coachId)` to the toast contract.                                                                        |
| `SPEC.md`              | §7                                 | Roadmap now has `T2b` after `T1d`, **A11y fixes** after `T2b`, and explicit measurements for 9.3–9.6.                                 |
| `AGENTS.md`            | §3, §4, §6                         | Data-file size exemption, the arbitrary-value pre-push check, and the plain-words reporting rule.                                     |
| `PROJECT_CONTEXT.md`   | Header, §0, §3.6/7, §4, §5, §7, §9 | Baseline moved to `bd83ea1`; T3 answers, toast sync, T2b, A11y fixes and the `readme-setup.md` checklist recorded.                    |
| `README.md`            | Status, Testing, Roadmap           | Accessibility testing moved to 9.6; `T2b` and **A11y fixes** added.                                                                   |
| `ENGINEERING_NOTES.md` | Status, §5, §6, §10, §15, §18      | T2 leftovers named; measured Lighthouse findings and debt pointers updated.                                                           |

### Uncommitted (T1d, T2b and A11y fixes), to be committed with the batch

| Document               | Section | Old → new (one sentence)                                                                                  |
| ---------------------- | ------- | --------------------------------------------------------------------------------------------------------- |
| `README.md`            | Status  | Verified against `f42aff9` on 2026-12-11; gates 316/316 and 10/10.                                        |
| `README.md`            | Testing | Unit/integration 316 of 316 in 39 files; the A11y task's fixed runs are described.                        |
| `README.md`            | a11y    | Accessibility line now says all 8 routes in both themes score 1.00 after the fix.                         |
| `README.md`            | Roadmap | T1d and T2b marked done; A11y fixes marked done.                                                          |
| `ENGINEERING_NOTES.md` | Status  | Same status line as README.                                                                               |
| `ENGINEERING_NOTES.md` | §9      | Lighthouse findings now record four failure classes (badge added) and the desktop-viewport method.        |
| `ENGINEERING_NOTES.md` | §9      | New before/after table for all 8 routes in both themes, with the exact token values and measured ratios.  |
| `ENGINEERING_NOTES.md` | §11     | 316 tests in 39 files; the notification label test joins the Notifications suite.                         |
| `ENGINEERING_NOTES.md` | §21     | 316 of 316 and 10 of 10 on 2026-12-11.                                                                    |
| `SPEC.md`              | §6      | Palette now lists `--accent-text`, `--destructive-text` and `--destructive-foreground`, with their roles. |
| `PROJECT_CONTEXT.md`   | §7      | 2026-12-11 decisions: the text-only tokens, the dark destructive value and the measurement method.        |
| `PROJECT_CONTEXT.md`   | §9      | The contrast-token row is marked fixed with the measured result.                                          |
| `AGENTS.md`            | §5      | Pre-existing, not this task: the push-before-merge gate.                                                  |

---

## 6. Decisions recorded since baseline

The owner's 2026-12-08 decisions, second batch:

1. **`T2` was not fully clean.** A new task, **`T2b`**, fixes the last `any`, the three Recharts casts, the duplicated constants/helpers and `setup.test.tsx`; it runs after `T1d`.
2. **Toast generation.** One function, `syncCoachNotifications(coachId)`, runs once per app open: it sweeps expired packages and creates one `package_expired` and one `plan_overdue` toast per issue.
3. **Toast duplicates.** Skipped by `toastIssueKey` = type + client + plan type + trigger date. No schema change.
4. **T3 validation is closed.** A changed item needs a value or a note; future and pre-start dates are blocked; same-day repeats are allowed; an empty plan is selectable but cannot submit.
5. **Template-edit notice is not a T5 item.** It already exists in `EditPlanDialog` and `AssignPlanDialog`.
6. **Tailwind arbitrary values.** A small script in the pre-push hook fails on `[...]` outside `src/components/ui`; `lint:tailwind` stays supplementary and is not a sixth gate.
7. **Cleanup commit.** A finding counts as covered when fixed or pointed at a task; the `readme-setup.md` checklist now lives in `PROJECT_CONTEXT.md` §9.
8. **Merged branches are kept** (third batch, answer to Q6).
9. **Measurements.** Every improvement claim records what changed, the number, the tool, the date and the commit — never an estimate.
10. **Accessibility.** 9.6 audits semantic HTML first, then runs axe on every route in both themes, and keeps manual keyboard checks.

The owner's 2026-12-09 decisions, third batch:

1. **Merged feature branches are kept.** There is no branch-deletion step; tags stay.
2. **A new "A11y fixes" task** runs after `T2b` and before `T1c`; Lighthouse runs before and after.
3. **Structural a11y findings stay in 9.6** (real lists for the three card grids; a native control for `PhotoDropzone`).
4. **9.4 measures with Playwright** on the production build; `chrome-devtools-mcp` only if traces are needed later.
5. **Order:** `T1d` → `T2b` → A11y fixes → `T1c` → `T1b` → `T4` → `C2` → `T3` → `T5` → cleanup commit → Milestone 8.

The owner's 2026-12-09 decisions, fourth batch (T1d review):

1. **The toast X button must not dismiss.** Closing a popup hides it for the session only (`hiddenIds`) and leaves the notification unchanged and unread.
2. **`MAX_VISIBLE_TOASTS` is not its own module.** The constant lives in `ToastHost.tsx`; `src/lib/toast.ts` was deleted.
3. **"Don't show again" is the only dismissing control on a popup,** and the Notifications card has its own dismiss control. Both persist `dismissed: true`; the card always stays on the Notifications page.
4. **Dismissing from a popup while the Notifications page is open must update the card immediately,** without navigating away and back. Implemented with `structuralSharing: false` on the Notifications query. See Q10.
5. **The asymmetry is intended:** dismissing from a Notifications card also removes the popup, while closing a popup changes nothing at all.

The owner's 2026-12-11 decisions (A11y fixes):

1. **Two text-only tokens were approved.** `--accent-text` and `--destructive-text` keep links and delete actions readable in dark mode without changing the background tokens that carry white text.
2. **Dark `--destructive` moved from `4 60% 55%` to `4 60% 50%`** so white text on filled destructive surfaces (the notification badge and filled delete buttons) clears 4.5:1.
3. **`--destructive-foreground` was added** (`0 0% 100%`) because two components already referenced it and it had never been defined.
4. **Measurement uses Lighthouse 13.8.0 through the Playwright Chromium at a 1350×940 desktop viewport,** because the 2026-12-08 run used a narrow viewport and never rendered the sidebar.

---

## 7. Quality gate table

Run on 2026-12-11 on `feature/a11y-fixes` with the A11y fixes applied to the working tree.

| Gate             | Command              | Result                                                             |
| ---------------- | -------------------- | ------------------------------------------------------------------ |
| Lint             | `pnpm lint` (oxlint) | **0 warnings, 0 errors** (exit 0)                                  |
| Format           | `prettier --check .` | **clean** (all matched files)                                      |
| Types            | `pnpm typecheck`     | **0 errors** (`tsc -b --noEmit`, exit 0)                           |
| Unit/integration | `pnpm test`          | **316 passed / 316**, 39 files, 0 failed                           |
| E2E              | `pnpm test:e2e`      | **10 passed / 10**, 0 failed, 0 flaky (Chromium, 6 workers)        |
| Build (info)     | `pnpm build`         | ok — 1,201.50 kB JS (353.26 kB gzip), 60.59 kB CSS (10.27 kB gzip) |

Supplementary, not one of the five gates: Lighthouse accessibility 8 routes × 2 themes — **16 of 16 runs score 1.00**, zero failing audits. Method and before/after table in §10.

---

## 8. Project copies to refresh

The Claude Project holds static copies. Replace these files there:

- `SPEC.md` (palette token list)
- `PROJECT_CONTEXT.md` (decisions and the fixed contrast row)
- `README.md` (accessibility, testing and status)
- `ENGINEERING_NOTES.md` (measurement table, status, §9, §11, §21)
- `AGENTS.md` (the push-before-merge gate, plus the earlier §3/§4/§6 changes)
- `REPO_STATE.md` (this file, rewritten)

---

## 9. Open questions

**Rule:** this table is persistent. Answered questions stay here with status **Answered — open for discussion**; they are never deleted. The owner uses this section to argue decisions with Claude.

| ID  | Question                  | Options                                                                                                                                                                                                                                                                                               | Answer / decision                                                                                                                                                                                                                                                                                                                                               | Status              | Date       |
| --- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ---------- |
| Q1  | T1b data contract         | **A.** One `syncCoachNotifications(coachId)` that archives and creates both toast types. **B.** Keep the sweep and add a separate `generatePlanOverdueToasts`.                                                                                                                                        | **A.** One function in the shell, once per app open.                                                                                                                                                                                                                                                                                                            | **Answered — open** | 2026-12-08 |
| Q2  | Runtime toast dedupe      | **A.** Match type + client + plan type + trigger date (no schema change). **B.** Add `Toast.dedupeKey`.                                                                                                                                                                                               | **A.** `toastIssueKey` helper, no schema change.                                                                                                                                                                                                                                                                                                                | **Answered — open** | 2026-12-08 |
| Q3  | `lint:tailwind` as a gate | **A.** Keep supplementary. **B.** Make it a sixth gate. **C.** Replace it with a targeted no-arbitrary-values check.                                                                                                                                                                                  | **A + C.** Targeted script in pre-push; `lint:tailwind` stays supplementary; not a sixth gate.                                                                                                                                                                                                                                                                  | **Answered — open** | 2026-12-08 |
| Q4  | Cleanup commit timing     | **A.** Covered = fixed or a roadmap pointer. **B.** Covered = fixed. **C.** Delete now.                                                                                                                                                                                                               | **A.** Checklist moved to `PROJECT_CONTEXT.md` §9; delete `readme-setup.md` at the cleanup commit.                                                                                                                                                                                                                                                              | **Answered — open** | 2026-12-08 |
| Q5  | T3 parked questions       | The three questions recorded in `PROJECT_CONTEXT.md` §4.                                                                                                                                                                                                                                              | **Closed:** one value or a note; block future/pre-start dates, allow same-day repeats; empty plan selectable, no submit.                                                                                                                                                                                                                                        | **Answered — open** | 2026-12-08 |
| Q6  | Merged feature branches   | **A.** Keep them. **B.** Delete merged local/remote feature branches after approval.                                                                                                                                                                                                                  | **A.** Keep them. The earlier delete decision is withdrawn; no branch deletion step. `main`, `develop` and tags are untouched.                                                                                                                                                                                                                                  | **Answered — open** | 2026-12-09 |
| Q7  | Accessibility findings    | The audit found three contrast failures, `h1 → h3` skips on three pages, and a label-in-name mismatch on the notification cards. Fix now in a small task, or fold into **9.6**?                                                                                                                       | **Split.** A new **A11y fixes** task fixes the contrast tokens, the three heading orders and the Notifications label, with before/after Lighthouse. The structural work stays in **9.6**.                                                                                                                                                                       | **Answered — open** | 2026-12-09 |
| Q8  | Measurement tool for 9.4  | `SPEC.md` names `chrome-devtools-mcp`, but it is **not installed** here. **A.** Measure with Playwright now, on the production build. **B.** Install `chrome-devtools-mcp` before 9.4.                                                                                                                | **A.** Playwright + CDP against the production build (`pnpm build` then `pnpm preview`). `chrome-devtools-mcp` is installed later only if 9.4 needs interactive traces.                                                                                                                                                                                         | **Answered — open** | 2026-12-09 |
| Q9  | Toast close button        | **A.** X persists `dismissed` (the first T1d build). **B.** X hides the popup for the session only; "Don't show again" is the only dismissing control.                                                                                                                                                | **B.** The owner corrected it on 2026-12-09: closing a popup must not change the notification. A toast is read/handled only through "Don't show again" or the card's own dismiss control. **For Claude:** is a purely visual close acceptable from an accessibility/product view, or should the X be removed so only one control exists?                        | **Answered — open** | 2026-12-09 |
| Q10 | Popup dismiss latency     | Dismissing from a popup used to update the Notifications card only after navigating away and back, because the fixture layer hands the same mutated object references to the query cache. **A.** Disable structural sharing on the Notifications query. **B.** Return copies from the data layer now. | **A.** `useNotifications` sets `structuralSharing: false`, so the open page updates at once; the cost is one re-render of a six-item list. **For Claude:** should this be fixed at the data layer (`getNotifications` returning copies, part of debt 6 / task 9.3) instead, and does disabling structural sharing on one query risk hiding a real change later? | **Answered — open** | 2026-12-09 |

---

## 10. Read-only checks — A11y fixes measurement (2026-12-11)

### A. Lighthouse accessibility — 8 routes × 2 themes, before and after

**Method.** Lighthouse 13.8.0 driven from Node, attached over CDP to the Chromium that Playwright installs. Vite dev server, Lighthouse accessibility category only, desktop form factor at 1350×940 so the sidebar is rendered (the 2026-12-08 run used a narrow viewport and never saw the sidebar or the notification badge). Theme set via `localStorage['ares-theme']`; the `dark` class on `<html>` was verified before each theme's first audit. The before run used the same harness on the unmodified code, so the comparison is like for like. The Lighthouse packages live in a temp folder outside the repository and are not app dependencies.

| Route         | Light before → after | Dark before → after | Failing audits before                                            |
| ------------- | -------------------- | ------------------- | ---------------------------------------------------------------- |
| Home          | 1.00 → 1.00          | 0.95 → **1.00**     | dark `color-contrast` ×2                                         |
| Clients       | 0.96 → **1.00**      | 0.96 → **1.00**     | `color-contrast` ×6 light, ×7 dark                               |
| Client Page   | 0.96 → **1.00**      | 0.96 → **1.00**     | light `color-contrast` ×3; dark ×1                               |
| Plan Builder  | 0.98 → **1.00**      | 0.93 → **1.00**     | `heading-order` ×1 both; dark `color-contrast` ×4                |
| Check-ins     | 0.98 → **1.00**      | 0.93 → **1.00**     | `heading-order` ×1 both; dark `color-contrast` ×1                |
| Notifications | 1.00 → 1.00          | 0.96 → **1.00**     | `label-content-name-mismatch` ×11 both; dark `color-contrast` ×1 |
| Subscriptions | 0.98 → **1.00**      | 0.93 → **1.00**     | `heading-order` ×1 both; dark `color-contrast` ×6                |
| Settings      | 1.00 → 1.00          | 0.95 → **1.00**     | dark `color-contrast` ×1                                         |

**Measured failures, with the fix:**

| #   | Audit                                      | Where                                   | Measured value                                                 | Fix                                                                                                         |
| --- | ------------------------------------------ | --------------------------------------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| 1   | `color-contrast`                           | Light, Clients + Client Page            | **3.70:1** — `#428a60` on its 10% tint, 12 px normal           | Light `--success` `145 35% 40%` → `145 45% 32%` → **4.81:1**                                                |
| 2   | `color-contrast`                           | Dark, links and the active sidebar item | **3.13:1** (`#5a5ae2` on its 10% tint), **3.31:1**, **3.64:1** | New `--accent-text` (dark `240 70% 70%`) → **4.95:1** on the card, **5.45:1** on the background             |
| 3   | `color-contrast`                           | Dark, Plan Builder + Subscriptions      | **3.72:1** — `#d15147` on `#232323`, 14 px normal              | New `--destructive-text` (dark `4 60% 64%`) → **4.98:1** on the button surface, **5.51:1** on the card      |
| 4   | `color-contrast`                           | Both themes, sidebar badge              | **1.07:1** — the badge inherited `--muted-foreground` on red   | New `--destructive-foreground` (`0 0% 100%`); dark `--destructive` `55%` → `50%` → **5.68:1 / 4.90:1**      |
| 5   | `heading-order`                            | Plan Builder, Check-ins, Subscriptions  | 1 node each: an `h3` directly after the page `h1`              | One real `h2` above each card grid → `h1 → h2 → h3`                                                         |
| 6   | `label-content-name-mismatch` (WCAG 2.5.3) | Notifications, both themes              | 11 nodes: the accessible name replaced the visible text        | Card button loses `aria-label` (visible text becomes the name); dismiss reads `Don't show again: {message}` |

`--accent` is unchanged in both themes, so white text on filled accent surfaces keeps its ratio.

### B. Semantic HTML audit — heading sequence after the fix

| Route         | `h1` | Heading sequence (after) | Remaining 9.6 work                      |
| ------------- | ---: | ------------------------ | --------------------------------------- |
| Home          |    1 | H1                       | —                                       |
| Clients       |    1 | H1                       | —                                       |
| Client Page   |    1 | H1 → H2 → H2 → H2        | —                                       |
| Plan Builder  |    1 | H1 → H2 → H3 ×3          | Card grid is a `div` stack              |
| Check-ins     |    1 | H1 → H2 → H3 ×5          | Card grid is a `div` stack              |
| Notifications |    1 | H1                       | —                                       |
| Subscriptions |    1 | H1 → H2 → H3 ×5          | Card grid is a `div` stack              |
| Settings      |    1 | H1                       | Page is a placeholder until Milestone 8 |

Still open for 9.6: the three `div` card grids should become real lists, and `PhotoDropzone` should use a native control instead of a `role="button"` div.

---

## 10b. RADIO framework — correction (owner, 2026-12-10)

**The owner says RADIO has been misunderstood in this repo.** The plans so far expanded it as References / Analysis / Decisions / Impact / Outcome.

The owner says it must stand for:

- **R** — **Requirement gathering**
- **A** — **Architecture**
- **D** — **Data model**
- **I** — **Interface**
- **O** — **Optimization**
- (plus other concerns the owner will name)

**Status:** the A11y fixes plan already used this corrected reading in chat. `AGENTS.md` §9 still describes RADIO loosely; rewriting the task template itself is still open.

---

## 11. Task plans

### T1d — T1 leftovers — **done: 5 commits `8064fb0`…`79fd34e`, pushed and merged**

`ToastHost.tsx` hides a popup for the session without persisting; `structuralSharing: false` updates the open Notifications page; the dead `toastStore` is gone; Home skips the sweep invalidation when nothing was archived; the tag, progress and plan-content dialogs have tests; `.husky/pre-push` runs the arbitrary-value check and E2E.

### T2b — Finish the T2 leftovers — **done: 5 commits `8036851`…`a2f8b8d`, pushed and merged as `f42aff9`**

The last `any` became `unknown`; the three Recharts casts became type guards; `PLAN_TYPE_LABELS`, `formatSigned` and `startOfToday` each have one home; `setup.test.tsx` is deleted. All five gates green (315/315, 10/10) at `a2f8b8d`.

---

### A11y fixes — Measured accessibility failures — **implemented 2026-12-11, not committed**

**Objective.** Fix the measured contrast, heading-order and notification-label failures, and record a before/after Lighthouse run.

**What shipped.**

- `src/styles/globals.css`: light `--success` `145 35% 40%` → `145 45% 32%`; new `--accent-text` (light `240 70% 52%`, dark `240 70% 70%`); new `--destructive-text` (light `4 60% 45%`, dark `4 60% 64%`); new `--destructive-foreground` (`0 0% 100%`); dark `--destructive` `4 60% 55%` → `4 60% 50%`; `.destructive-base` now uses the foreground token instead of a literal `#fff`.
- 29 `src/` files: `text-accent` → `text-accent-text` (5 sites) and `text-destructive` → `text-destructive-text` (28 sites). `src/components/ui/` had no such text usages.
- One `h2` above the grid on Plan Builder ("Your plans"), Check-ins ("Clients") and Subscriptions ("Your offers").
- `NotificationItem.tsx`: the card button no longer overrides its accessible name; the dismiss button reads `Don't show again: {message}`.
- Tests: `h2` assertions in the three page suites; a new Notifications test that the card has no `aria-label` and its text contains the message; the two E2E locators updated to the new accessible names.

**Measured result.** All 16 Lighthouse runs (8 routes × 2 themes) score **1.00** with zero failing audits. Full table in §10.

**Commit plan (awaiting owner approval).**

| #   | Message                                                                            | Exact files                                                                                                                                     |
| --- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `fix(a11y): raise the text contrast of the success, accent and destructive tokens` | `src/styles/globals.css`, the 28 other `src/` files listed in §2                                                                                |
| 2   | `fix(a11y): add a section heading to the three card pages`                         | `src/routes/plan-builder/index.tsx`, `src/routes/check-ins/index.tsx`, `src/routes/subscriptions/index.tsx`, the three integration page tests   |
| 3   | `fix(a11y): make the notification card label match its visible text`               | `src/features/notifications/components/NotificationItem.tsx`, `tests/integration/notificationsPage.test.tsx`, `tests/e2e/notifications.spec.ts` |

---

### T1c — Technical errors

**Objective.** Add a top-level Error Boundary (reset on route change), a 404 page, a route `errorComponent`, and a global query/mutation `onError` that shows an action toast. Expected business outcomes stay typed results.

**Files.** New `src/components/shared/ErrorBoundary.tsx`, `RouteError.tsx`, `NotFound.tsx`; `src/routes/__root.tsx`; `src/lib/queryClient.ts`; tests `tests/unit/components/ErrorBoundary.test.tsx`, `tests/unit/lib/queryClient.test.ts`, `tests/integration/app.test.tsx`, `tests/e2e/appShell.spec.ts`.

**Tests.** Unit: a child throw renders the fallback and retry resets; one failing query/mutation yields one toast. Integration: unknown path → 404; a throwing route → `RouteError`. E2E: `/does-not-exist` shows the 404 heading and the Home link works.

**Review checklist.** `role="alert"` and focus management; no stack traces; generic toast text; `Result` failures never toasted; five gates; docs impact (`README` limitation, `ENGINEERING_NOTES` §13).

---

### T1b — Runtime toasts

**Objective.** Create `package_expired` when the expiry sweep archives a client and `plan_overdue` from the checkpoint date. One per issue, no duplicates.

**RADIO.**

- **R:** `SPEC.md` §3.11, §4.1 (`Toast`), §4.2 (`syncCoachNotifications`); `AGENTS.md` §3 and §7; Q1/Q2.
- **A:** `triggerDate` is the checkpoint or expiry date; `getActiveToasts` returns non-dismissed rows; `getNotifications` returns all rows; the shell calls one sync function once per app open.
- **D:** `syncCoachNotifications(coachId)` in `src/data/toasts.ts` calls the sweep, then creates one toast per newly archived client and one per active assigned plan past its checkpoint. Duplicates are skipped by `toastIssueKey`. No schema change.
- **I:** `toasts.ts`, `subscriptions.ts`, a sync hook, `__root.tsx`, tests.
- **O:** both toast types appear once, the Notifications page lists them, and a second open creates none.

**Tests.** Unit: one toast per issue; rerun creates none; a dismissed issue is not recreated; a different trigger date creates a new one; other coaches' clients are ignored. Integration: both types appear and stay after dismissal. E2E: both types visible; dismissing one keeps its card.

**Review checklist.** No duplicates; real trigger dates; elapsed time computed at render; 5-toast cap untouched; no toast for inactive clients or plans; five gates; docs impact already recorded in SPEC §3.11/§4.2.

---

## 12. Proposed next actions (waiting for approval)

1. **A11y fixes are implemented but not committed.** The three-commit plan is in §11; nothing is staged and the branch has no upstream yet.
2. **Before any push or merge:** commit the three changes on `feature/a11y-fixes`, then `git push -u origin feature/a11y-fixes`, then merge with `--no-ff` into `develop` and push `develop` — the new `AGENTS.md` §5 gate requires the branch to exist on `origin` before the merge.
3. **Docs stay uncommitted:** `README.md`, `ENGINEERING_NOTES.md`, `PROJECT_CONTEXT.md`, `SPEC.md` and this file go in with the batch per `AGENTS.md` §5. `AGENTS.md` also stays uncommitted (the outside edit).
4. **RADIO needs a decision.** See §10b.
5. **Next task, waiting for approval:** `T1c` (technical errors), on its own branch off `develop`.
