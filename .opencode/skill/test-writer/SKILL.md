---
name: test-writer
description: Use when writing a test for any part of the Ares Coach App project — a component, a hook, a data-access function, or an end-to-end user flow. Determines which test tool applies (Vitest+RTL vs Playwright) and the expected structure, so every test file follows the same shape.
license: MIT
compatibility: opencode
---

# Test Writer

Read `SPEC.md` §4.2 (Data-Access Function Contract) and §3 (Core Features / Acceptance Criteria) before writing a test — acceptance criteria in §3 are the source of truth for what a test should actually assert.

## Step 1 — Pick the right tool

- **Vitest + React Testing Library** — for a single component's rendering/behavior, a hook in isolation, or a data-access function against fixtures. This is the default for anything that doesn't require a real browser or multi-page flow.
- **Playwright** — only for a full end-to-end user journey spanning multiple actions/screens (e.g., "coach creates a client, assigns a plan, logs a check-in, sees the plan marked overdue"). Don't reach for Playwright to test something a unit test already covers.

If unsure which applies, default to Vitest + RTL unless the task explicitly describes a multi-step journey.

## Step 2 — Vitest + React Testing Library structure

```typescript
describe('<ComponentOrFunctionName>', () => {
  it('<states the specific behavior being verified, not "works">', () => {
    // arrange: render with typed props matching a SPEC.md §4.1 entity, or set up fixture data
    // act: user interaction via RTL's userEvent, or call the function directly
    // assert: query by role/label/text (not by test-id or class name — mirrors how a real user finds things)
  })
})
```

Rules:

- Test names describe **behavior**, not implementation ("shows an error toast when the version cap is reached", not "calls saveNewPlanVersion").
- Query elements the way a user would: `getByRole`, `getByLabelText`, `getByText` — avoid `getByTestId` unless there's genuinely no accessible way to select the element (and if that's the case, it may indicate an accessibility gap worth flagging).
- For data-access functions, test against the same fixture data structure defined in `data/fixtures/` — do not invent parallel test-only fixtures unless a specific edge case requires data the standard fixtures don't cover.
- Every required component state (loading/empty/error/populated — see `component-generator` skill) gets its own test case, not one combined test.
- No comments in test files either — test names and clear arrange/act/assert separation (via blank lines or small named helper functions) should make the test self-explanatory, matching AGENTS.md §3.

## Step 3 — Playwright structure

```typescript
test('<end-to-end journey in plain language>', async ({ page }) => {
  // Each step should read like a script of what the coach actually does,
  // asserting on visible outcomes (toasts, page content) at each meaningful step —
  // not just at the very end.
})
```

Rules:

- Name the test after the user journey, not the feature ("coach edits an overdue plan and clears the toast", not "plan overdue flow").
- Assert at intermediate steps where `SPEC.md` §3 specifies a visible outcome (e.g., after logging a check-in, assert the compliance rate updates — don't just check the final screen).
- Keep each Playwright test to one coherent journey. If a journey branches into unrelated territory, split it into a second test.

## Step 4 — Coverage expectations, not percentages

Do not chase a coverage percentage number. Instead, confirm every acceptance criterion listed for the feature in `SPEC.md` §3 has at least one corresponding test. If an acceptance criterion has no test, the feature is not done — flag it rather than marking the task complete.

## Step 5 — Before finishing

Run the new test file and confirm it passes (and genuinely fails if you temporarily break the implementation — a test that can't fail is not verifying anything). Then run AGENTS.md §2's lint/format/type-check gates on the test file itself, same as production code.

## If the acceptance criteria are ambiguous

If `SPEC.md` §3's acceptance criteria don't make it clear what a test should assert, stop and ask the user rather than guessing at the intended behavior.
