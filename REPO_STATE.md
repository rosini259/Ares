# REPO_STATE.md — handover

> Generated 2026-12-16 by OpenCode for the **cleanup commit**: `readme-setup.md` is deleted and all six living documents are synced. The owner explicitly instructed a direct commit and push to `develop`, without a feature branch; this is a one-off exception, not a rule change.
> Baseline tag: `claude-sync-2026-12-08-2` (annotated, object `9fd75ed`) → commit `bd83ea1`, created 2026-12-08.
> Previous baseline: `claude-sync-2026-12-08` → `50f67bc`.

**Codes used in this report — plain words.**

| Code        | Meaning                                                                                                            |
| ----------- | ------------------------------------------------------------------------------------------------------------------ |
| Cleanup     | Delete `readme-setup.md` after every finding was fixed or received a roadmap pointer. **Done in this handover.**   |
| `M8`        | Milestone 8: Settings and coach profile. **Next task.**                                                            |
| `9.1`–`9.9` | Milestone 9 sub-tasks: activity log, search, architecture, performance, polish, accessibility, tests, CI, release. |
| `Q1`–`Q15`  | Persistent questions in section 9. Answered questions stay recorded; `Q11` is still open.                          |

---

## 1. Header

| Item             | Value                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| Generated        | 2026-12-16                                                                                       |
| Branch           | `develop` — direct commit explicitly requested by the owner                                      |
| HEAD at report   | `8a6ccbb` — `Merge branch 'feature/t5-edge-cases' into develop`                                  |
| New HEAD         | The cleanup commit created from this tree; its hash is reported in the task result               |
| Baseline tag     | `claude-sync-2026-12-08-2` → `bd83ea1` (2026-12-08)                                              |
| Previous tag     | `claude-sync-2026-12-08` → `50f67bc`                                                             |
| `origin/develop` | `8a6ccbb` before this task's approved direct push                                                |
| Working tree     | Six modified docs plus the staged `readme-setup.md` deletion, all included in the cleanup commit |

---

## 2. Working tree

`git status --short` before the cleanup commit:

```
 M AGENTS.md
 M ENGINEERING_NOTES.md
 M PROJECT_CONTEXT.md
 M README.md
 M REPO_STATE.md
 M SPEC.md
D  readme-setup.md
```

| Group         | Files                                                                                              | One-line reason                                                                                 |
| ------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Deleted file  | `readme-setup.md`                                                                                  | Its findings checklist already lives in `PROJECT_CONTEXT.md` §9 and every row is covered.       |
| Documentation | `SPEC.md`, `AGENTS.md`, `PROJECT_CONTEXT.md`, `README.md`, `ENGINEERING_NOTES.md`, `REPO_STATE.md` | Cleanup status, references, decision log, status blocks and this handover are updated together. |

No source, test, dependency or configuration file changed in this task. The documentation modifications also include the previously uncommitted T3/T5 sync batch, which closes with this push.

---

## 3. Commits since baseline

`git log --oneline bd83ea1..HEAD` before the cleanup commit:

```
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

The cleanup commit itself is `chore: delete readme-setup.md`, created directly on `develop` with the owner's explicit approval.

---

## 4. Files changed since baseline

**Committed (`bd83ea1..8a6ccbb`):** 105 files, `+3,014 / -888`, covering T1d, T2b, A11y fixes, T1c, T1b, T4, C2, T5 and their merges. Main areas: error screens, runtime notifications, accessibility tokens, plan activation, compliance cadence, edge-case fixes and their tests.

**Uncommitted before the cleanup commit:** 7 files, `+430 / -962`:

```
 AGENTS.md            |   4 +-
 ENGINEERING_NOTES.md | 209 +++++++++++------------
 PROJECT_CONTEXT.md   | 189 +++++++++++----------
 README.md            |  70 ++++----
 REPO_STATE.md        | 417 ++++++++++++++-----------------------------
 SPEC.md              |  78 +++++----
 readme-setup.md      | 425 -------------------------------------------
 7 files changed, 430 insertions(+), 962 deletions(-)
