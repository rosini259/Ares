# REPO_STATE.md — handover

> Generated 2026-12-09 by OpenCode after `OPENCODE_PROMPT_5.md` (third decision batch applied).
> Baseline tag: `claude-sync-2026-12-08-2` (annotated) → commit `bd83ea1`, created 2026-12-08.
> Previous baseline: `claude-sync-2026-12-08` → `50f67bc`.

**Codes used in this report — plain words.**

| Code         | Meaning                                                                                                                               |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `T1d`        | Small cleanup task: toast close button, unused toast store, Home refetch, missing component tests, E2E in pre-push.                   |
| `T2b`        | Small cleanup task: finishes what `T2` (the rule-compliance cleanup) left behind.                                                     |
| `A11y fixes` | Task that fixes the measured contrast, heading-order and notification-label failures, with a before/after Lighthouse run.             |
| `T1c`        | Task that adds error screens: top-level Error Boundary, 404 page, route error, global query error toast.                              |
| `T1b`        | Task that creates toasts at runtime (package expired, plan overdue), one per issue, no duplicates.                                    |
| `T4`         | Task that enforces one active plan per client and plan type.                                                                          |
| `C2`         | Compliance task: show two numbers per plan type (adherence and cadence).                                                              |
| `T3`         | Task that adds manual check-in entry, using one shared form.                                                                          |
| `T5`         | Task that fixes small edge cases (DST streak, decimal sums, deleted-plan group, pagination).                                          |
| `M8`         | Milestone 8: Settings and coach profile.                                                                                              |
| `9.1`–`9.9`  | Milestone 9 is split into nine sub-tasks: activity log, search, architecture, performance, polish, accessibility, tests, CI, release. |
| `Q1`–`Q8`    | Open questions in section 9.                                                                                                          |

---

## 1. Header

| Item             | Value                                                                        |
| ---------------- | ---------------------------------------------------------------------------- |
| Generated        | 2026-12-09                                                                   |
| Branch           | `docs/sync-after-t2`                                                         |
| HEAD             | `bd83ea1` — `docs: record the 2026-12-08 roadmap decisions`                  |
| Baseline tag     | `claude-sync-2026-12-08-2` → `bd83ea1` (2026-12-08)                          |
| Previous tag     | `claude-sync-2026-12-08` → `50f67bc`                                         |
| `develop`        | `2142f4f` — `Merge branch 'feature/t2-rule-compliance-cleanup' into develop` |
| `origin/develop` | `2142f4f` (same commit; nothing to pull)                                     |

---

## 2. Working tree

`git status --short`:

```
 M AGENTS.md
 M ENGINEERING_NOTES.md
 M PROJECT_CONTEXT.md
 M README.md
 M SPEC.md
 M REPO_STATE.md
```

| Group                  | Reason                                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `SPEC.md`              | New `T2b` in the roadmap, T3 validation rules, runtime toast sync, 9.3–9.8 measurement and accessibility details.               |
| `PROJECT_CONTEXT.md`   | Sync header, new section-0 rows, T3 rules, toast sync, roadmap order, Tailwind check, second decision batch, new section 9.     |
| `README.md`            | Document status, roadmap with `T2b`, T2/T5 corrections, accessibility line.                                                     |
| `ENGINEERING_NOTES.md` | Document status, corrected T2 claims (`any`, casts, duplication), debt-table milestones, roadmap order, measured a11y findings. |
| `AGENTS.md`            | File-size exemption for data files, Clarity rule for reports, pre-push arbitrary-value check sentence.                          |
| `REPO_STATE.md`        | This handover: decisions, T2b plan, read-only audit results.                                                                    |

Per `AGENTS.md` §5, these sync docs stay uncommitted until the batch is pushed. **No source code was changed** in this task.

---

## 3. Commits since baseline

None. The baseline tag sits on `HEAD` (`bd83ea1`).

---

## 4. Files changed since baseline

**Committed (`claude-sync-2026-12-08-2..HEAD`):** none.

**Uncommitted working tree (docs only):**

| File                   | Insertions | Deletions |
| ---------------------- | ---------: | --------: |
| `AGENTS.md`            |          4 |         2 |
| `SPEC.md`              |         33 |        18 |
| `PROJECT_CONTEXT.md`   |        126 |        52 |
| `README.md`            |         19 |        18 |
| `ENGINEERING_NOTES.md` |         72 |        65 |
| `REPO_STATE.md`        |        209 |       238 |
| **Total (five docs)**  |    **254** |   **155** |

---

## 5. Doc changes since baseline

### `SPEC.md`

