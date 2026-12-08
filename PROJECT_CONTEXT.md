# PROJECT_CONTEXT.md — Ares (Coach SaaS)

> Handoff file. Synced on 2026-12-08 with `REPO_STATE.md` (docs-sync task, baseline tag `claude-sync-2026-12-08` → `50f67bc`), the owner's decisions, and a full read of `SPEC.md`, `AGENTS.md` and the code.
> **Authority order:** (1) the actual repo state, (2) `SPEC.md` for features, data shapes and architecture (it was kept current during implementation, so it is newer than the first version of this file), (3) this file for roadmap status, the sync log and the "Deferred" list, (4) `AGENTS.md` for code rules. If two of them disagree, ask the owner. Do not pick silently.
> To avoid drift, this file now keeps **decisions and deltas only**. Field-level definitions live in `SPEC.md`.
> **Rule for gaps:** an item that is missing in the code is _not cancelled_. It is either built later (see section 4) or listed as deferred (section 3.12). Nothing is removed from the product without the owner saying so.

---

## 0. What changed in this sync

| Topic                                                       | Before                                                    | Now                                                                                                                                                                        |
| ----------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Plan versioning, 3-version cap, `version_cap_reached` toast | In the first version of this file                         | **Deferred, not cancelled:** version history is a planned future feature, the version cap is deferred, nothing is built in v1.                                             |
| Supabase Auth, login, protected routes                      | In v1                                                     | **Deferred to Release 2** (owner confirmed). v1 uses a mocked current coach.                                                                                               |
| Custom client tags                                          | Zustand `tagStore`                                        | **Moved to the data layer in T2** (`customTags` on the fixture database, read through `clientKeys.tags`).                                                                  |
| `ClientPackage`                                             | no offer link                                             | `subscriptionOfferId?`, `subscriptionOfferTitle?` (keep, added to SPEC)                                                                                                    |
| `ProgressPhoto`, `BodyMeasurement`                          | no flag                                                   | `noteVisibleToClient?` (keep, dormant, added to SPEC)                                                                                                                      |
| Global search UI                                            | unspecified                                               | Home page. Milestone 9.                                                                                                                                                    |
| Activity log UI                                             | unspecified                                               | Client Page **Overview** tab. Milestone 9.                                                                                                                                 |
| Plan presets functions                                      | `getPlanSubTypePresets`, `getPlanTagPresets` in SPEC §4.2 | Removed. Static config in `lib/planPresets.ts`, used by `PlanMetaFields.tsx`.                                                                                              |
| Manual "Log check-in"                                       | `SPEC.md` §3.6 said deferred; this file said v1 fallback  | **Wanted, not built.** Own feature branch after Milestone 7.                                                                                                               |
| Gap-closure tasks                                           | Milestone 7 (my first guess)                              | **Own tasks now** — rule breaks are fixed in the cleanup task, not Milestone 9.                                                                                            |
| Playwright                                                  | configured                                                | Must be run before each task is called done. CI moves to Milestone 9.                                                                                                      |
| TanStack Query hooks                                        | explicit return types required                            | **Inferred return types allowed** for `useQuery`/`useMutation` wrappers.                                                                                                   |
| `docs/design-system/`                                       | planned six markdown files                                | **Dropped.** Tokens live in `src/styles/globals.css`; SPEC §6 is the reference.                                                                                            |
| `README.md` / `ENGINEERING_NOTES.md`                        | not in the repo                                           | **Added** (2026-12-02) as living documents; both carry a "Document status" block and are synced by the `AGENTS.md` §6.1 impact check.                                      |
| `PROJECT_CONTEXT.md`                                        | never in the repo                                         | **Now lives in the repo root** as a living file.                                                                                                                           |
| `SPEC.md` and `AGENTS.md`                                   | not reviewed in my first reply                            | Reviewed and edited. See section 6.                                                                                                                                        |
| Milestone 9                                                 | one undifferentiated pass                                 | **Split into 9.1–9.9** (activity log → search → architecture → performance → UI polish → accessibility → test infra → CI → release), each with its own RADIO and approval. |
| Order before Milestone 8                                    | T3 → T4                                                   | **T1d → T1c → T1b → T4 → C2 → T3 → T5 → cleanup commit**, then Milestone 8.                                                                                                |
| Compliance (C2)                                             | one adherence number                                      | **Two numbers per plan type:** adherence and cadence. `SPEC.md` §3.8.                                                                                                      |
| Clients-list search                                         | name, phone, email, tags, plan titles, activity log text  | **Name, phone, email only**, plus tag chips. Intake/coach notes and plan/activity text move to global search. `SPEC.md` §3.2.                                              |
| Global search                                               | clients, plans, activity text                             | **Clients, plans, offers, notifications, check-ins, activity, fixed pages list.** `SPEC.md` §3.9.                                                                          |

