---
name: data-access-function
description: Use when creating or modifying any function in the data/ layer (data/clients.ts, data/plans.ts, data/checkIns.ts, etc.) for the Ares Coach App project. Ensures new data-access functions match the existing fixture-based pattern and stay drop-in compatible with the future Supabase implementation.
license: MIT
compatibility: opencode
---

# Data-Access Function

Read `SPEC.md` §4 (Data Architecture & API Interfaces) in full before writing any function here — every function's name, parameters, and return shape must match §4.2 exactly if it already exists there.

## Step 1 — Check before creating

- If the function is already listed in `SPEC.md` §4.2, implement exactly that signature — do not rename, reorder parameters, or change the return shape "for convenience."
- If you need a function that ISN'T in `SPEC.md` §4.2 (a genuinely new capability), stop and ask the user whether to add it to `SPEC.md` first. Do not invent new data-access functions silently — `SPEC.md` is the only source of truth for this contract, per `AGENTS.md` §1.

## Step 2 — Implementation shape

Per the project's confirmed decision (`SPEC.md` §1 note on Mock Data Strategy): these are **direct in-memory functions**, not simulated HTTP endpoints. Each function:

- Operates on the fixture data in `data/fixtures/`.
- Returns a typed value or a `Promise` of one (async-ready, so v2's real Supabase calls are a drop-in swap — same name, same shape, different internals).
- Never reaches into another feature's fixtures directly — e.g., `plans.ts` functions read/write plan fixtures, not client fixtures; if cross-entity data is needed, compose at the hook layer, not inside the data function.

## Step 3 — Mutations return typed results, not exceptions

Follow the existing pattern (`updatePlan` is the reference example): expected failure cases are a discriminated union, not a thrown error.

```typescript
function updatePlan(
  planId: string,
  title: string,
  subType: string | null,
  subSubType: string | null,
  tags: string[],
  content: PlanContent,
): { success: true; data: Plan } | { success: false; reason: 'plan_not_found' } {
  // guard clause: return the failure case immediately when the plan is missing
  // then mutate the plan in place and return the success case
}
```

Only throw for truly exceptional, programmer-error cases (e.g., an ID that should always exist but doesn't) — not for expected business-rule outcomes like a cap being reached.

## Step 4 — Computed values are never stored

Per `SPEC.md` §4 (Toasts, Compliance Rate): anything derivable from existing data — toast elapsed time, compliance rate, overdue status — must be computed on read inside the function, never written back into the fixture as a cached/snapshotted value. If you're about to write a computed result into a fixture object, stop — that's a sign the function should compute it fresh instead.

## Step 5 — Respect linked state

Some fields are intentionally linked, not independent (`SPEC.md` §3.10): `Client.isActive` and `ClientPackage.isActive` move together via `renewClientPackage` and `checkAndArchiveExpiredPackages`. When writing a mutation that touches one of these, check `SPEC.md` for whether it has a paired field that must update in the same call — don't update one and leave the other stale.

## Step 6 — Guard clauses over nested conditionals

Match `AGENTS.md` §3's fail-fast rule concretely here: validate inputs and check business-rule preconditions (cap reached, client archived, etc.) as early guard-clause returns at the top of the function, before the main logic — not as a deeply nested `if` wrapping the whole function body.

## Step 7 — Test alongside

Every new or modified data-access function needs a Vitest test against the fixture data (see the `test-writer` skill) — verify both the success path and every documented failure/edge case (e.g., cap reached, empty result, not-found).

## If a data shape seems to need changing

If implementing a function reveals that an existing type in `SPEC.md` §4.1 is missing a field you need, do not just add the field to the TypeScript interface unilaterally — ask the user, since a data-shape change should be reflected in `SPEC.md` first per the Maintenance Protocol in `SPEC.md` §8.