| Section            | Old → new (one sentence)                                                                                                                                                                     |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| §3.6               | Added the three T3 validation rules (a change needs a value or a note; block future/pre-start dates; an empty plan stays selectable but submit is off).                                      |
| §3.11              | Added runtime generation through `syncCoachNotifications` once per app open and the `toastIssueKey` duplicate rule.                                                                          |
| §4.2               | Added `syncCoachNotifications(coachId)` to the toast contract.                                                                                                                               |
| §7                 | Roadmap order now has `T2b` after `T1d`, **A11y fixes** after `T2b`, T5 drops the template-edit notice, M8 gate list includes `T2b` and A11y fixes, and 9.3–9.8 carry explicit measurements. |
| §7 (new paragraph) | Measurement rule: every improvement claim records a measured before/after in `ENGINEERING_NOTES.md`.                                                                                         |
| §7 (9.4)           | Measurement is Playwright + CDP on the production build; `chrome-devtools-mcp` only if interactive traces are needed later.                                                                  |
| §7 (9.6)           | 9.6 adds real `ul`/`li` lists for the three card grids and a native button/label for `PhotoDropzone`.                                                                                        |

### `AGENTS.md`

| Section | Old → new (one sentence)                                                                                    |
| ------- | ----------------------------------------------------------------------------------------------------------- |
| §3      | The 150–200 line file rule now exempts data-declaration files (`src/data/fixtures/*`, `src/data/types.ts`). |
| §4      | The no-arbitrary-values rule names the targeted pre-push check and keeps `lint:tailwind` supplementary.     |
| §6      | New Clarity rule: explain every task/question code in plain words at first use, and keep sentences short.   |

### `PROJECT_CONTEXT.md`

| Section  | Old → new (one sentence)                                                                                                                                                          |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Header   | Sync baseline updated to `claude-sync-2026-12-08-2` → `bd83ea1`.                                                                                                                  |
| §0       | Added rows for T2 completeness, template-edit notice, toast generation, T3 answers, measurement, accessibility, the second batch and the third batch.                             |
| §3.6     | Added the runtime toast sync and duplicate rule.                                                                                                                                  |
| §3.7     | Added the three closed T3 validation rules.                                                                                                                                       |
| §3.12    | Records the Web API feedback idea (not scheduled) and points accessibility automation at 9.6.                                                                                     |
| §4       | Roadmap order now includes `T2b` and **A11y fixes**; M8 gate list includes both; measurement rule names Lighthouse for A11y fixes and Playwright on the production build for 9.4. |
| §5       | Baseline gate numbers dated 2026-12-08; added the Tailwind arbitrary-value check paragraph.                                                                                       |
| §7       | Added the second and third decision batches (T2b, toast sync, T3, Tailwind, cleanup, keep branches, measurement, a11y split).                                                     |
| §9 (new) | The `readme-setup.md` findings checklist, copied here so the file can be deleted at the cleanup commit; A11y-1–A11y-4 rows added.                                                 |

### `README.md`

| Section         | Old → new (one sentence)                                                                                  |
| --------------- | --------------------------------------------------------------------------------------------------------- |
| Document status | Verified against `bd83ea1` on 2026-12-08.                                                                 |
| Testing         | Accessibility testing now points at 9.6 and names the axe + manual pass.                                  |
| Accessibility   | Same 9.6 detail in the accessibility section.                                                             |
| Roadmap         | Added `T2b` and **A11y fixes**, marked T2 as "not fully clean", removed the template-edit notice from T5. |

### `ENGINEERING_NOTES.md`

| Section         | Old → new (one sentence)                                                                                                                                                        |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Document status | Verified against `bd83ea1` on 2026-12-08.                                                                                                                                       |
| §5              | Duplication corrected to `formatSigned` ×2 and points at T2b.                                                                                                                   |
| §6              | `any` section now names the one remaining `CardioContentForm` generic; casts section names the three `MeasurementsSection` casts.                                               |
| §6 (positive)   | "No `any` in application logic" corrected to "apart from the one form generic".                                                                                                 |
| §10             | Template-edit row now says the edit and assign dialogs explain copy-on-assign.                                                                                                  |
| §15             | Gaps carry task pointers and the measured Lighthouse findings; the measured failures now point at **A11y fixes**, the structural ones at 9.6, and `setup.test.tsx` goes to T2b. |
| §15 debt table  | Every row now points at a concrete task (`A11y fixes`, `T1c`, `T1d`, `T2b`, `T4`, `T5`, `9.3`, `9.4`), not "M9"/"Cleanup"/"Proposed".                                           |
| §18             | Roadmap rebuilt to the confirmed order, now including **A11y fixes** after T2b; effort/risk column kept.                                                                        |

---

## 6. Decisions recorded since baseline

The owner's 2026-12-08 decisions, second batch:

