# REPO_STATE.md — handover

## 1. Header

- **Generated:** 2026-12-05 · **updated 2026-12-07** (after the T2 merge and push)
- **HEAD:** `2142f4f` — `Merge branch 'feature/t2-rule-compliance-cleanup' into develop`
- **Branch:** `develop`, merged and pushed at `2142f4f`; `feature/t2-rule-compliance-cleanup` is merged into it and pushed to `origin`
- **Baseline tag:** `claude-sync-2026-12-04` → `df1959a`, created 2026-12-04.
- **Previous baselines:** `claude-sync-2026-11-30-3` → `cd6c1eb`; `claude-sync-2026-11-30-2` → `1331bf5`; `claude-sync-2026-11-30` → `d5e2597`
- **Scope:** T2 — rule-compliance cleanup. Custom tags in the data layer, self-hosted fonts, no arbitrary values, no unsafe casts, file splits, dead files and unused dependencies removed.

## 2. Working tree

`git status --short` — only the six sync docs remain uncommitted (intentionally, `AGENTS.md` §5):

```
 M AGENTS.md
 M ENGINEERING_NOTES.md
 M PROJECT_CONTEXT.md
 M README.md
 M REPO_STATE.md
 M SPEC.md
```

Everything else that this handover describes is now in the nine T2 commits listed in section 3.

## 3. Commits since baseline

```
ce17de4 chore: delete dead files and the checkInDiff barrel
1359384 refactor(ui): split oversized components and share the remaining primitives
7e21c75 refactor(plans): extract the plan form fields and remove unsafe casts
1f027b0 refactor(progress): remove unsafe casts and share the progress dialogs
bf6b890 refactor(clients): move coach custom tags into the data layer
1b46004 refactor(data): split the fixture seed into per-entity modules
56de84a feat(styles): self-host the fonts and replace arbitrary values with tokens
064562d chore(tooling): ignore generated and lock files in lint and format
4be944b chore(deps): remove unused packages and add self-hosted fonts
d333063 Merge branch 'feature/t1-finish-milestone-7' into develop
61abfcb test(e2e): cover subscriptions and notifications flows
bd1e0e3 test(e2e): make the plan builder flow calendar-independent
ddcc314 test(e2e): scope shell locators to the sidebar
7f5d8a1 test(plans): replace hardcoded checkpoint dates with relative ones
134adfc fix(plans): invalidate compliance on plan mutations
a3240b9 fix(notifications): cap the toast stack so it clears page actions
f1691e0 Merge feature/milestone-7-subscriptions-notifications into develop
```

`f1691e0`–`d333063` are T1, merged into `develop`. The nine above it are T2; `2142f4f` merged them into `develop` with `--no-ff`, and both the feature branch and `develop` are **pushed to `origin`** (`origin/develop` = `2142f4f`).

## 4. Files changed since baseline

Committed (`git diff --stat df1959a..HEAD`): 67 files, 3,284 insertions, 5,045 deletions — T1 (12 files) plus the nine T2 commits, merged at `2142f4f`.

Uncommitted: the six sync docs only (no code).

## 5. Doc changes since baseline

- **`SPEC.md` §5 (Project Structure):** the tree is refreshed to 2026-12-05 — dead files and `tagStore` removed, the split fixtures and the new shared components listed, the five E2E specs listed.
- **`SPEC.md` §7 (Implementation Roadmap):** T1 and T2 marked done; Milestone 9 now includes the styling/animation/UX-practices improvement pass.
- **`AGENTS.md` §5 (Editing Behavior):** new rule that sync docs stay uncommitted between tasks and are committed once per batch.
- **`PROJECT_CONTEXT.md` §4 (Roadmap status):** T2 marked done with its full scope; §3.10 records the compliance-invalidation gap as fixed; §3.11 and §5 record the T2 decisions and the updated quality baseline; §7 Milestone 9 gains the styling/animation/UX pass.
- **`README.md`:** the "custom tags are the exception" claims are removed (the seam is now complete), the tag-merge rule is documented in the data model, T2 is marked done in the roadmap, and the font limitation is removed.
- **`ENGINEERING_NOTES.md`:** the file-size table becomes a before/after split table, the barrel/dead-file deviation and the unused-dependency list are closed, `tagStore` moves from "breaks the rule" to "fixed", the build-output section records the self-hosted fonts, and debt rows 4, 14, 15, 19, 20 and 21 are marked done.