## 1. Who and why

- **Owner:** Mohamed, front-end developer in Egypt, works in Arabic and English. Explores front-end opportunities in the Saudi tech market.
- **Project:** Coach SaaS, also called **Ares**. A dashboard for independent coaches to manage clients, plans and check-ins in one place.
- **Timeline:** started in August, paused in September for an internship, v1 is close to release.
- **Goal:** his strongest portfolio project.
- **Learning gaps to close:** integration and end-to-end testing, and the TanStack Query architecture. Teach as well as implement.
- **Working style:** senior-to-junior. Milestones and small tasks, explain tradeoffs, ask before assuming, state when a request conflicts with an earlier decision. Plain English, short sentences.

## 2. Product summary

- **Problem:** coaches use Excel, Sheets, WhatsApp and notes. Data is scattered, reminders are manual, progress tracking is weak.
- **Release 1 (current):** coach-only dashboard. Single mocked coach (no login in v1, see 3.12). No client login, no client app. All client, plan, check-in and subscription data is mocked in memory.
- **Release 2:** Client Companion App (client auth, clients submit workouts, meals and check-ins, invite-link to claim a profile, push/WhatsApp/email notifications) on a full Supabase backend (Auth, Postgres, Storage). **Coach Supabase Auth also lands here.**
- **Later:** Arabic and English with RTL, real tiers and billing, spreadsheet auto-import, agency/team support, calendar/Zoom/payment integrations, plan versioning with tier-based caps.
- **Users:** independent fitness and gym coaches with 5 to 50 clients.

## 3. Final decisions (latest statement wins)

### 3.1 Navigation and screens

- Sidebar: Home, Clients, Plan Builder, Check-ins, Notifications, Subscriptions, Settings.
- **Home:** active clients count + link, monthly revenue (mocked: `$149 × active clients`, may later use offer prices) + coach tier badge, check-ins-to-review count + link, and the **global search box** (planned, not built yet).
- **Clients:** table with search (clients only), pagination, tag filter (AND), 3-state column sorting, archive/reactivate, create-client dialog.
- **Client Page (anchor screen):** back link, info card (name, tags, start date, streak, Message button), 5 tabs: **Overview, Progress, Check-ins, Plans, Notes**.
  - Overview: weight change, assigned plans, and the **activity log** (planned, not built yet).
  - Progress: photos carousel, measurements, charts, per-plan-type compliance.
  - Check-ins: that client's history, review modal, and "Log check-in".
  - Plans: assigned plan cards, edit in place, delete, preview.
  - Notes: intake (read-only), coach notes, check-in review notes.
- **Subscriptions:** the coach defines subscription offers (CRUD) and assigns an offer to a client. Assigning renews the package and reactivates the client.
- **Settings:** coach profile (photo, bio), toast preferences, mocked tier. Milestone 8.

### 3.2 Clients

- Created manually in v1. Archive, never delete. `isActive: boolean` only.
- Archived by the coach, or automatically when the package expires (`checkAndArchiveExpiredPackages`). Renewing reactivates.

### 3.3 Plans

- Three independent types per client: Workout, Nutrition, Cardio. Each has its own checkpoint date and check-in frequency (daily, weekly, monthly).
- **v1: editing a plan overwrites it in place** (`SPEC.md` §3.5, no versions). Plan delete exists.
- **`isActive` rule (T4, Option 2):** editing a plan, template or assigned, **never changes `isActive`**. Only `assignPlanToClient` makes a plan live, and it already deactivates the other plans of the same client and type. Templates are never live (`isActive` stays `false`). Deleting the active plan leaves no active plan for that type — no automatic promotion.
- **Plan versioning is deferred, not cancelled.** Version history on edit, `PlanVersion` and the version-history UI are planned future features; the 3-version cap and the `version_cap_reached` toast are deferred too. **Nothing is built in v1.** The per-type template-count cap in the Plan Builder is a separate deferred item.
- **Plan Builder:** template plans with `clientId: null`, with sub-type, sub-sub-type, tags and drag-drop ordering. Assigning a template **copies** it into a client plan. Editing the template later does not affect assigned plans.
- Sub-type and tag presets are static config in `src/lib/planPresets.ts`. Components may import them directly. This is the only allowed exception to "components never read data directly", because it is static config, not data.