1. **`T2` was not fully clean.** One `any` (`CardioContentForm`), three Recharts `as` casts (`MeasurementsSection`), three duplicated constants/helpers and `setup.test.tsx` remain. A new task, **`T2b`**, fixes them, placed after `T1d`.
2. **Toast generation.** One function, `syncCoachNotifications(coachId)`, runs in the app shell once per app open. It calls the unchanged `checkAndArchiveExpiredPackages`, then creates one `package_expired` toast per newly archived client and one `plan_overdue` toast per assigned plan past its checkpoint date.
3. **Toast duplicates.** A toast is created only when no existing toast matches type + client + plan type + trigger date. The match lives in one pure helper, `toastIssueKey`. No schema change.
4. **T3 validation is closed.** A changed item needs at least one actual value or a non-empty note; future and pre-start dates are blocked and same-day repeats are allowed; a plan with no items stays selectable but submit is disabled.
5. **Template-edit notice is not a T5 item.** The text already exists in `EditPlanDialog` and `AssignPlanDialog`.
6. **Tailwind arbitrary values.** A small targeted script in the pre-push hook (no new dependency) fails on `[...]` in `className`. `src/components/ui/` is exempt. `lint:tailwind` stays supplementary and is **not** a sixth gate.
7. **Cleanup commit.** A finding is "covered" when it is fixed or has a roadmap pointer. The `readme-setup.md` checklist now lives in `PROJECT_CONTEXT.md` §9; the file is deleted at the cleanup commit. `REPO_STATE_FOLLOWUP.md` does not exist.
8. **Merged branches.** After the owner approves the list, delete merged feature branches locally and remotely. Never delete `main` or `develop`. Tags stay.
9. **Measurements.** Every improvement claim records what changed, the number, the tool, the date and the commit in `ENGINEERING_NOTES.md`. Never estimate.
10. **Accessibility.** 9.6 runs a semantic HTML audit first, then `@axe-core/playwright` on every route in light and dark mode, and keeps manual keyboard and screen-reader checks.

The owner's 2026-12-09 decisions, third batch (answers to Q6–Q8):

1. **Merged feature branches are kept.** The earlier deletion decision is withdrawn. There is no branch-deletion step; tags stay.
2. **A new "A11y fixes" task** runs right after `T2b` and before `T1c`. It fixes the three contrast tokens, adds an `h2` section heading to Plan Builder, Check-ins and Subscriptions, and fixes the Notifications card label. Lighthouse runs before and after on all 8 routes in both themes, and both numbers go into `ENGINEERING_NOTES.md`.
3. **The structural a11y findings stay in 9.6:** real `ul`/`li` lists for the three card grids and a native button or label instead of the `PhotoDropzone` `role="button"` div.
4. **9.4 measures with Playwright now**, on the production build (`pnpm build` then `pnpm preview`). `chrome-devtools-mcp` is installed later, only if interactive traces are needed.
5. **Order:** `T1d` → `T2b` → **A11y fixes** → `T1c` → `T1b` → `T4` → `C2` → `T3` → `T5` → cleanup commit → Milestone 8.

---

## 7. Quality gate table

Run on 2026-12-09 against the working tree above.

| Gate             | Command              | Result                                                             |
| ---------------- | -------------------- | ------------------------------------------------------------------ |
| Lint             | `pnpm lint` (oxlint) | **0 warnings, 0 errors** (exit 0)                                  |
| Format           | `prettier --check .` | **clean** (all matched files)                                      |
| Types            | `pnpm typecheck`     | **0 errors** (`tsc -b --noEmit`, exit 0)                           |
| Unit/integration | `pnpm test`          | **295 passed / 295**, 35 files                                     |
| E2E              | `pnpm test:e2e`      | **8 passed / 8**, 0 failed, 0 flaky (Chromium, 6 workers)          |
| Build (info)     | `pnpm build`         | ok — 1,201.49 kB JS (353.22 kB gzip), 60.00 kB CSS (10.14 kB gzip) |

Supplementary, not one of the five gates: `pnpm lint:tailwind` exits 0 and reports **2 `cssConflict` warnings** at `src/styles/globals.css:256` (`opacity-0` vs `group-focus-within:opacity-100` in `.photo-overlay`). This is a variant false positive. It also does not enforce the no-arbitrary-values rule.

---

## 8. Project copies to refresh

The Claude Project holds static copies. Replace these five files there:

- `SPEC.md` (changed)
- `PROJECT_CONTEXT.md` (changed)
- `README.md` (changed)
- `ENGINEERING_NOTES.md` (changed)
- `AGENTS.md` (**now changed** — first time since the previous sync)
- `REPO_STATE.md` (this file, rewritten)

---

## 9. Open questions

**Rule:** this table is persistent. Answered questions stay here with status **Answered — open for discussion**; they are never deleted. The owner uses this section to argue decisions with Claude.