```

The document line counts above include the earlier T3/T5 sync edits, not only the cleanup edits.

---

## 5. Doc changes since baseline

| Document               | Sections                                                         | Old → new                                                                                                                                 |
| ---------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `SPEC.md`              | §3.6, §3.8, §3.11, §4.2, §7                                      | T3 is deferred, C2/T4/T5 rules and runtime-toast behaviour are authoritative, and roadmap item 12 now records the cleanup as done.        |
| `AGENTS.md`            | §5 sync docs, §6.1 documentation rules                           | `readme-setup.md` is removed from the sync-doc and update-queue references; all workflow and quality gates otherwise remain unchanged.    |
| `PROJECT_CONTEXT.md`   | §4 roadmap, §5 quality gate, §7 decisions, §9 findings checklist | Cleanup is done, the direct-to-`develop` exception is recorded, and the checklist remains the permanent replacement for the deleted file. |
| `README.md`            | Document status, Testing, Limitations, Roadmap                   | Counts are 364 unit/integration and 13 E2E tests; the cleanup row is done and Milestone 8 remains next.                                   |
| `ENGINEERING_NOTES.md` | Document status, §10–§12, §15 debt register, §17–§18 roadmap     | Completed debt and edge cases stay recorded, test counts are current, and the cleanup roadmap row is done.                                |
| `REPO_STATE.md`        | All                                                              | Rewritten for this cleanup handover.                                                                                                      |

---

## 6. Decisions recorded since baseline

Earlier owner decisions through 2026-12-15 remain unchanged. New on **2026-12-16**:

1. **Run the cleanup commit now.** Every `readme-setup.md` finding is fixed or has a roadmap pointer, and the checklist already lives in `PROJECT_CONTEXT.md` §9.
2. **Delete `readme-setup.md`.** `REPO_STATE_FOLLOWUP.md` does not exist, so there is no second file to remove.
3. **One-off direct-to-`develop` exception.** The owner explicitly instructed: delete the file, update the docs, commit and push directly to `develop`, without creating a feature branch. The feature-branch, push-before-merge and review-before-push rules remain unchanged for future tasks.
4. **Approved commit.** `chore: delete readme-setup.md`, containing the deleted file and the six updated living documents.

---

## 7. Quality gate table

Run on 2026-12-16 against the complete cleanup tree.

| Gate             | Command                      | Result                                                                 |
| ---------------- | ---------------------------- | ---------------------------------------------------------------------- |
| Lint             | `pnpm lint` (oxlint)         | **0 warnings, 0 errors**                                               |
| Format           | `pnpm format:check`          | **clean** — all matched files pass after Prettier fixed README         |
| Types            | `pnpm typecheck`             | **0 errors** (`tsc -b --noEmit`)                                       |
| Unit/integration | `pnpm test` (Vitest)         | **364 passed / 364**, 45 files, 0 failed                               |
| E2E              | `pnpm test:e2e` (Playwright) | **13 passed / 13**, 0 failed (Chromium)                                |
| Build (info)     | `pnpm build`                 | **ok** — 1,208.31 kB JS (355.08 kB gzip), 60.43 kB CSS (10.26 kB gzip) |

No test-count movement: this task changes documentation only.

---

## 8. Project copies to refresh

Replace these static copies in the Claude Project:

- `SPEC.md` — cleanup roadmap item is done.
- `AGENTS.md` — deleted-file references removed.
- `PROJECT_CONTEXT.md` — cleanup status and the one-off direct-push decision.
- `README.md` — cleanup row and status block.
- `ENGINEERING_NOTES.md` — cleanup roadmap row and status block.
- `REPO_STATE.md` — this handover.

---

## 9. Open questions

**Rule:** this table is persistent. Answered questions stay here with status **Answered — open for discussion**; they are never deleted.

| ID  | Question                  | Options                                                                                                                                                        | Answer / decision                                                                                                                                  | Status              | Date       |
| --- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ---------- |
| Q1  | T1b data contract         | **A.** One `syncCoachNotifications(coachId)` that archives and creates both toast types. **B.** Keep the sweep and add a separate `generatePlanOverdueToasts`. | **A.** One function in the shell, once per app open. Built and merged.                                                                             | **Answered — open** | 2026-12-08 |
| Q2  | Runtime toast dedupe      | **A.** Match type + client + plan type + trigger date (no schema change). **B.** Add `Toast.dedupeKey`.                                                        | **A.** `toastIssueKey` helper, no schema change. Built and merged.                                                                                 | **Answered — open** | 2026-12-08 |
| Q3  | `lint:tailwind` as a gate | **A.** Keep supplementary. **B.** Make it a sixth gate. **C.** Replace it with a targeted no-arbitrary-values check.                                           | **A + C.** Targeted script in pre-push; `lint:tailwind` stays supplementary; not a sixth gate.                                                     | **Answered — open** | 2026-12-08 |
| Q4  | Cleanup commit timing     | **A.** Covered = fixed or a roadmap pointer. **B.** Covered = fixed. **C.** Delete now.                                                                        | **A.** Checklist moved to `PROJECT_CONTEXT.md` §9; `readme-setup.md` deleted on 2026-12-16.                                                        | **Answered — open** | 2026-12-08 |
| Q5  | T3 parked questions       | The three questions recorded in `PROJECT_CONTEXT.md` §4.                                                                                                       | **Closed:** one value or a note; block future/pre-start dates, allow same-day repeats; empty plan selectable, no submit. Kept for the future task. | **Answered — open** | 2026-12-08 |
| Q6  | Merged feature branches   | **A.** Keep them. **B.** Delete merged local/remote feature branches after approval.                                                                           | **A.** Keep them. No branch deletion step.                                                                                                         | **Answered — open** | 2026-12-09 |
| Q7  | Accessibility findings    | Fix the measured contrast, heading-order and notification-label failures now, or fold them into **9.6**?                                                       | **Split.** The **A11y fixes** task fixed the tokens, headings and label. Structural work stays in **9.6**.                                         | **Answered — open** | 2026-12-09 |
| Q8  | Measurement tool for 9.4  | **A.** Measure with Playwright on the production build. **B.** Install `chrome-devtools-mcp` before 9.4.                                                       | **A.** Playwright + CDP against the production build. Install the other tool later only if interactive traces are needed.                          | **Answered — open** | 2026-12-09 |
| Q9  | Toast close button        | **A.** X persists `dismissed`. **B.** X hides the popup for the session only; "Don't show again" is the only dismissing control.                               | **B.** Closing a popup must not change the notification. **For Claude:** is a purely visual close acceptable from an accessibility/product view?   | **Answered — open** | 2026-12-09 |
| Q10 | Popup dismiss latency     | **A.** Disable structural sharing on the Notifications query. **B.** Return copies from the data layer now.                                                    | **A.** `structuralSharing: false`; returning copies is scheduled for 9.3. **For Claude:** does this risk hiding a real change later?               | **Answered — open** | 2026-12-09 |
| Q11 | Per-screen query errors   | **A.** Keep per-screen recovery in **9.5**. **B.** Pull it forward as its own task before Milestone 8.                                                         | **Not decided.** The global safety net ships; the gap is documented in `README.md` and `ENGINEERING_NOTES.md`.                                     | **Open**            | 2026-12-14 |
| Q12 | Overdue-plan filter (T1b) | **A.** Only active assigned plans raise `plan_overdue`. **B.** Every assigned plan.                                                                            | **A.** Active assigned plans only; a replaced plan never nags.                                                                                     | **Answered — open** | 2026-12-14 |
| Q13 | Manual check-in entry     | **A.** Build T3 now. **B.** Defer it until clients use the app in Release 2.                                                                                   | **B.** Deferred 2026-12-15. Design and validation rules kept as reference.                                                                         | **Answered — open** | 2026-12-15 |
| Q14 | Decimal nutrition targets | **A.** Reject decimals with `.int()` so the strict meal-sum check is exact. **B.** Keep decimals and compare with a tolerance.                                 | **A.** Whole-number calories and macros; `targetWater` stays decimal. **For Claude:** is per-meal rounding ever needed for real food data in v2?   | **Answered — open** | 2026-12-15 |
| Q15 | Cleanup branch exception  | **A.** Normal feature branch and merge approval. **B.** One-off direct commit and push to `develop`, explicitly instructed by the owner.                       | **B.** Used for this cleanup only. The normal feature-branch and review gates remain in force for later tasks.                                     | **Answered — open** | 2026-12-16 |

---

## 10. Next actions

1. **Cleanup commit:** done and pushed directly to `develop` as explicitly instructed by the owner.
2. **Next task:** **Milestone 8 — Settings and Coach Profile**, using the normal feature-branch workflow unless the owner explicitly decides otherwise again.
3. **Q11 remains open:** whether per-screen query error states should be pulled forward from **9.5**.
