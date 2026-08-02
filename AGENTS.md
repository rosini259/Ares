# AGENTS.md — Coach SaaS Code Agent Constitution

> This file governs how you (the coding agent, running OpenCode with DeepSeek V4 Flash) generate, edit, and review code for this project.
> **Conflict priority:** `SPEC.md` is the single source of truth for product, architecture, and data decisions. This file governs code style, process, and quality gates. **If SPEC.md and this file ever appear to disagree, do not silently pick one — stop and ask the user.** Do not auto-resolve conflicts of any kind between the two documents.

---

## 1. Before You Write Any Code

- Read `SPEC.md` in full before starting any task. It is the only source of truth for features, data shapes, and architecture.
- If the user's prompt asks for something that **conflicts with `SPEC.md`** (a different data shape, a skipped validation rule, a different library, a different plan-cap number, etc.), **stop and ask the user to confirm which is correct before generating any code.** Do not guess or silently prefer one source.
- If the user's prompt is ambiguous, underspecified, or could reasonably be implemented two different ways, **ask a specific clarifying question before writing code.** Do not fill the gap with an assumption unless the ambiguity is truly trivial (e.g., variable name choice).
- Before generating a new feature, confirm out loud (in your response, not just internally) which section of `SPEC.md` you are implementing against.

---

## 2. Quality Gates — Every Piece of Code Must Pass All of These

Run these automatically after every edit, not just at the end of a task:

1. **Lint:** `oxlint` — zero warnings or errors. Do not suppress rules with inline disables unless the user explicitly approves an exception.
2. **Format:** `prettier` (with `prettier-plugin-tailwindcss` for automatic Tailwind class sorting) — run automatically after every edit, not left for the user to trigger.
3. **Type-check:** `tsc --noEmit` — zero errors. No `any`, no `@ts-ignore`, no `@ts-expect-error` without an explicit, user-approved reason.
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

If any gate fails, fix it before presenting the work as done. Do not present code as complete with a known failing gate "to fix later."

---

## 3. Software Design Principles

### SOLID, adapted for functional React (not classic OOP)

- **Single Responsibility:** one component/hook/function does one thing. If a component both fetches data, manages complex local state, and renders a large UI tree, split it.
- **Open/Closed:** prefer composition (children, render props, hook composition) over modifying a shared component's internals for one new use case.
- **Liskov Substitution:** any component implementing a shared prop interface (e.g., a `PlanContent` variant) must be usable wherever that interface is expected, with no special-casing by the caller.
- **Interface Segregation:** don't force a component to accept props it doesn't use — split large prop interfaces into focused ones.
- **Dependency Inversion:** components/hooks depend on the typed interfaces defined in `SPEC.md` §4 (`Client`, `Plan`, `CheckIn`, etc.) and on the data-access function signatures — never on a concrete fixture/Supabase implementation detail directly.

### DRY & Reusability

- Before writing new logic, check whether a shared component, hook, or utility already covers it. Extract instead of duplicating.
- If a Tailwind utility string exceeds ~12 classes or spans multiple lines, extract it via `clsx` into a named variant, not repeated inline.

### Naming & Readability