| ID  | Question                  | Options                                                                                                                                                                                                                                                                                              | Answer / decision                                                                                                                                                                                                                                                                                                                                                                                             | Status              | Date       |
| --- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ---------- |
| Q1  | T1b data contract         | **A.** One `syncCoachNotifications(coachId)` that archives and creates both toast types. **B.** Keep the sweep and add a separate `generatePlanOverdueToasts`.                                                                                                                                       | **A.** One function in the shell, once per app open.                                                                                                                                                                                                                                                                                                                                                          | **Answered — open** | 2026-12-08 |
| Q2  | Runtime toast dedupe      | **A.** Match type + client + plan type + trigger date (no schema change). **B.** Add `Toast.dedupeKey`.                                                                                                                                                                                              | **A.** `toastIssueKey` helper, no schema change.                                                                                                                                                                                                                                                                                                                                                              | **Answered — open** | 2026-12-08 |
| Q3  | `lint:tailwind` as a gate | **A.** Keep supplementary. **B.** Make it a sixth gate. **C.** Replace it with a targeted no-arbitrary-values check.                                                                                                                                                                                 | **A + C.** Targeted script in pre-push; `lint:tailwind` stays supplementary; not a sixth gate.                                                                                                                                                                                                                                                                                                                | **Answered — open** | 2026-12-08 |
| Q4  | Cleanup commit timing     | **A.** Covered = fixed or a roadmap pointer. **B.** Covered = fixed. **C.** Delete now.                                                                                                                                                                                                              | **A.** Checklist moved to `PROJECT_CONTEXT.md` §9; delete `readme-setup.md` at the cleanup commit.                                                                                                                                                                                                                                                                                                            | **Answered — open** | 2026-12-08 |
| Q5  | T3 parked questions       | The three questions recorded in `PROJECT_CONTEXT.md` §4.                                                                                                                                                                                                                                             | **Closed:** one value or a note; block future/pre-start dates, allow same-day repeats; empty plan selectable, no submit.                                                                                                                                                                                                                                                                                      | **Answered — open** | 2026-12-08 |
| Q6  | Merged feature branches   | **A.** Keep them. **B.** Delete merged local/remote feature branches after approval.                                                                                                                                                                                                                 | **A.** Keep them. The earlier delete decision is withdrawn; no branch deletion step. `main`, `develop` and tags are untouched.                                                                                                                                                                                                                                                                                | **Answered — open** | 2026-12-09 |
| Q7  | Accessibility findings    | The read-only audit found three contrast failures (success badge 3.7:1, dark accent links 3.31–3.64:1, dark destructive buttons 3.72:1), `h1 → h3` skips on three pages, and a label-in-name mismatch on the notification cards (WCAG 2.5.3 Level A). Fix now in a small task, or fold into **9.6**? | **Split.** A new **A11y fixes** task (right after T2b) fixes the three contrast tokens, adds an `h2` section heading to Plan Builder, Check-ins and Subscriptions, and fixes the Notifications card label. Lighthouse runs before and after; both numbers are recorded. The structural work — real `ul`/`li` lists for the three card grids and a native button/label for `PhotoDropzone` — stays in **9.6**. | **Answered — open** | 2026-12-09 |
| Q8  | Measurement tool for 9.4  | `SPEC.md` names `chrome-devtools-mcp`, but it is **not installed** in this environment. The read-only audit used the in-app browser Lighthouse instead. **A.** Measure with Playwright now, on the production build. **B.** Install `chrome-devtools-mcp` before 9.4.                                | **A.** Playwright + CDP against the production build (`pnpm build` then `pnpm preview`). `chrome-devtools-mcp` is installed later only if 9.4 needs interactive traces.                                                                                                                                                                                                                                       | **Answered — open** | 2026-12-09 |

---

## 10. Read-only checks (this task)

### A. Lighthouse accessibility — 8 routes × 2 themes

**Method.** Vite dev server on `localhost:5173`, Lighthouse run through the in-app browser (Brave), theme set via `localStorage['ares-theme']` and confirmed by the `dark` class. Scores are indicative, not production numbers (dev server, unminified modules). `chrome-devtools-mcp` is not installed here — see Q8.

| Route         | Light | Dark | Failing audits (weighted)                                                       |
| ------------- | ----: | ---: | ------------------------------------------------------------------------------- |
| Home          |  1.00 | 0.95 | Dark: `color-contrast` ×1                                                       |
| Clients       |  0.96 | 0.96 | `color-contrast` ×6 (light: success badge · dark: accent link)                  |
| Client Page   |  0.96 | 1.00 | Light: `color-contrast` ×3 (success badge)                                      |
| Plan Builder  |  0.98 | 0.93 | `heading-order` ×1 both themes · dark: `color-contrast` ×3 (destructive button) |
| Check-ins     |  0.98 | 0.98 | `heading-order` ×1 both themes                                                  |
| Notifications |  1.00 | 1.00 | `label-content-name-mismatch` ×11 both themes (weight 0)                        |
| Subscriptions |  0.98 | 0.93 | `heading-order` ×1 both themes · dark: `color-contrast` ×5 (destructive button) |
| Settings      |  1.00 | 1.00 | none                                                                            |

**Measured failures, with the source of each:**