### 3.4 Compliance

Computed, never stored. Per plan type (never blended) for week, month, 90 days. **Two numbers per type (C2):** **adherence** (`as_planned` items ÷ logged items in the window) and **cadence** (distinct due periods with at least one check-in ÷ periods due, where due periods come from the plan's frequency and start date — days / ISO weeks / calendar months). A window with no logged items or no due periods renders `—`, never a misleading 0% or 100%. The current v1 code renders adherence only; cadence is task C2.

### 3.5 Subscriptions (mocked, no real payments)

- The coach's own tier (starter, pro, elite).
- The client's package with an expiry date, optionally linked to an offer (`subscriptionOfferId`, `subscriptionOfferTitle`).
- Offer title is copied onto the package as an audit trail.

### 3.6 Toasts and Notifications page

- Types in v1: `plan_overdue`, `package_expired`. (`version_cap_reached` is deferred with plan versioning.)
- One message per issue, with a dynamically computed elapsed time ("expired 3 days ago"). Every toast also appears on the Notifications page immediately. Dismissing only stops the popup. Max 5 visible, overflow queues. Coach-facing only.
- Notifications page has OR filter chips.
- Separate from these, `actionToastStore` handles short action feedback (non-dismissible, auto-dismiss). Do not mix the two.

### 3.7 Check-in architecture

- v1 mocks fixture data **as if a client app exists**. The coach reviews what the client did against what was assigned. Coach manual entry is the fallback path.
- Each plan defines named items (exercises or meals). A check-in reports per item `as_planned` or `changed`, with actuals and a timestamp for changed items.
- `CheckIn` has `source: 'client_submitted' | 'coach_manual'`, `reviewed`, `reviewedAt?`.
- Daily = verify the client logged correctly and fix problems. Weekly = confirm the last 7 days were on plan and the client is ready for next week. Monthly = confirm the progress goal was hit.
- **`/check-ins` page:** review inbox of **client cards**, with status filter (All / Submitted / Reviewed), changed-item count, review modal, bulk "mark client check-ins reviewed". Manual "Log check-in" lives here as the fallback.
- **Review modal:** diff view grouped by plan type, collapsed/expanded, with a "vs plan / vs previous" toggle and a coach note per item. The diff is computed, not stored.
- **Client Page Check-ins tab:** that client's history grouped per plan, plus "Log check-in" with a plan picker. Both entry points share **one form component**.
- **Owner decision:** manual entry is **wanted**. Design is **Option A**: one plan-driven shared form in a modal, one shared component for both entry points. A `coach_manual` check-in starts **`reviewed: true` with `reviewedAt: now`** because the coach authored it; it still counts in history and compliance. It is task T3 on its own branch off `develop` after T2. Until it ships, `logCheckIn` stays in the contract and has no UI.

### 3.8 Global search and activity log

- `searchAll` exists in code (clients, plans, activity text) but has **no screen yet**, and its shape is narrower than the agreed scope. Task 9.2 widens it. The search box on the Clients list is separate and now filters **name, phone and email only**; tag matching is through the chips (§3.2).
- Global search goes on the **Home page** over the coach's whole workspace: **clients** (name, phone, email, tags, intake notes, coach notes), **plans** (title, sub-type, tags — assigned plans link to the client's Plans tab, templates to the Plan Builder), **subscription offers** (title, description), **notifications** (message), **check-ins** (coach notes and per-item `coachNote`), **activity log** (description), and a **fixed pages/settings list** (Home, Clients, Plan Builder, Check-ins, Notifications, Subscriptions, Settings). Results are grouped; empty/whitespace queries and empty groups render nothing. `SPEC.md` §3.9 and §4.1 define the shape.
- Per-client activity log (`getActivityLog`) is shown on the Client Page, in the Overview tab (9.1). No mutation currently writes entries — the fixtures are the only source, so 9.1 adds the writers.
- Per-client activity log (`getActivityLog`) is shown on the Client Page, in the Overview tab (Milestone 9).
- **Owner decision — logged events** (written inside `data/*.ts` mutations, never in hooks): client created, archived, reactivated, tags changed, coach notes changed; plan assigned, edited, deleted (title and type); check-in reviewed (single and bulk); progress photo and measurement added, edited, deleted; package renewed or an offer assigned. **Not logged:** toast dismissals, filters, searches, reads. Each entry is a readable sentence with the plan or offer title, because global search matches the text.