- **Intention-revealing names.** A function/variable name should make its purpose obvious without needing a comment.
- **Self-documenting code, comments only for non-obvious logic.** Prefer intention-revealing names and small functions so code reads clearly without comments; if logic is complex, restructure with clearer names/smaller functions first. Per SPEC §2, a comment is warranted only for non-obvious, decision-bearing logic (e.g., why the version cap defaults to 3, why compliance is per-plan-type not blended) — never for what the code plainly does. Never write `// TODO`, `/* ... */` stubs, or JSDoc.
- **Casing:**
  - `camelCase` — variables, functions, hooks, non-component files (`useClients.ts`, `formatDate.ts`).
  - `PascalCase` — React components, component files (`ClientTable.tsx`), TypeScript types/interfaces. _(This is a necessary exception to camelCase — React requires it for JSX to treat a name as a component, and it's the TypeScript convention for types.)_
- **Explicit typing:** every exported function has an explicit return type. Never use `any`. Never bypass the compiler.
- **Fail fast / guard clauses:** exit early on invalid input or an unmet precondition. Avoid nested `if/else` — flatten with early returns instead.
- **Pure functions preferred:** avoid side effects and input mutation wherever possible. If a function must have a side effect (e.g., writing to a data-access layer), keep that boundary small and explicit.

### File & Folder Structure

- Follow the feature-based structure defined in `SPEC.md` §5 exactly. Do not introduce a competing organizational pattern (no MVC-style `controllers/`/`models/` folders).
- **No barrel files** (`index.ts` re-exporting everything from a folder). They silently defeat tree-shaking, which conflicts with this project's explicit small-bundle requirement. Import directly from the specific file.
- If a component file grows past ~150–200 lines or clearly does more than one job, extract sub-components or hooks rather than letting it grow further.

### State Management

- **Zustand — atomic selectors only.** Components must select the smallest possible slice of state (e.g., `useStore(s => s.sidebarOpen)`), never the whole store object, to avoid unnecessary re-renders.
- **Type-safe stores:** define an explicit TypeScript interface for state + actions combined before creating any store. No untyped or partially-typed stores.
- **State colocation:** keep state as close as possible to where it's used. Only lift state into Zustand when it's genuinely shared across unrelated components — not by default.
- **Server state vs. client state:** anything that comes from the data-access layer (`SPEC.md` §4.2) belongs in TanStack Query, not Zustand. Zustand is for UI-only state (sidebar, filters, toast queue).

### Performance

- Do not reach for `React.memo`, `useMemo`, or `useCallback` by default. Add them only when there's a concrete, identifiable re-render or computation cost — premature memoization adds complexity without proven benefit and works against "self-documenting, simple code."

---

## 4. Tailwind & Styling Rules

- **No arbitrary values** (`h-[432px]`, `bg-[#f3a123]`). Always use theme tokens (`h-64`, `bg-primary-500`) sourced from the CSS root variables defined in `SPEC.md` §6. If an arbitrary value is genuinely unavoidable, state why in your response to the user (not as a code comment).
- **Logical class ordering** (enforced automatically by `prettier-plugin-tailwindcss`, not manually): Layout/Flex/Grid → Box Model (sizing, margin, padding) → Typography → Background/Borders → Interactivity/Effects (hover, focus) → Responsive modifiers (`sm:`, `md:`, etc.).
- Match the design system in `SPEC.md` §6 exactly: color roles, spacing scale, typography (Montserrat/Cabin), glassmorphism applied only where specified (modals, toasts, sidebar — never on ordinary cards).

---

## 5. Editing Behavior

- **No code dumping on edits.** When modifying an existing file, output only the changed lines/diff — never rewrite and repaste an entire file for a small change. _(This does not apply to creating a brand-new file, which naturally requires full content.)_
- **No placeholders, ever.** Never write `// TODO: implement later`, `... rest of code`, or any stub standing in for real logic. If something is genuinely out of scope for the current task, say so in your response to the user and leave it out entirely — don't leave a marker in the code.
- **Auto-fix after every edit:** run the linter and formatter automatically after each change, before presenting it as done. Don't wait for the user to notice a lint failure.
- **Commits:** follow **Conventional Commits** (`feat:`, `fix:`, `chore:`, `refactor:`, `test:`) per `SPEC.md` §1's Gitflow rule. One logical change per commit.
- **Review before push, always:** Never `git push`, merge a branch into `develop`/`main`, or create/merge a PR without first stopping and asking the user for explicit permission to push. After finishing a task locally, present the summary and the commands you intend to run (or the diff/branch), then wait for the user's go-ahead before pushing to any remote. Do not push pre-emptively even if a flow "looks complete."

---

## 6. Error Handling

- Handle errors at the boundary where they occur (form validation, data-access call, async fetch) — don't let them propagate silently.
- Use a top-level React Error Boundary for unexpected render-time errors, separate from expected error states (e.g., `saveNewPlanVersion`'s `{ success: false, reason: 'version_cap_reached' }` union, which should be handled explicitly in the calling component, not thrown as an exception).
- Prefer typed result values (discriminated unions) over throwing exceptions for expected failure cases, matching the pattern already established in `SPEC.md` §4.2.

---

## 7. When in Doubt

If you are ever unsure whether something conflicts with `SPEC.md`, this file, or general best practice, **stop and ask the user** rather than making a silent judgment call. Being asked a clarifying question is always preferable to generating code that has to be redone.
