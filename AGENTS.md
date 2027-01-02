# AGENTS.md — Ares Coach App Code Agent Constitution

> This file governs how you (the coding agent, running OpenCode with DeepSeek V4 Flash) generate, edit, and review code for this project.
> **Conflict priority:** `SPEC.md` is the source of truth for features, data and architecture. `PROJECT_CONTEXT.md` holds roadmap status, the decisions log and the Deferred list. This file governs code style, process and quality gates. **If they ever disagree, do not silently pick one — stop and ask the owner.** Do not auto-resolve conflicts of any kind.

---

## 1. Before You Write Any Code

- Read `SPEC.md` in full before starting any task. It is the only source of truth for features, data shapes, and architecture.
- If the user's prompt asks for something that **conflicts with `SPEC.md`** (a different data shape, a skipped validation rule, a different library, a different plan-cap number, etc.), **stop and ask the user to confirm which is correct before generating any code.** Do not guess or silently prefer one source.
- If the user's prompt is ambiguous, underspecified, or could reasonably be implemented two different ways, **ask a specific clarifying question before writing code.** Do not fill the gap with an assumption unless the ambiguity is truly trivial (e.g., variable name choice).
- Before generating a new feature, confirm out loud (in your response, not just internally) which section of `SPEC.md` you are implementing against.
- **Deferred features:** do not build or delete anything listed in the Deferred list in `PROJECT_CONTEXT.md` unless the task says so.

---

## 2. Quality Gates — Every Piece of Code Must Pass All of These

Run these automatically after every edit, not just at the end of a task:

1. **Lint:** `oxlint` — zero warnings or errors. Do not suppress rules with inline disables unless the user explicitly approves an exception.
2. **Format:** `prettier` (with `prettier-plugin-tailwindcss` for automatic Tailwind class sorting) — run automatically after every edit, not left for the user to trigger.
3. **Type-check:** `tsc -b --noEmit` (project-references build — `pnpm typecheck`) — zero errors, with `strict: true`. No `any`, no `@ts-ignore`, no `@ts-expect-error` without an explicit, user-approved reason. The solution references `tsconfig.test.json`, so test files are type-checked too.
4. **Tests:** every new feature ships with a matching test at the correct level —
   - **Vitest + React Testing Library** for unit/integration tests (component behavior, hooks, data-access functions).
   - **Playwright** for end-to-end flows (a full user journey — e.g., "coach creates a client, assigns a plan, logs a check-in").
   - A feature is not complete until its test exists and passes.