### 3.9 Data model (current shapes)

```typescript
interface Client {
  id: string
  coachId: string
  name: string
  phone: string
  email: string
  intakeNotes?: string
  coachNotes?: string
  isActive: boolean
  tags: string[]
  createdAt: string
}
interface ClientPackage {
  id: string
  clientId: string
  startDate: string
  expiryDate: string
  isActive: boolean
  subscriptionOfferId?: string | null
  subscriptionOfferTitle?: string | null
}
interface Toast {
  id: string
  coachId: string
  type: 'plan_overdue' | 'package_expired'
  clientId: string
  planType?: 'workout' | 'nutrition' | 'cardio'
  message: string
  triggerDate: string
  dismissed: boolean
  createdAt: string
}
interface ProgressPhoto {
  id: string
  clientId: string
  imageUrl: string
  date: string
  notes?: string
  noteVisibleToClient?: boolean
}
interface BodyMeasurement {
  id: string
  clientId: string
  date: string
  waist?: number
  chest?: number
  hips?: number
  arms?: number
  thighs?: number
  notes?: string
  noteVisibleToClient?: boolean
}
```

- `noteVisibleToClient` is a dormant preview for Release 2. v1 has no client-facing UI for it.
- Plan content, log entries and `CheckIn` match `src/data/types.ts` exactly. Plan content items carry stable `id`s: `WorkoutExercise` and `CardioExercise` each have `id`, and `NutritionMeal` has `id`, `targetCalories`, `targetMacros` and optional `time`. `ExerciseLogEntry`, `MealLogEntry` and `CardioExerciseLogEntry` are as defined in `SPEC.md` §4.1, and `CheckIn` carries `source`, `reviewed` and `reviewedAt?`.
- `Plan` fields are exactly those in `SPEC.md` §4.1 (including `subType`, `subSubType` and `tags`). `PlanVersion` is not in v1.
- `SubscriptionOffer` (`id`, `coachId`, `title`, `durationDays`, `price`, `description?`, `createdAt`) is defined in `SPEC.md` §4.1 and §3.12b.
- **Coach-level custom tags** become a data-layer entity in the cleanup task. Shape and function names are fixed in that task's plan.

### 3.10 Data-access layer and state

- Direct in-memory functions. No simulated HTTP, no MSW. Signatures are designed to be replaced by Supabase calls in v2 with the same names and shapes.
- `getDatabase()` singleton in `src/data/fixtures/index.ts`, seeded once from `seed.ts`, returned by reference, `resetDatabase()` for test isolation. **Verified:** only `src/data/` touches it.
- TanStack Query hooks in `features/*/hooks/` wrap every read and mutation. **Verified:** no component calls `data/*.ts` directly. Hook return types are inferred (the AGENTS.md exception).
- Query keys: factories in `lib/queryKeys.ts` (`clientKeys`, `planKeys`, `checkInKeys`, `progressKeys`, `subscriptionKeys`, `toastKeys`, `activityLogKeys`, `searchKeys`, `coachKeys`). No inline key arrays found. Every mutation invalidates every affected key, including cross-entity ones; `progressKeys.compliance` is invalidated by plan update, delete and assignment (fixed in T1).
- Errors: expected outcomes return discriminated unions (`Result`). Throw only for programmer errors. Top-level Error Boundary for render errors.
- Zustand is for **UI-only state** (sidebar, filters, toast queue, action toasts). Domain data (like custom tags) belongs in the data layer and TanStack Query.
- Extra functions that exist and are now documented: `getPlansForCoach`, `updateBodyMeasurement`, `updateProgressPhoto`, `deleteProgressPhoto`, `deleteBodyMeasurement`, with matching hooks. `getClientPackage` returns `ClientPackage | null`.

### 3.11 Stack (locked)

pnpm, Vite, React, TypeScript (strict), Tailwind v4 (CSS-first, tokens in `globals.css`), shadcn/ui and Radix, TanStack Router, TanStack Query, React Hook Form with Zod, Zustand, Framer Motion (`LazyMotion`), @dnd-kit (accessible drag-and-drop ordering), lucide-react, Recharts, Vitest with React Testing Library, Playwright, oxlint, Prettier with `prettier-plugin-tailwindcss`, DOMPurify in reserve. WCAG 2.1 AA. Every library small and tree-shakable. **Do not use:** Next.js or SSR, Redux, Chakra, GraphQL, MSW, barrel files.

