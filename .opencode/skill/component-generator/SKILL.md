---
name: component-generator
description: Use when creating a new React component for the Ares Coach App project — a feature component (e.g. ClientTable, PlanCard, CheckInForm) or a shared UI primitive. Ensures consistent props typing, required interaction states, file placement, and styling conventions before any code is written.
license: MIT
compatibility: opencode
---

# Component Generator

Read `SPEC.md` §4 (Data Architecture) and §5 (Project Structure) before starting. This skill only covers _how_ to structure a new component — it does not override any data shape or folder placement defined there.

## Step 1 — Classify the component

- **Shared UI primitive** (generic, no business logic — e.g. `Button`, `Modal`, `Table`) → goes in `src/components/ui/`.
- **Domain component** (composes primitives with business logic/data — e.g. `ClientTable`, `PlanCard`) → goes in `src/features/<domain>/components/`.

If it's unclear which one you're building, ask the user before proceeding.

## Step 2 — Define the prop interface first

Before writing the component body:

- Name the prop interface `<ComponentName>Props`.
- Every prop type must trace back to a `SPEC.md` §4.1 entity or a derived subset of one — never invent an ad hoc shape for data that already has a type.
- No return type annotation on the component function — TypeScript infers it. No `any`.
- If the component needs more than ~6 props, consider whether it's doing too much (see AGENTS.md §3, Single Responsibility) before adding a 7th.

## Step 3 — Cover every required state

Every domain component that displays data must explicitly handle:

- **Loading** — skeleton loader matching the shape of the real content (never a generic spinner for content areas).
- **Empty** — simple text per `SPEC.md` §3.15 (e.g. "You have no clients yet"), no illustration.
- **Error** — a clear, non-technical message; never let a thrown error reach the user unhandled.
- **Populated** — the normal case.

Interactive elements (buttons, rows, cards) must additionally support, per `SPEC.md` §6 / AGENTS.md §4:

- Hover (color shift + shadow bump)
- Active/pressed (deeper shift + scale)
- Focus (visible ring, keyboard-navigable)
- Disabled (reduced opacity, no pointer events)

Do not skip a state because it seems unlikely to occur — every one of these must be implemented, not assumed away.

## Step 4 — Styling

- Tailwind only, tokens from `SPEC.md` §6 (no arbitrary values — see AGENTS.md §4).
- If the className string would exceed ~12 utilities or wrap lines, extract via `clsx` into a named variant rather than inlining.
- Follow the logical class order (Layout → Box Model → Typography → Background/Border → Interactivity → Responsive) — `prettier-plugin-tailwindcss` will auto-sort this, don't hand-order it.

## Step 5 — Wire to data, don't fetch inline

- A domain component must consume data via its feature's hook (e.g. `usePlans(clientId)`), never call a `data/*.ts` function directly inside the component body.
- If the hook doesn't exist yet, create it in `src/features/<domain>/hooks/` following the existing hook pattern in that feature folder — don't inline a `useEffect` + manual fetch.

## Step 6 — Test scaffold

Every new component gets a co-located or `tests/unit` test file (per AGENTS.md §2) covering, at minimum: renders in each state (loading/empty/error/populated), and any user interaction that changes output. If you're unsure of the exact test structure, use the `test-writer` skill.

## Step 7 — Before finishing

Run through AGENTS.md §2's quality gates (lint, format, type-check, a11y, security) on the new file. Do not present the component as complete if any gate hasn't been checked.

## If something doesn't fit this pattern

If the component genuinely can't follow one of these steps (e.g., a state that doesn't apply, a prop shape that doesn't match any existing entity), stop and ask the user rather than deviating silently.