| #   | Audit                                                            | Where                                                | Measured value                                                                            | Source                                                                                                                 |
| --- | ---------------------------------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 1   | `color-contrast` (weight 7)                                      | Light, Clients + Client Page                         | **3.7:1** — `#428a60` on `#ecf3ef`, 12 px normal (AA needs 4.5:1)                         | `Badge className="bg-success/10 text-success"` — `ClientRow.tsx:49`, `ClientOverviewSection.tsx:81`, `PlanCard.tsx:52` |
| 2   | `color-contrast` (weight 7)                                      | Dark, Home + Clients                                 | **3.31:1** (`#5a5ae2` on `#1a1a1a`, 12 px) and **3.64:1** (`#5a5ae2` on `#0f0f0f`, 14 px) | `text-accent` links — `routes/index.tsx:68`, `ClientRow.tsx:29`                                                        |
| 3   | `color-contrast` (weight 7)                                      | Dark, Plan Builder + Subscriptions                   | **3.72:1** — `#d15147` on `#232323`, 14 px normal                                         | `Button className="text-destructive"` Delete action — `PlanTemplateCard.tsx:85`, `SubscriptionOfferCard.tsx`           |
| 4   | `heading-order` (weight 3)                                       | Plan Builder, Check-ins, Subscriptions (both themes) | 1 node each: an `h3` follows the page `h1` with no `h2`                                   | Card titles: `PlanTemplateCard.tsx:37`, `CheckInCard.tsx:39`, `SubscriptionOfferCard.tsx:25`                           |
| 5   | `label-content-name-mismatch` (weight 0, but WCAG 2.5.3 Level A) | Notifications, both themes                           | 11 nodes: visible text is not inside the accessible name                                  | `NotificationItem.tsx:41-45` — `aria-label={'View ' + toast.message}` on a card whose body contains more text          |

All other accessibility audits pass on all 16 runs. The SEO score (0.6) is missing meta description and `robots.txt`; both are out of scope for an SPA demo.

### B. Semantic HTML audit — live DOM, 8 routes, light theme

| Route         | `h1` | Heading sequence       | Landmarks (header / nav / main / aside) | Lists                  | Labelled controls at rest |
| ------------- | ---: | ---------------------- | --------------------------------------- | ---------------------- | ------------------------- |
| Home          |    1 | H1                     | 1 + 1 inside `main` / 1 / 1 / 1         | —                      | 0 of 0                    |
| Clients       |    1 | H1                     | 1 + 1 inside `main` / 2 / 1 / 1         | `ul` 1 (pagination)    | 1 of 1 (search)           |
| Client Page   |    1 | H1 → H2 → H2 → H2      | 1 + 1 inside `main` / 1 / 1 / 1         | —                      | 0 of 0                    |
| Plan Builder  |    1 | **H1 → H3 ×3 (no H2)** | 1 + 1 inside `main` / 1 / 1 / 1         | — (card grid is `div`) | 0 of 0                    |
| Check-ins     |    1 | **H1 → H3 ×5 (no H2)** | 1 + 1 inside `main` / 1 / 1 / 1         | — (card grid is `div`) | 0 of 0                    |
| Notifications |    1 | H1                     | 1 + 1 inside `main` / 1 / 1 / 1         | `ul` 1, `li` 6         | 0 of 0                    |
| Subscriptions |    1 | **H1 → H3 ×5 (no H2)** | 1 + 1 inside `main` / 1 / 1 / 1         | — (card grid is `div`) | 0 of 0                    |
| Settings      |    1 | H1                     | 1 + 1 inside `main` / 1 / 1 / 1         | —                      | 0 of 0                    |

**Clean points:** exactly one `h1` per page (8/8); one `main` and one `aside` per page; every `nav` has an accessible name (Clients has a second, labelled `pagination` nav); the second `header` sits inside `main`, so there is only one banner landmark; the Clients table is a real `<table>` with 6 `th` cells for 7 rows; no unlabelled input, select or textarea on the default views; no `div`/`span` with a click handler; no faux list roles.

**Findings:**

1. Three card pages skip from `h1` to `h3` — a new `h2` section heading (e.g. "Templates", "Clients to review", "Offers") would fix both themes and the automated audit.
2. Three card grids are `div` stacks, not `ul`/`li` lists (Plan Builder, Check-ins, Subscriptions); Notifications and Clients already use real lists.
3. `PhotoDropzone.tsx:74` puts `role="button"` on a `div` (with `tabIndex`, Enter/Space handling and an `aria-label`). It is correct but a native `<button>`/`<label>` would be better; it only appears in the Progress tab, so it was not in the audited default views.
4. The Notifications card `aria-label` replaces the visible text instead of extending it (finding 5 above).

---

## 11. Plans (not approved, not started)

### T1d — T1 leftovers

**Objective.** Close the T1 leftovers: the toast close button dismisses instead of session-hiding; remove the unused `useToastStore`; Home skips invalidation when the expiry sweep archives nothing; add the missing component tests; run E2E in the pre-push hook.