- Supabase Auth is in the stack but **not wired in v1** (see 3.12).
- Gitflow: `main`, `develop`, `feature/*`, `release/*`, `hotfix/*`, Conventional Commits.

### 3.12 Deferred, not cancelled

| Item                                                                 | Planned for                                            |
| -------------------------------------------------------------------- | ------------------------------------------------------ |
| Plan version history (`PlanVersion`, version UI)                     | After v1 (deferred, not cancelled)                     |
| Version cap (3 per type per client) + `version_cap_reached` toast    | After v1 (deferred)                                    |
| Per-type template-count cap in Plan Builder (tier gating)            | After v1, with real tiers                              |
| Manual drag-and-drop client ordering (`sortOrder`, `reorderClients`) | After v1                                               |
| Supabase Auth, login/signup, protected routes                        | Release 2, with the Supabase backend (owner confirmed) |
| Client-visible notes (`noteVisibleToClient` in use)                  | Release 2                                              |
| CI pipeline (lint, types, unit, E2E on every push)                   | Last milestone, with performance work                  |
| Automated accessibility tests                                        | Milestone 9                                            |

**Nothing version-related is built in v1:** v1 edits plans in place, and the toast type stays limited to `plan_overdue` and `package_expired`.

Because v1 has no login, `getCurrentCoach()` returns the mocked coach. Tradeoff: the portfolio demo shows no auth flow, and the E2E practice on auth moves to v2.

### 3.13 Design system