## 6. Decisions recorded since baseline

- T1 merged into `develop` with `--no-ff` (`d333063`); T2 branched from it.
- All seven dialogs share a 90vh scroll cap through one `.dialog-scroll-body` class.
- `@supabase/supabase-js` removed; `framer-motion` retained because it is the declared animation stack for Milestone 9.
- Fonts stay self-hosted (`@fontsource-variable/montserrat`, `@fontsource-variable/cabin`) — SPEC §6 forbids a Google Fonts link.
- `tw-animate-css` is **kept**: the shadcn dialog, alert-dialog, popover and select primitives use its `animate-in` / `fade-in-0` / `zoom-in-95` classes, so removing it was a regression.
- `ids.ts` keeps its deterministic-UUID warning as a two-line `//` comment instead of a JSDoc block.
- Coach custom tags live in a coach-level `customTags` array on the fixture database; `registerCustomTags` stays internal to `src/data/clients.ts`.
- `seed.ts` becomes the assembler (`Database`, `createId`, `seedDatabase`, the `PlanType` re-export) over per-entity fixture modules — not a barrel.
- Shared UI is extracted rather than duplicated (`DialogFormActions`, `ConfirmDeleteDialog`, `CheckInTypeGroupSection`, `ClientTableHead`/`ClientRow`, `NutritionMealFields`, `WorkoutExerciseFields`, `OfferClientPicker`, `ProgressPhotoFields`, `MeasurementDetailsFields`).
- `as any` in the two plan content forms replaced with `unknown`.
- **Milestone 9 performance measurement uses both tools, by decision:** `chrome-devtools-mcp` for interactive traces, network waterfall and Lighthouse inspection during the pass, and a Playwright + CDP check in `tests/perf/` for repeatable numbers that run in CI.
- **Resource hints are scoped, never blanket:** `preload` names the two Latin woff2 files (with `crossorigin`) rather than a family, because `preload` bypasses `unicode-range` and would pull the unused Cyrillic/Vietnamese/Latin-ext subsets; no third-party `preconnect` is added because the app makes no third-party requests. A hint that shows no measurable gain is removed.
- **Fonts stay self-hosted** (confirmed again on 2026-12-07): the CDN's cross-site cache advantage is gone in current browsers and the static host is already an edge CDN, so the CDN buys nothing here while costing a third-party request and a wider CSP.

## 7. Quality gate table

| Gate                    | Result                                                                              |
| ----------------------- | ----------------------------------------------------------------------------------- |
| `oxlint`                | 0 warnings, 0 errors                                                                |
| `prettier --check .`    | clean (lockfile excluded via `.prettierignore`)                                     |
| `tsc -b --noEmit`       | 0 errors                                                                            |
| `vitest run`            | **295 passed / 295**, 35 files                                                      |
| `playwright test`       | **8 passed / 8** (appShell, clientsPage, planBuilder, subscriptions, notifications) |
| `pnpm build` (informal) | ok — 1,201.49 kB JS (353.22 kB gzip), 60.07 kB CSS (10.18 kB gzip)                  |

## 8. Project copies to refresh

`SPEC.md`, `AGENTS.md`, `PROJECT_CONTEXT.md`, `README.md`, `ENGINEERING_NOTES.md`, `REPO_STATE.md`.

## 9. Open questions

1. **Commit granularity for T2.** The proposed plan is nine commits (deps, tooling, styles, data split, custom tags, progress, plans, UI splits, dead files). The owner may prefer a single commit or a different grouping.
2. **When the sync docs get committed.** `SPEC.md`, `AGENTS.md`, `PROJECT_CONTEXT.md`, `README.md`, `ENGINEERING_NOTES.md` and `REPO_STATE.md` are refreshed and uncommitted, waiting for the batch-close decision under the new `AGENTS.md` §5 rule.