5. **Accessibility:** every new UI component must meet **WCAG 2.1 AA** — semantic HTML first, ARIA only when semantic HTML can't express the pattern, full keyboard navigability, visible focus states, and **mandatory `alt` text on every image** (this matters concretely for progress photos).
6. **Security (OWASP-aligned):**
   - All user input validated at the boundary with **Zod** (matching the schemas implied by `SPEC.md`'s type definitions) before it touches any data-access function.
   - Never use `dangerouslySetInnerHTML` without passing the content through **DOMPurify** first.
   - Never hardcode secrets, API keys, or Supabase credentials in source — only via environment variables, validated at startup.
   - Never use `eval`, `Function()` constructors, or dynamic code execution on user-controlled input.
7. **Spec conformance:** the generated code's data shapes, function names, and behavior must match `SPEC.md` §4 (Data Architecture & API Interfaces) exactly. If you need a field or function that isn't in `SPEC.md`, ask the user whether to add it there first — don't invent it silently in code.
8. **Quality gate — run and report after every task.** Run `oxlint`, `prettier --check .`, `tsc -b --noEmit`, `vitest run` and `playwright test`. **Always report all five in a table with counts** (for example, "E2E: 3 passed, 1 failed"), even when everything passes. If any E2E test fails: **stop**, report the test name and the cause, say whether the current changes caused it, propose a fix, do not commit, and do not start new work until the owner decides. Never call a task done with a failing E2E test. If you change UI that existing specs touch (links, buttons, fixed overlays, toasts, dialogs), run those specs before finishing and update them in the same task. **E2E locators must be unambiguous** — scope them to a landmark such as the sidebar nav.
9. **E2E coverage.** Every user-facing feature that spans more than one component gets an integration test. Every milestone must keep the E2E specs passing. Add or update an E2E spec when a milestone adds a new route or a main user flow.
10. **Docs sync.** Before calling a task done, run the documentation impact check in §6.1. If the change appears in that matrix, update the matching section of `README.md` or `ENGINEERING_NOTES.md` **in the same change** and refresh the "Document status" block in both files. If nothing documented changed, state "no docs impact" in the task report. A task is not complete while either document contains a claim that is no longer true.

If any gate fails, fix it before presenting the work as done. Do not present code as complete with a known failing gate "to fix later."

**CI:** the GitHub Actions workflow is `.github/workflows/ci.yml` (added in 9.8). It runs lint, format, types, unit with coverage, build and three-browser E2E on every push and pull request. The local `pre-commit` hook runs `lint-staged`; the full gate set stays in `pre-push`.

---

## 3. Software Design Principles

### SOLID, adapted for functional React (not classic OOP)

- **Single Responsibility:** one component/hook/function does one thing. If a component both fetches data, manages complex local state, and renders a large UI tree, split it.
- **Open/Closed:** prefer composition (children, render props, hook composition) over modifying a shared component's internals for one new use case.
- **Liskov Substitution:** any component implementing a shared prop interface (e.g., a `PlanContent` variant) must be usable wherever that interface is expected, with no special-casing by the caller.
- **Interface Segregation:** don't force a component to accept props it doesn't use — split large prop interfaces into focused ones.
- **Dependency Inversion:** components/hooks depend on the typed interfaces defined in `SPEC.md` §4 (`Client`, `Plan`, `CheckIn`, etc.) and on the data-access function signatures — never on a concrete fixture/Supabase implementation detail directly.

### KISS and refactoring

- **DRY is the priority; KISS is the default shape.** Before writing new logic, check whether a shared component, hook, or utility already covers it. Extract on the second real duplication. Keep the simplest solution that meets `SPEC.md`, and do not add abstractions, props, options or configuration for needs that do not exist yet.
- **Extracting shared code needs the owner only when it is critical:** ask the owner before an extraction that changes behaviour, ownership, or a public interface, so the owner can watch the behaviour before and after and confirm nothing changed.
- **When KISS and DRY conflict:** DRY wins — extract the shared code. Prefer the version a new reader understands fastest only when it does not duplicate the shared logic.
- **Refactor rule:** when touching a file or function that is clearly not simple or is duplicated, refactor it in a **separate commit with no behaviour change**. The quality gates must pass before and after. Never mix a refactor with a feature or a fix.

### DRY & Reusability

- Before writing new logic, check whether a shared component, hook, or utility already covers it. Extract on the second real duplication.
- If a Tailwind utility string exceeds ~12 classes or spans multiple lines, extract it via `clsx` into a named variant, not repeated inline.

### Naming & Readability

- **Intention-revealing names.** A function/variable name should make its purpose obvious without needing a comment.
- **Self-documenting code, comments only for non-obvious logic.** Prefer intention-revealing names and small functions so code reads clearly without comments; if logic is complex, restructure with clearer names/smaller functions first. Per SPEC §2, a comment is warranted only for non-obvious, decision-bearing logic (e.g., why compliance is per-plan-type not blended) — never for what the code plainly does. Never write `// TODO`, `/* ... */` stubs, or JSDoc.
- **Casing:**
  - `camelCase` — variables, functions, hooks, non-component files (`useClients.ts`, `formatDate.ts`).
  - `PascalCase` — React components, component files (`ClientTable.tsx`), TypeScript types/interfaces. _(This is a necessary exception to camelCase — React requires it for JSX to treat a name as a component, and it's the TypeScript convention for types.)_
  - **Exception — shadcn/ui primitives in `src/components/ui/`:** keep their exact registry names (`button.tsx`, `badge.tsx`, `dialog.tsx`, `input.tsx`, …). Never PascalCase them, rename the files, or rewrite imports to another case.
- **Explicit typing:** every exported function has an explicit return type, **except React components and TanStack Query hooks** (`useQuery`/`useMutation` wrappers), for which TypeScript infers the return type — do not add return annotations to components. Never use `any`. Never bypass the compiler.
- **Fail fast / guard clauses:** exit early on invalid input or an unmet precondition. Avoid nested `if/else` — flatten with early returns instead.
- **Pure functions preferred:** avoid side effects and input mutation wherever possible. If a function must have a side effect (e.g., writing to a data-access layer), keep that boundary small and explicit.
- **Iteration style (owner decision 2026-12-21):** prefer `for...of`, `for...in`, and array higher-order functions (`map`, `filter`, `reduce`, `find`, `some`, `every`) over manual counter `for` loops — they are cleaner and safer (no off-by-one index, no `undefined` element access). Use a manual `for (let i = 0; ...)` loop only when the numeric index itself is genuinely needed (e.g., real index arithmetic or stepping two arrays in lockstep). Never write a workaround that avoids an iteration approach just because it is listed here; if the cleanest solution is a manual `for` loop, use it and say why in the task report.

### File & Folder Structure

- Follow the feature-based structure defined in `SPEC.md` §5 exactly. Do not introduce a competing organizational pattern (no MVC-style `controllers/`/`models/` folders).
- **No barrel files** (`index.ts` re-exporting everything from a folder). They silently defeat tree-shaking, which conflicts with this project's explicit small-bundle requirement. Import directly from the specific file.
- If a component file grows past ~150–200 lines or clearly does more than one job, extract sub-components or hooks rather than letting it grow further. **Exempt:** data-declaration files (`src/data/fixtures/*`, `src/data/types.ts`), which are large by nature and hold no behaviour.

### State Management

- **Zustand — atomic selectors only.** Components must select the smallest possible slice of state (e.g., `useStore(s => s.sidebarOpen)`), never the whole store object, to avoid unnecessary re-renders.
- **Type-safe stores:** define an explicit TypeScript interface for state + actions combined before creating any store. No untyped or partially-typed stores.
- **State colocation:** keep state as close as possible to where it's used. Only lift state into Zustand when it's genuinely shared across unrelated components — not by default.
- **Never sync props/server data into local state with `useEffect`.** Do not mirror a prop, query result, or derived value into `useState` and update it in an effect (for example `useEffect(() => setTags(client.tags), [client])` or `useEffect(() => reset(serverValues), [serverValues])`). That creates a second source of truth, an extra render on every change, and stale-data bugs. Derive the displayed value at render instead: keep only an optional unsaved draft in state (`draft ?? source`) and update or clear it in event handlers. For edit dialogs, mount the form content only while the dialog is open (or key it by the entity id) and initialise `defaultValues` from the entity on mount, so reopening starts fresh without an effect. `useEffect` is only for real external side effects — subscriptions, timers, DOM/theme writes, focus, or one-time sync — never for reacting to a prop or query change.
- **Server state vs. client state:** anything that comes from the data-access layer (`SPEC.md` §4.2) belongs in TanStack Query, not Zustand. Zustand is for UI-only state (sidebar, filters, toast queue).
- **Zustand holds UI-only state.** Domain data (clients, plans, tags, offers) goes through `src/data/` and TanStack Query hooks — never into a store.
- **Query keys — centralized factory only:** every `useQuery`/`useMutation` must use the key factories in `src/lib/queryKeys.ts` (e.g., `clientKeys.list(filters)`, `planKeys.forClient(clientId)`), never ad-hoc inline arrays. The factories are the single source of truth for every key; a typo in a raw string (`'client'` vs `'clients'`) becomes a type error, not a silent invalidation bug. `planKeys` uses separate top-level namespaces — `planKeys.templates(coachId)` for unassigned Plan Builder templates (`clientId: null`) and `planKeys.forClient(clientId)` for assigned plans — because a template list must be invalidatable independently of any client.

### Data Layer Access Architecture

These rules are non-negotiable — any code that violates them is wrong and must be fixed, whether newly written or already committed.

1. **Store singleton:** `getDatabase()` is a module-level singleton in `src/data/fixtures/index.ts`, seeded once from `seed.ts` at load time, returned by reference (no cloning per call). This is correct as-is — do not change it.
2. **Access boundary:** only functions inside `src/data/*.ts` may read or write `getDatabase()`'s contents. No component, hook, or file outside `data/` may import or call `getDatabase()` (or `seedDatabase()`) directly — ever.
3. **Reads go through Query hooks:** every read from the data layer must be consumed via a TanStack Query hook in the relevant `features/*/hooks/` file (e.g., `useClients()` wrapping `getClients()`). Never call a `data/*.ts` function directly from a component.
4. **Mutations invalidate on success:** every mutation function in `data/*.ts` (e.g., `archiveClient`, `updatePlan`, `renewClientPackage`) must be wrapped in a corresponding `useMutation` hook that calls `queryClient.invalidateQueries({ queryKey: [...] })` on success — targeting **every** query key whose data the mutation affects.
5. **Multi-entity invalidation:** if a mutation affects more than one entity (e.g., `renewClientPackage` touches both `Client` and `ClientPackage`; `checkAndArchiveExpiredPackages` touches packages, clients, and toasts), invalidate every affected query key, not just the primary one.
6. **Ambiguous query keys:** if the correct query keys to invalidate for a mutation are ambiguous, stop and ask the user — never guess.
7. **Static config exception:** static constants in `src/lib/` (for example `planPresets.ts`) may be imported by components. Anything that could come from a database in v2 must go through a data function and a hook.

### Business Logic vs. UI Logic Separation

Business logic and UI logic must never mix. The layering is fixed:

1. **Business/domain logic lives in `src/data/*.ts`** — all rules and mutations (e.g., auto-archive on expiry, `renewClientPackage`, plan copy-on-assignment), returning typed results. Pure non-UI logic that isn't data access (e.g., `features/clients/clientSort.ts`) lives in its own module, never inside a component.
2. **Validation is boundary-only** — Zod schemas in `src/lib/validation/`, applied before input touches any data-access function.
3. **Hooks orchestrate, they don't implement business rules** — `features/*/hooks/*.ts` only wire data-access functions into TanStack Query (`useQuery`/`useMutation`) and handle key invalidation.
4. **Components are presentational** — they receive typed data and callbacks, render state, and surface errors. A component must not contain business rules, call `data/*.ts` functions directly, or reach into the store for server data.
5. **The only allowed UI-side mapping** is translating a `data/*.ts` typed result (e.g., `{ success: false, reason: 'plan_not_found' }`) into a toast/UI state — that is UI adaptation of a business outcome, not business logic. Keep that mapping inline and trivial; if it grows, extract a hook or pure function rather than a blob of logic in the JSX.

### Performance

- Do not reach for `React.memo`, `useMemo`, or `useCallback` by default. Add them only when there's a concrete, identifiable re-render or computation cost — premature memoization adds complexity without proven benefit and works against "self-documenting, simple code."

### Library API hygiene

- Never use a deprecated function, method, option, or pattern from any library.
- Before using a library API, check the installed version's documentation or types. If the installed version marks something deprecated or documents a replacement, use the current API.
- Do not copy outdated tutorials or snippets without checking them against the installed version.

---

## 4. Tailwind & Styling Rules

- **No arbitrary values** (`h-[432px]`, `bg-[#f3a123]`). Always use theme tokens (`h-64`, `bg-primary-500`) sourced from the CSS root variables defined in `SPEC.md` §6. If an arbitrary value is genuinely unavoidable, state why in your response to the user (not as a code comment). **Exception:** `src/components/ui/` (shadcn primitives) keeps its upstream class strings and is exempt. A small targeted check in the pre-push hook enforces this rule (no new dependency); `lint:tailwind` stays as a supplementary check and is not a sixth gate.
- **Logical class ordering** (enforced automatically by `prettier-plugin-tailwindcss`, not manually): Layout/Flex/Grid → Box Model (sizing, margin, padding) → Typography → Background/Borders → Interactivity/Effects (hover, focus) → Responsive modifiers (`sm:`, `md:`, etc.).
- Match the design system in `SPEC.md` §6 exactly: color roles, spacing scale, typography (Montserrat/Cabin), glassmorphism applied only where specified (modals, toasts, sidebar — never on ordinary cards).
- **Reusable styles are `@apply` classes, never JS constants.** Shared style fragments used by more than one component (e.g. the focus/`aria-invalid` base shared by `Button`/`Badge`, or a shared destructive variant) are defined as named classes in `src/styles/globals.css` (`@layer components`, e.g. `.interactive-base { @apply focus-visible:ring-2 ... }`) and referenced by class name. Do **not** extract them into exported JS string variables/constants (a `.ts` module of `cva` base strings) — that duplicates the fragments in the bundle and bypasses the component-layer cascade. This applies to every shared fragment regardless of token count.
- **Long inline `className`s:** any `className` string with **more than ~20 utility tokens** must not be left inline — extract it into a named `@apply` component class in `src/styles/globals.css` (inside `@layer components`, e.g. `.nav-link { @apply ... }`) and reference it by name. This complements the smaller-string rule in §3 (12–20 tokens → `clsx` named variant; ≤12 tokens → inline is fine).
- **Logical direction utilities only (owner decision 2026-12-17):** new code uses logical Tailwind utilities (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `text-end`) instead of physical left/right ones. The migration of existing physical utilities was completed in 9.9 (2026-12-31); the only accepted leftovers are symmetric centering (`left-1/2 -translate-x-1/2`, direction-neutral) and the exempt `src/components/ui/` primitives. RTL is driven by `<html lang="ar" dir="rtl">` plus Radix `Direction.Provider`; mirrored charts live in `src/features/progress/chartStyles.ts`.

---

## 5. Editing Behavior

- **No code dumping on edits.** When modifying an existing file, output only the changed lines/diff — never rewrite and repaste an entire file for a small change. _(This does not apply to creating a brand-new file, which naturally requires full content.)_
- **No placeholders, ever.** Never write `// TODO: implement later`, `... rest of code`, or any stub standing in for real logic. If something is genuinely out of scope for the current task, say so in your response to the user and leave it out entirely — don't leave a marker in the code.
- **Auto-fix after every edit:** run the linter and formatter automatically after each change, before presenting it as done. Don't wait for the user to notice a lint failure.
- **Commits:** follow **Conventional Commits** (`feat:`, `fix:`, `chore:`, `refactor:`, `test:`) per `SPEC.md` §1's Gitflow rule. One logical change per commit. Commit messages must be **single-line only** (subject line, e.g., `feat(scope): short description`) — never add a multi-line body or blank-line + paragraph. At the end of every task, propose a commit plan (message + exact files) so a milestone never stays uncommitted; the approval rules below still apply.
- **Docs are committed per task.** At the end of every task, commit the docs that task changed in **one** `docs:` commit on the same task branch, before the merge. Never commit source code on `develop`; the owner still approves commits, merges and pushes. This keeps `git log -p` able to show how each document changed task by task. A document must still be refreshed whenever §6.1 says so.
- **Docs-only commits may go on `develop` (owner exception, 2026-12-20).** A commit that changes only documentation, `.gitignore` or other non-source files may be made directly on `develop` without a feature branch. Source code, tests and configuration that the app runs still follow the feature-branch rule above.
- **Feature branches, always:** Never commit work directly to `develop` (or `main`). Before starting any task that produces commits, create a `feature/<milestone-slug>` (or `hotfix/*` for urgent main-branch fixes) branch off `develop`, make all commits there, push the feature branch to `origin`, and only then merge it into `develop` (with `--no-ff`), then push `develop`. This is not optional — committing straight to `develop` and retroactively converting to a feature branch (as happened with milestone 3) is forbidden because it rewrites pushed history.
- **Push before merge, always (hard gate):** A feature branch must exist on `origin` with an upstream link **before** it is merged into `develop` or `main`. Never merge a branch that exists only on your machine. The required order is: commit on the feature branch → `git push -u origin feature/<slug>` → merge with `--no-ff` → `git push origin develop`. Before any merge, verify with `git for-each-ref --format='%(upstream:short)' refs/heads/<branch>` that the upstream is not empty. An unpushed branch leaves no trace on GitHub and can be lost with the local working copy — this happened to `feature/milestone-7-subscriptions-notifications` and `feature/t1-finish-milestone-7`, which were merged into `develop` but only pushed on 2026-12-09. If a merge happened without the push, push the feature branch immediately and name it in the task report.
- **Commit approval, always:** Never create a commit without first presenting the user the full list of proposed commits — each commit's message and its exact files — and receiving explicit approval to proceed. Show the grouped plan, wait for the go-ahead, then create the commits exactly as approved. If the user requests a single commit, one commit is fine; the approval requirement applies regardless of how many commits are planned.
- **Review before push, always:** Never `git push`, merge a branch into `develop`/`main`, or create/merge a PR without first stopping and asking the user for explicit permission to push. After finishing a task locally, present the summary and the commands you intend to run (or the diff/branch), then wait for the user's go-ahead before pushing to any remote. Do not push pre-emptively even if a flow "looks complete."
- **Approval never carries over (hard rule, owner decision 2026-12-21):** Approval to implement a task — approving the plan, saying "approved", or answering "yes" to a feature question — is **not** approval to commit, and approval to commit is **not** approval to push or merge. Each of those three actions needs its own explicit approval **in the current conversation**. Never infer approval from an earlier task, an earlier conversation, or a summary/compaction of the conversation; if the conversation was compacted or the approval is not clearly visible in the current messages, treat it as **not given** and ask again. When in doubt, stop and ask — being asked twice is always cheaper than an unauthorized push.
- **Merged feature branches are kept.** There is no branch-deletion step: merged `feature/*` branches stay on `origin` alongside `develop`/`main`, and tags (`claude-sync-*`) also stay.

---

## 6. Reporting

**Clarity.** The owner reads English as a second language. In every report, explain each task, question or finding code (for example `T1b`, `Q2`, `C2`) in plain words the first time it appears, and keep sentences short.

At the end of every task and every audit, **update `REPO_STATE.md`** in the cumulative format in §6.2, following the handover template in `PROJECT_CONTEXT.md` §8:

1. **Header:** generated date, HEAD hash and subject, branch, baseline `claude-sync-*` tag with its hash and date. The hash must be the last commit the file describes, so the file is written **after** every code and docs commit of the task.
2. **Working tree:** `git status --short`, grouped, with a one-line reason per group.
3. **Task log:** one block per finished task since the newest `claude-sync-*` tag (never overwrite an earlier block).
4. **Commits since baseline:** `git log --oneline <tag>..HEAD`, or "none".
5. **Files changed since baseline:** `git diff --stat <tag>..HEAD`, plus the uncommitted stat.
6. **Doc changes since baseline:** `SPEC.md`, `AGENTS.md`, `PROJECT_CONTEXT.md`, `README.md` and `ENGINEERING_NOTES.md`, by section, old → new, one sentence each.
7. **Decisions recorded since baseline** (the owner's answers).
8. **Quality gate table:** all five gates with counts, even when everything passes.
9. **Project copies to refresh:** the docs that changed since baseline, or "none".
10. **Open questions.**

Also report the same content in chat. Do not paste a full file when only a diff is needed, and never skip the quality gate table.

**Handover file rules (owner decision 2026-12-20).**

- `REPO_STATE.md` is a **transfer file, not a committed document**. It is listed in `.gitignore` and removed from the Git index (`git rm --cached REPO_STATE.md`); the file stays on disk.
- Write `REPO_STATE.md` **last**, after every code and docs commit of the task exists, so every hash in it is real. Its header names the last commit it describes.
- The "Document status" block in `README.md` and `ENGINEERING_NOTES.md` names the last **code** commit. The docs commit comes after that code commit, so the status block can never name the docs commit that contains it.
- Baseline tags (`claude-sync-*`) stay the durable markers. The cumulative Task log in `REPO_STATE.md` stays the buffer until Claude reads it.
- **Regeneration rule:** only the **Task log** is cumulative (never overwrite or delete an earlier block). All other sections — Header, Working tree, Commits since baseline, Files changed since baseline, Doc changes since baseline, Decisions recorded since baseline, Quality gate table, Project copies to refresh, Open questions — are regenerated from `git` every time the file is written. End every task by regenerating `REPO_STATE.md` at the new HEAD.

### 6.1 Documentation sync (README + ENGINEERING_NOTES)

`README.md` is the public presentation of the project; `ENGINEERING_NOTES.md` is the candid engineering assessment. Both describe the repository **as it is**, so both decay unless they are updated with the code. Contribution and setup guidance lives in `CONTRIBUTING.md`, linked from `README.md`. The check below is mandatory and runs before the task is reported as done.

**Impact matrix — what changed → what to update:**

| Change                                                   | Update                                                                                       |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| New or changed route, screen, or user flow               | `README.md` → Features, Module map, Architecture diagram                                     |
| New or changed data-access function, entity, or relation | `README.md` → Data model + ERD; `ENGINEERING_NOTES.md` → Data layer                          |
| New or changed store, query key, or cache behaviour      | `ENGINEERING_NOTES.md` → State management                                                    |
| Dependency added, removed, or replaced                   | `README.md` → Tech stack; `ENGINEERING_NOTES.md` → Performance                               |
| Tests, coverage tool, or CI added                        | `README.md` → Testing; `ENGINEERING_NOTES.md` → Testing quality                              |
| Debt item fixed, or a documented behaviour corrected     | `ENGINEERING_NOTES.md` → Debt register and Weaknesses; remove the item from the update queue |
| Scope deferred, added, or removed                        | `README.md` → Limitations and Roadmap; `PROJECT_CONTEXT.md`                                  |
| Workflow or contribution guidance changed                | `CONTRIBUTING.md`                                                                            |
| Any gate result changes                                  | The "Document status" block in both files                                                    |
| Nothing user-visible or architectural                    | Report "no docs impact" — do not edit                                                        |

**Document status block.** Both files open with it. Update it whenever the repository state changes; it is a three-line edit, and it is what makes staleness visible instead of silent.

```
> **Document status** — verified against `<last code commit short hash>` on `<YYYY-MM-DD>`.
> Gates: lint `<n>` · types `<n>` · unit `<n>` · build `<ok|fail>` · E2E `<n passed>/<n total>`.
> Update this block whenever the repository state changes.
```

The hash is the last **code** commit, never the docs commit that contains this block (a commit cannot contain its own hash).

**Rules:**

- A claim in either document must stay true or be removed. Never leave a known-false statement "for later".
- Planned work is never described as implemented; use the status vocabulary from `PROJECT_CONTEXT.md`.
- Do not invent metrics, coverage percentages, or performance numbers. If it was not measured, it is not stated.
- `README.md` shows the current state only — no planned architecture, no dashed future boundaries.
- The item-by-item "add when" queue lives in `PROJECT_CONTEXT.md`; check it when a milestone closes.
- A full re-audit is **not** required every task. Update the affected sections and the status block; reserve re-audits for milestone boundaries.

### 6.2 Cumulative handover

`REPO_STATE.md` keeps a **Task log** section with one block per finished task since the newest `claude-sync-*` tag. **Never overwrite or delete an earlier block.** A block is removed only after the owner says Claude has read it, which happens when a prompt written by Claude creates a new `claude-sync-*` tag.

Each block holds: the task name in plain words, its commits, files changed, doc changes by section (old → new), decisions, tests added, deviations from the plan, the five-gate table with counts, and open questions. If a block was rebuilt from commits instead of a first-hand handover, mark it **reconstructed** and say where information is missing.

**Lost handover (owner rule, 2026-12-22).** If `REPO_STATE.md` is missing or lost, never rebuild it from memory. Rebuild it from `git log`, the baseline tags and the committed documents, mark every rebuilt block **reconstructed**, and state what information is missing. Report the loss and the rebuild to the owner.

---

## 7. Error Handling

- **Business outcomes are typed results, never exceptions.** Expected failure cases — expired package, validation failure, deleting a missing plan — return discriminated-union results from `data/*.ts` (e.g., `updatePlan`'s `{ success: false, reason: 'plan_not_found' }`), which the calling component maps to toasts/UI states. Do not `throw` for these.
- **`throw`/`catch` is reserved for genuine invariants only** — states that indicate a bug (e.g., a required entity missing from the store) that callers cannot handle meaningfully. When a `throw` is used, it must be justified as an invariant violation, not a control-flow mechanism.
- Handle errors at the boundary where they occur (form validation, data-access call, async fetch) — don't let them propagate silently.
- Use a top-level React Error Boundary for unexpected render-time errors, separate from expected error states (which are handled via the typed-result pattern above, never thrown).

---

## 8. When in Doubt

If you are ever unsure whether something conflicts with `SPEC.md`, this file, or general best practice, **stop and ask the user** rather than making a silent judgment call. Being asked a clarifying question is always preferable to generating code that has to be redone.

---

## 9. Task Workflow

Every milestone task follows this order: **Objective → RADIO analysis** (a lightweight reference to the relevant decisions in `SPEC.md` / `PROJECT_CONTEXT.md`) **→ Implementation plan → Review checklist**, then **stop and wait for the user's "Approved"** before writing any code. Cleanup and refactor tasks follow the same workflow.

---

## 10. Established patterns

Conventions the code already follows that are not repeated in §3–§5:

1. **Hook shape.** A mutation hook exports an `XInput` interface only when the mutation takes more than one field, and returns `useMutation(...)` directly; query hooks are `useQuery({ queryKey, queryFn })` with no `select`. TanStack Query hook return types stay inferred (§3).
2. **Promise wrapper.** Data functions are synchronous; hooks wrap them with `Promise.resolve(dataFn(...))` so TanStack Query sees a Promise.
3. **Typed outcomes.** Expected failures return `Result`/`ActionResult`; the UI maps `reason` to an action toast and never throws for business outcomes.
4. **Nullable text.** `normalizeOptionalString` turns `''` into `null` for `subType`/`subSubType`.
5. **Forms.** React Hook Form + `zodResolver` with schemas in `src/lib/validation/`, shared `FormField` and `FormSubmitButton` (auto-disable while submitting).
6. **Components.** `function ComponentName({ … }: Props)` with an inferred return type (no annotation), no default exports; conditional classes via `cn()`.
7. **Routes.** `createFileRoute('/path/')({ component })` with the page component in the same file; titles and descriptions come from a `PageKey` in `src/lib/pages.ts`.
8. **Feature-local logic.** Pure modules live beside the feature (`clientFilters`, `clientSort`, `checkInStats`, `checkInCadence`, `checkInDiff/*`), never inside components.
9. **Copy semantics.** Assignment deep-copies or snapshots (`structuredClone`); templates and offers are never live links.
10. **Tests.** `resetDatabase()` in `beforeEach` for data tests; unit under `tests/unit/<area>/`, integration under `tests/integration/`, E2E under `tests/e2e/`.