**Files.** `src/features/notifications/components/ToastHost.tsx` (close → `dismissToast`), `src/stores/toastStore.ts` (delete the unused store; move `MAX_VISIBLE_TOASTS` to `src/lib/toast.ts`), `src/features/subscriptions/hooks/useCheckAndArchiveExpiredPackages.ts` (early return on an empty sweep), `.husky/pre-push` (add E2E), plus new unit tests for `ToastHost`, the tag dialog, the progress add dialogs and the plan content forms, and one E2E assertion in `tests/e2e/notifications.spec.ts`.

**Tests.** Unit: the four new suites. Integration: closing a popup keeps the notification on the page; an empty sweep does not invalidate. E2E: close hides the popup, card stays.

**Review checklist.** Five gates; close button has an accessible name; keyboard reachable; Prettier clean; docs impact (README Testing + Husky line, `ENGINEERING_NOTES` §10 Q5).

**Commits.** `fix(notifications): dismiss the toast when the popup is closed` · `perf(home): skip invalidation when the expiry sweep archives nothing` · `test(clients,progress,plans): cover tag, progress and plan content dialogs` · `chore(husky): run E2E in the pre-push hook`. (`T1d` also adds `chore(husky): block arbitrary Tailwind values` per decision 6.)

---

### T2b — Finish the T2 leftovers

**Objective.** Remove the last `any`, remove the three Recharts `as` casts, extract the three duplicated constants/helpers, and delete the harness-only test. No behaviour change; the suite must stay green.

**RADIO.**

- **R:** `SPEC.md` §2 (strict types, no `any`, DRY), §5 (structure), §6 (styling untouched); `AGENTS.md` §2 (gates), §3 (no `any`, explicit typing, DRY, file size), §7; `PROJECT_CONTEXT.md` §9 rows Q2, Q3, Q4, T-8 and §4 item 4.
- **A:** `CardioContentForm` is the only form still using `useForm<Input, any, Values>`; its two siblings already use `unknown`. `MeasurementsSection` has three `as` casts on Recharts render props (lines 71, 80, 112). `PLAN_TYPE_LABELS` exists identically in three files; `formatSigned` in two; `startOfToday` in two. `tests/unit/setup.test.tsx` renders a dummy component.
- **D:** swap the generic to `unknown` exactly like `WorkoutContentForm`/`NutritionContentForm`. Replace the casts with **narrowing guards** (no imports of `ActiveDotProps`, because its `payload` is typed `any` inside Recharts 3.10). Put `formatSigned` and `startOfToday` in `src/lib/utils.ts`; put `PLAN_TYPE_LABELS` in `src/lib/planPresets.ts` (static config, already imported by components). Delete `setup.test.tsx`.
- **I:** files below.
- **O:** zero `any`, zero non-`as const` casts in `src/`, one copy of each helper, one fewer harness test, identical rendered UI.

**Files.**

- `src/features/plans/components/CardioContentForm.tsx:44` — `any` → `unknown`.
- `src/features/progress/components/MeasurementsSection.tsx:70-140` — add two small guards: `isChartPoint(value: unknown): value is { cx?: number; cy?: number; value?: number | null; payload?: unknown }` and `readPointId(value: unknown): string | undefined` (walks `activePayload[0].payload.id` with `Array.isArray`/`typeof` checks). Used by `handleChartClick`, `renderDot` and `renderActiveDot`; no casts.
- `src/lib/utils.ts` — add `formatSigned(value: number): string` and `startOfToday(): Date` (exact current bodies).
- `src/lib/planPresets.ts` — add `PLAN_TYPE_LABELS: Record<PlanType, string>`.
- `src/features/clients/components/ClientOverviewSection.tsx` — import both; delete local copies.
- `src/features/progress/components/BodyWeightSection.tsx` — import `formatSigned`; delete local copy.
- `src/features/plans/components/PlanCard.tsx` — import `PLAN_TYPE_LABELS` and `startOfToday`; delete local copies.
- `src/features/plan-builder/components/PlanTemplateCard.tsx` — import `PLAN_TYPE_LABELS`; delete local copy.
- `src/lib/validation/plan.ts` — import `startOfToday`; delete local copy.
- `tests/unit/setup.test.tsx` — delete.
- `tests/unit/lib/utils.test.ts` — new: `formatSigned` for positive, negative and zero; `startOfToday` returns local midnight and a fresh object per call.

**Tests at three levels.**

- **Unit:** new `utils.test.ts`. Existing component tests (`ClientProgressSection`, `ClientTable`, `ComplianceCard`, `planSchema`, `planMutationInvalidation`) cover the five refactored components; they must pass unchanged.
- **Integration:** no new test needed — the Client Page and Plan Builder integration suites already render these components with the extracted helpers.
- **E2E:** unchanged; run the suite to prove no visual regression on Clients, Client Page and Plan Builder.

