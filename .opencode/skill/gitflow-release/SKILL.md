---
name: gitflow-release
description: Use when starting a new feature branch, preparing a release, or handling a hotfix for the Ares Coach App project. Encodes the project's Gitflow branching model and Conventional Commits convention from SPEC.md §1 and AGENTS.md §5.
license: MIT
compatibility: opencode
---

# Gitflow Release Workflow

Read `SPEC.md` §1 (Tech Stack & Constraints — version control row) and §7 (Implementation Roadmap) before branching — milestones map to feature branches.

## Branching Model

- **`main`** — always production-ready. Never commit directly here.
- **`develop`** — integration branch. Finished features merge here first.
- **`feature/<milestone-slug>`** — one branch per milestone/task (e.g., `feature/client-list`, `feature/plan-builder-crud`). Branch from `develop`, merge back into `develop` when the task's quality gates (`AGENTS.md` §2) all pass.
- **`release/<version>`** — cut from `develop` when preparing a version (e.g., `release/v1.0`) for final testing/polish. Merges into both `main` and `develop` when done.
- **`hotfix/<description>`** — branched from `main` for urgent post-release fixes only. Merges into both `main` and `develop`.

## Step 1 — Starting a new task

1. Confirm which milestone (`SPEC.md` §7) this task belongs to.
2. Branch: `git checkout develop && git pull && git checkout -b feature/<milestone-slug>`.
3. If the task doesn't cleanly map to one of the nine milestones in `SPEC.md` §7, ask the user how to name the branch rather than guessing.

## Step 2 — Committing

Follow **Conventional Commits** exactly:

- `feat: <description>` — a new feature or capability.
- `fix: <description>` — a bug fix.
- `refactor: <description>` — code change with no behavior change.
- `test: <description>` — adding or modifying tests only.
- `chore: <description>` — tooling, config, dependency changes.

One logical change per commit — don't bundle an unrelated fix into a feature commit. Write the description in imperative mood ("add client archive action", not "added" or "adds").

## Step 3 — Finishing a feature branch

Before merging `feature/*` into `develop`:

- All of `AGENTS.md` §2's quality gates pass (lint, format, type-check, tests, a11y, security).
- Run the `accessibility-security-review` skill if the feature touches UI or user input.
- Merge via a pull request if the user's workflow uses one, or a direct merge if working solo — ask which, if unclear, the first time this comes up.

## Step 4 — Cutting a release

1. `git checkout develop && git checkout -b release/<version>`.
2. Only bug fixes and final polish happen on a release branch — no new features.
3. Merge into both `main` and `develop` when ready; tag the release on `main` (`git tag v<version>`).

## Step 5 — Hotfixes

1. `git checkout main && git checkout -b hotfix/<description>`.
2. Fix, test, merge into **both** `main` and `develop` — never just one, or `develop` silently drifts from what's actually in production.

## If the workflow doesn't fit

If a request seems to call for committing directly to `main` or `develop`, or skipping quality gates "just this once," don't comply silently — flag that it breaks the established Gitflow model and confirm with the user first.