Black-and-white minimal (shadcn/Vercel style) through CSS variables (`--background`, `--foreground`, `--surface`, `--border`, `--muted`, `--accent`, `--accent-foreground`), dark mode through `.dark`, Montserrat headings, Cabin body, scale 12/14/16/20/24/32, weights regular/medium/semibold, 4px spacing, lucide icons 1.5px stroke 20px, flat elevation (`shadow-sm` hover, `shadow-md` modals), glassmorphism only on modals, toast host and sidebar, full interaction states, desaturated semantic colors. If an orange (#FF7A00) filled button is ever used, it needs dark text. `SegmentedControl` is the shared pattern for filters and pickers (client status, check-in status, plan type, compliance period, time unit, Client Page tabs).

## 4. Roadmap

| #   | Milestone                              | Status                                        |
| --- | -------------------------------------- | --------------------------------------------- |
| 0   | Setup                                  | Done                                          |
| 1   | Data layer                             | Done                                          |
| 2   | App shell and navigation               | Done (auth deferred)                          |
| 3   | Clients module                         | Done                                          |
| 4   | Plan Builder and plans                 | Done (in-place edit)                          |
| 5   | Check-ins inbox and logs               | Done; manual entry is a separate planned task |
| 6   | Progress and compliance                | Done                                          |
| 7   | Subscriptions, toasts, notifications   | **Done** (T1 closed 2026-12-04)               |
| 8   | Settings and coach profile             | Not started                                   |
| 9   | Polish, accessibility, performance, CI | Not started                                   |

**Current order (2026-12-08):**

1. **T1 - Finish Milestone 7** - **Done 2026-12-04.** E2E 8/8, compliance invalidation in the three plan mutations, relative checkpoint dates, subscriptions and notifications covered at the browser level.
2. **T2 - Rule-compliance cleanup** - **Done 2026-12-05.** Custom tags moved into the data layer (`tagStore` deleted), self-hosted Montserrat/Cabin, arbitrary values replaced with tokens and component classes, all unsafe casts removed, the fixture seed and eight oversized files split, dead files and unused dependencies removed.
3. **T1d — T1 leftovers** — toast close calls `dismissToast`, delete the unused `useToastStore`; Home skips the sweep invalidation when nothing was archived; component tests for the tag dialog, the progress add dialogs and the plan content forms; E2E moves into the pre-push Husky hook.
4. **T1c — Technical errors** — top-level Error Boundary, 404 page and route `errorComponent`, global Query/mutation `onError` action toast. Business outcomes stay typed results.
5. **T1b — Runtime toasts** — create `package_expired` when the sweep archives a client and `plan_overdue` from the checkpoint date, one per issue, no duplicates.
6. **T4 — One active plan per client and type** — own branch.
7. **C2 — Compliance, two numbers** — adherence plus cadence per plan type (§3.4).
8. **T3 — Manual check-in entry** — own branch off `develop` (section 3.7), Option A.
9. **T5 — Edge cases** — DST streak, nutrition decimal sums, "Deleted plan" inbox group, pagination clamp after archiving, template-edit notice.
10. **Cleanup commit** — delete `readme-setup.md` and `REPO_STATE_FOLLOWUP.md` once every finding in them is covered.
11. **Milestone 8** — Settings and coach profile.
12. **Milestone 9** — split into 9.1–9.9 (activity log → search → architecture → performance → UI polish → accessibility → test infra → CI → release).

**Milestone 8 is gated.** It does not start until T1d, T1c, T1b, T4, C2, T3 and T5 are all finished. They are worked in sequence, their sync docs stay in the working tree, and the whole batch is committed and pushed together.

**T3 design choices (recorded, settled when T3 starts):** the three questions from the T3 plan are parked here rather than answered now, because they only matter when that task is written. Current recommendation for each: (1) a `changed` item is valid with at least one actual **or** a non-empty note; (2) block future dates and dates before the client's start date, and allow a second check-in for the same plan and date; (3) keep a plan with no items selectable and disable submit with a clear message. Confirm or change them at T3 kickoff.

Milestone 9 also holds: CI (lint, types, unit, E2E on every push), performance work (route code-splitting, **resource hints** — `preload` scoped to the two Latin woff2 files with `crossorigin`, `modulepreload` for critical route chunks, no third-party `preconnect`; measured initial JS/CSS/font bytes and LCP/CLS/INP on Home and Clients, observed with **both** `chrome-devtools-mcp` for interactive traces and **Playwright + CDP** for repeatable CI numbers), automated a11y checks, consistent empty states (text only), **a styling/animation/UX-practices improvement pass** (Framer Motion `LazyMotion` entrances, hover/press/focus polish, glassmorphism only where specified, spacing and typography consistency, plus a documented checklist of the UX practices applied), WebAssembly or strict-TDD experiments if a task has a real case.

## 5. Quality gate (every task)

Run `oxlint`, `prettier --check .`, `tsc -b --noEmit`, `vitest run` and `playwright test`, and **always report all five in a table with counts**, even when everything passes. If an E2E test fails: stop, report the test name and cause, say whether the current changes caused it, propose a fix, and do not commit or start new work until the owner decides. Never call a task done with a failing E2E test. E2E locators must be unambiguous — scope them to a landmark such as the sidebar nav.

Baseline on 2026-12-05 (after T2): oxlint 0 warnings; Prettier clean; `tsc -b --noEmit` 0 errors; Vitest **295 passed in 35 files**; Playwright **8 passed** (`appShell`, `clientsPage`, `planBuilder`, `subscriptions`, `notifications`). Build: one 1,201.49 kB chunk (353.22 kB gzip) plus a 60.07 kB stylesheet (10.18 kB gzip); fonts are emitted as self-hosted woff2 files and only the Latin subset is fetched. `pnpm-lock.yaml` is excluded from Prettier via a new `.prettierignore`.

**Documentation sync (added 2026-12-02).** Every task also runs the impact check in `AGENTS.md` §6.1 and updates `README.md` / `ENGINEERING_NOTES.md` when the change is listed there, including the "Document status" block in both files. If nothing documented changed, the report says "no docs impact". A task is not complete while either document contains a claim that is no longer true. This exists because the first documentation audit went stale: Phase 5 findings were never written to the working file, and the status table kept saying "in progress" after the phase closed.

**Sync-doc commit timing (added 2026-12-04).** `README.md`, `ENGINEERING_NOTES.md`, `REPO_STATE.md` and `readme-setup.md` are refreshed in place but stay **uncommitted in the working tree** across tasks; they are committed once, with the batch they belong to, right before that batch is pushed. No separate `docs:` commit after each task.

Test gaps from the audit: Auth (deferred), Home page (partial), Client Page Overview and Notes (partial), Check-ins history (partial), no automated accessibility suite.

## 6. Working files

- `SPEC.md`, `AGENTS.md` and `PROJECT_CONTEXT.md` (this file) live in the **repo root**. They are the three living documents; update them in the same change as the code.
- `README.md` and `ENGINEERING_NOTES.md` live in the **repo root** too. They describe the current repository state and are kept in sync by `AGENTS.md` §6.1; both open with a "Document status" block.
- `REPO_STATE.md`: overwritten by every task and audit report, following the handover template in section 8.
- `OPENCODE_FOLLOWUP.md`: **obsolete**, do not use.
- Six skills under `.opencode/skill/` (singular).
- `docs/design-system/`: **dropped**. Design tokens live in `src/styles/globals.css`; `SPEC.md` §6 is the design reference.
- `CHECKIN_REVISION.md`: merged into this file and `SPEC.md`.
- Figma/AI-design prompt: not delivered, regenerate if wanted.

## 7. Remaining questions

None open. The `updatePlan` / `isActive` rule was decided on 2026-11-30 (Option 2: editing never changes `isActive`; only assignment makes a plan live).

Closed since the last sync: plan version history (deferred, not cancelled), manual check-in form (Option A, `reviewed: true`), fonts (self-hosted fontsource variable packages, Latin subset — no Google Fonts CDN request), activity-log events (listed in section 3.8), toast stack (`max-h-96 overflow-y-auto`, 5 visible), `isActive` sibling rule (Option 2).

T2 decisions (2026-12-05): custom tags live in the fixture database and are read through `clientKeys.tags(coachId)` (no separate store or key); `tw-animate-css` is kept because the shadcn dialog/alert-dialog/popover/select primitives depend on its animation classes; `framer-motion` stays declared for the Milestone 9 animation pass; the fixture seed is split into per-entity modules behind the unchanged `seedDatabase()` entry point; `src/routeTree.gen.ts` is excluded from lint instead of being edited; `.prettierignore` excludes the lockfile.

Decisions (2026-12-08): Milestone 9 is split into 9.1–9.9 in the order activity log → global search → architecture → performance → UI polish → accessibility → test infrastructure → CI → release, each needing its own RADIO and approval. The order before Milestone 8 is T1d → T1c → T1b → T4 → C2 → T3 → T5 → cleanup commit. C2 and the T5 DST-streak fix are strict-TDD candidates (flag at kickoff, never default). Compliance gets two numbers (adherence + cadence). Clients-list search narrows to name/phone/email; intake notes move to global search. Global search covers clients, plans, offers, notifications, check-ins, activity and a fixed pages list. `framer-motion` stays; `@supabase/supabase-js` returns in v2. A template edited after assignment does nothing, by design — the coach gets no notice until T5.

One scope note from T1: `ENGINEERING_NOTES.md` had listed the missing Error Boundary under T1, but the approved T1 plan did not include it. It is now carried under Milestone 9. The owner can bring it forward.

## 8. Handover protocol

1. **Baseline.** The newest annotated tag `claude-sync-YYYY-MM-DD` marks the last state Claude has read. Never move or delete old tags. If a tag with that date already exists, add `-2`, `-3` and so on.
2. **Handover file.** `REPO_STATE.md` is the handover. Overwrite it for every audit or task. It must contain these sections, in this order:
   1. **Header:** generated date, HEAD hash and subject, branch, baseline tag with its hash and date.
   2. **Working tree:** `git status --short`, grouped, with a one-line reason per group.
   3. **Commits since baseline:** `git log --oneline <tag>..HEAD`, or "none".
   4. **Files changed since baseline:** `git diff --stat <tag>..HEAD`, plus the uncommitted stat.
   5. **Doc changes since baseline:** `SPEC.md`, `AGENTS.md`, `PROJECT_CONTEXT.md`, by section, old → new, one sentence each.
   6. **Decisions recorded since baseline** (the owner's answers).
   7. **Quality gate table:** `oxlint`, `prettier --check .`, `tsc -b --noEmit`, `vitest run`, `playwright test`, each with counts, even when all pass.
   8. **Project copies to refresh:** the docs that changed since baseline, or "none". The Claude Project holds static copies of the docs, so the owner replaces those files there.
   9. **Open questions.**
3. **Owner flow.** The owner sends Claude only `REPO_STATE.md`. Claude patches its picture from sections 3 to 8 and asks about section 9.
4. **Marker flow.** Every prompt Claude writes starts with a `SYNC MARKER` line (commit hash and date of the handover Claude read). OpenCode's first action is to create the annotated tag `claude-sync-<date>` on that commit. The tag does not contain uncommitted files, so section 2 of the handover must list them.