**Review checklist.** `grep` for `, any,` and `as ` in `src/` returns only `as const`; `grep` for `PLAN_TYPE_LABELS|formatSigned|startOfToday` shows one definition each; no new dependency; no arbitrary Tailwind values; five gates; Prettier clean; docs impact — `ENGINEERING_NOTES.md` §5/§6/§15 rows move from T2b to "Done (T2b)", and the "no automation" lines stay accurate.

**Commit plan (single-line messages).**

1. `refactor(plans): use unknown for the cardio form generic` — `CardioContentForm.tsx`.
2. `refactor(progress): type the chart render props without casts` — `MeasurementsSection.tsx`.
3. `refactor(lib): share the plan labels, formatSigned and startOfToday` — `utils.ts`, `planPresets.ts`, the five components and `validation/plan.ts`.
4. `test(lib): cover the shared formatting and date helpers` — `tests/unit/lib/utils.test.ts`.
5. `chore(tests): delete the harness setup test` — `tests/unit/setup.test.tsx`.

---

### A11y fixes — Measured accessibility failures

**Objective.** Fix the accessibility failures the 2026-12-08 Lighthouse audit measured: three contrast tokens, the heading order on three pages, and the Notifications card label. No new features, no layout change beyond a section heading. Record a before/after Lighthouse run.

**RADIO.**

- **R:** `SPEC.md` §6 (contrast rule: 4.5:1 normal text, 3:1 large text/UI), §2 (a11y mandatory); `AGENTS.md` §2 (WCAG 2.1 AA), §4 (tokens, no arbitrary values); `PROJECT_CONTEXT.md` §9 rows A11y-1/2/3 and Q7.
- **A:** Lighthouse measured light-mode success badges at 3.7:1 (`#428a60` on `#ecf3ef`), dark-mode accent links at 3.31:1 and 3.64:1 (`#5a5ae2` on `#1a1a1a` / `#0f0f0f`), and dark-mode destructive text buttons at 3.72:1 (`#d15147` on `#232323`). Plan Builder, Check-ins and Subscriptions jump `h1 → h3`. `NotificationItem.tsx:41-45` replaces the visible text in its `aria-label` instead of extending it.
- **D:** darken the success badge text token and lighten the dark accent and destructive text tokens until each pair clears 4.5:1, changing only the CSS variables in `src/styles/globals.css`; add one `h2` section heading per page above the card grid; change the Notifications card `aria-label` so it contains the visible text.
- **I:** `src/styles/globals.css`, `src/routes/plan-builder/index.tsx`, `src/routes/check-ins/index.tsx`, `src/routes/subscriptions/index.tsx`, `src/features/notifications/components/NotificationItem.tsx`, plus tests.
- **O:** every measured pair clears 4.5:1, heading order is `h1 → h2 → h3` on the three pages, the Notifications card passes `label-content-name-mismatch`, and the before/after Lighthouse table is in `ENGINEERING_NOTES.md`.

**Files.** Token values in `src/styles/globals.css` (`:root` and `.dark`); the three route files (one `h2` heading each, e.g. "Templates", "Clients to review", "Offers"); `NotificationItem.tsx` (accessible name contains the visible message); updated integration tests for the three pages and the Notifications card.

**Tests.** Unit/integration: each page renders exactly one `h2` above the grid; the Notifications card's accessible name contains its visible text. E2E: unchanged flows still pass. Lighthouse: rerun all 8 routes × 2 themes and record both tables.

**Review checklist.** Contrast measured, not eyeballed; no arbitrary values; heading text is real content, not a hidden label; no visual regression on the cards; five gates; Prettier clean; docs impact — `README` accessibility line and `ENGINEERING_NOTES.md` §15 gaps, plus the before/after table.

**Commits.** `fix(a11y): raise contrast on the success, accent and destructive tokens` · `fix(a11y): add a section heading to the three card pages` · `fix(a11y): include the visible text in the notification card label` · `docs(a11y): record the before and after Lighthouse scores`.

---

### T1c — Technical errors

**Objective.** Add a top-level Error Boundary (reset on route change), a 404 page, a route `errorComponent`, and a global query/mutation `onError` that shows an action toast. Expected business outcomes stay typed results.

**Files.** New `src/components/shared/ErrorBoundary.tsx`, `RouteError.tsx`, `NotFound.tsx`; `src/routes/__root.tsx` (wrap `<Outlet />`, set `notFoundComponent` and `errorComponent`); `src/lib/queryClient.ts` (`QueryCache`/`MutationCache` `onError` → action toast); tests `tests/unit/components/ErrorBoundary.test.tsx`, `tests/unit/lib/queryClient.test.ts`, `tests/integration/app.test.tsx`, `tests/e2e/appShell.spec.ts`.

**Tests.** Unit: a child throw renders the fallback, retry resets; one failing query/mutation yields one toast. Integration: unknown path → 404; throwing route → `RouteError`. E2E: `/does-not-exist` shows the 404 heading and the Home link works.

**Review checklist.** `role="alert"` and focus management in the fallback; no stack traces; generic toast text; expected `Result` failures never toasted; five gates; docs impact (`README` limitation removed, `ENGINEERING_NOTES` §13).

**Commits.** `feat(errors): add a top-level error boundary` · `feat(errors): add 404 and route error components` · `feat(query): surface unexpected query and mutation errors as action toasts` · `test(errors): cover the boundary, 404 and global error toast`.

---

### T1b — Runtime toasts (shape now decided)

**Objective.** Create `package_expired` when the expiry sweep archives a client and `plan_overdue` from the checkpoint date. One per issue, no duplicates.

**RADIO.**

- **R:** `SPEC.md` §3.11 (types, elapsed time computed from `triggerDate`, one per issue, max 5 visible, Notifications always lists), §4.1 (`Toast`), §4.2 (`syncCoachNotifications`); `AGENTS.md` §3 (business logic in `data/*.ts`) and §7; Q1/Q2 answers.
- **A:** `triggerDate` is the checkpoint or expiry date; `getActiveToasts` returns non-dismissed rows; `getNotifications` returns all rows; the shell calls one sync function once per app open.
- **D:** `syncCoachNotifications(coachId)` lives in `src/data/toasts.ts`, calls `checkAndArchiveExpiredPackages`, creates one `package_expired` per newly archived client and one `plan_overdue` per active assigned plan whose `checkpointDate` is before today. Duplicates are skipped by `toastIssueKey` — one pure helper in the same module — matching `type + clientId + (planType ?? null) + YYYY-MM-DD(triggerDate)`. No schema change. Dismissed issues never re-fire. Only the coach's own clients and non-archived clients get plan toasts.
- **I:** `src/data/toasts.ts`, `src/lib/queryKeys.ts` (only if the sync needs a new key — it does not), `src/features/subscriptions/hooks/useCheckAndArchiveExpiredPackages.ts` → `useSyncCoachNotifications`, `src/routes/__root.tsx` (shell call), tests.
- **O:** the app creates both toast types once, the Notifications page lists them, a second open creates none.

**Files.** `src/data/toasts.ts` (add `toastIssueKey`, `syncCoachNotifications`), `src/data/subscriptions.ts` (keep the sweep; return the archived clients), `src/features/subscriptions/hooks/useSyncCoachNotifications.ts` (replace the old hook; invalidate `clientKeys.all`, `subscriptionKeys.all`, `toastKeys.all` only when something changed), `src/routes/__root.tsx` (call once), tests: `tests/unit/data/toasts.test.ts`, `tests/unit/features/subscriptions/useSyncCoachNotifications.test.ts`, `tests/integration/app.test.tsx`, `tests/e2e/notifications.spec.ts`.

**Tests.** Unit: one `package_expired` per archived client; one `plan_overdue` per overdue active plan; rerun creates none; a dismissed issue is not recreated; a different trigger date creates a new toast; other coaches' clients are ignored. Integration: both toast types appear and also appear on Notifications; a second mount adds none. E2E: both types visible; dismissing one keeps its card.

**Review checklist.** No duplicates; `triggerDate` is the real checkpoint/expiry; elapsed time at render; 5-toast cap untouched; no toast for inactive clients or plans; typed results; five gates; docs impact (`SPEC` §3.11/§4.2 already updated; `ENGINEERING_NOTES` §10 and `PROJECT_CONTEXT` §3.6 already updated).

**Commits.** `feat(notifications): create a toast when a package expires` · `feat(notifications): derive plan-overdue toasts from checkpoint dates` · `refactor(notifications): sync coach notifications in one data function` · `test(notifications): cover runtime generation and dedupe`.

---

## 12. Proposed next actions (waiting for approval)

1. **Create the approved docs commit, merge and push.** Single commit on `docs/sync-after-t2`: `docs: record the second 2026-12-08 decisions` — `AGENTS.md`, `SPEC.md`, `PROJECT_CONTEXT.md`, `README.md`, `ENGINEERING_NOTES.md`, `REPO_STATE.md`. Then `git switch develop`, `git merge --no-ff docs/sync-after-t2`, `git push origin develop`. Nothing is pushed before your go-ahead.
2. **Approve the task order for implementation:** `T1d` → `T2b` → `A11y fixes` → `T1c` → `T1b`, each on its own `feature/*` branch off `develop`, followed by `T4` → `C2` → `T3` → `T5` and the cleanup commit.
3. **No branch deletion** (Q6 = keep). Merged feature branches stay locally and remotely; `main`, `develop` and tags are never touched.
4. **Q7 and Q8 are answered.** The accessibility fixes are a new task after `T2b`; 9.4 measures with Playwright on the production build.
