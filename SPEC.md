# SPEC.md — Ares Coach App Platform (Release 1 / MVP)

> **This file is the single source of truth for this project.**
> All AI agents (Cursor, Opencode, Claude, or any future session) must rely solely on this document.
> If chat history and this file ever conflict, **this file wins but ask me first**.
> Any feature change, logic update, or code modification made during implementation **must be reflected here immediately**.
> **Companion file:** `PROJECT_CONTEXT.md` holds roadmap status, the sync log and the Deferred list. If it and `SPEC.md` disagree, stop and ask the owner.

---

---

## 1. Project Overview

- **Project Name:** Ares Coach App (working name)
- **Goal:** Replace independent fitness and gym coaches' fragmented workflow (Excel, WhatsApp, Notes) with a single professional platform for managing clients, coaching plans, and check-ins.
- **Release 1 Scope:** Coach Dashboard only — no client-facing app, no client login. All client/plan/check-in/subscription data is mocked/local. Coach auth is **deferred to Release 2**; v1 runs with a mocked current coach (`getCurrentCoach()`), so there is no login/signup or protected-route gate in v1.
- **Release 2 (future, out of scope now):** Client Companion App — client login, self-submitted check-ins (becomes the _primary_ flow; coach manual entry becomes the fallback), invite-to-claim onboarding, external notifications (push/WhatsApp/email), full real backend (Supabase Auth + Postgres + Storage).

### Tech Stack & Constraints (The Golden Rules)

| Layer           | Choice                                                                                                                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Package manager | **pnpm**                                                                                                                                                                                          |
| Build tool      | **Vite** (client-side SPA — explicitly **NOT** Next.js, no SSR)                                                                                                                                   |
| Framework       | **React** + **TypeScript** (strict mode, no `any`)                                                                                                                                                |
| Styling         | **Tailwind CSS** v4 (CSS-first — no `tailwind.config.ts`; `@theme` + token overrides via CSS), design tokens as CSS root variables (see §Design System)                                           |
| UI components   | **shadcn/ui** (Radix + Tailwind, copied into repo — not Chakra, not both)                                                                                                                         |
| Routing         | **TanStack Router** (chosen over React Router for type-safety + built-in code-splitting)                                                                                                          |
| Server state    | **TanStack Query**                                                                                                                                                                                |
| Client/UI state | **Zustand** (not Redux — overkill for this scale)                                                                                                                                                 |
| Forms           | **React Hook Form** + **Zod** validation                                                                                                                                                          |
| Animation       | **Framer Motion**, using `LazyMotion` + `domAnimation` (default) / `domMax` (only where strictly needed) to minimize bundle size                                                                  |
| Drag & drop     | **@dnd-kit** (`@dnd-kit/core` + `@dnd-kit/sortable`) — accessible (keyboard) reordering for exercise/meal lists                                                                                   |
| Icons           | **lucide-react**                                                                                                                                                                                  |
| Charts          | **Recharts** (for measurement/progress charts)                                                                                                                                                    |
| Auth (v1)       | **Deferred to Release 2** — v1 uses a mocked current coach, no login/signup. Supabase Auth (single coach account, no team/agency roles) lands with the v2 backend.                                |
| Data (v1)       | **Direct in-memory/local data-access functions returning fixture data** — see note below                                                                                                          |
| Backend (v2)    | Full Supabase (Auth + Postgres + Storage)                                                                                                                                                         |
| Testing         | **Vitest** + **React Testing Library** (unit/integration), **Playwright** (e2e)                                                                                                                   |
| Lint            | **oxlint** — zero warnings/errors (no inline disables without user-approved exception)                                                                                                            |
| Format          | **prettier** + **prettier-plugin-tailwindcss** (auto Tailwind class sort) — run after every edit                                                                                                  |
| Accessibility   | **WCAG 2.1 AA** minimum, on every shared component                                                                                                                                                |
| Version control | **Gitflow**: `main` (production-ready) ← `release/*` ← `develop` ← `feature/*`; `hotfix/*` branches from `main`. Commits follow **Conventional Commits** (`feat:`, `fix:`, `chore:`, `refactor:`) |

**Do Not Use:**

- Next.js / any SSR framework (this is a client-side SPA)
- Redux (use Zustand)
- Chakra UI (use shadcn/ui only — do not mix UI libraries)
- GraphQL (no backend layer needing it; Supabase's native REST-style client is sufficient in v2)
- A simulated REST/HTTP mock layer (e.g., MSW) — **explicitly rejected**, see note below
- WebAssembly and strict TDD by default — **not rejected outright**; see §Experimental Techniques

> **Note on Mock Data Strategy (deliberate deviation from a generic "mock API" pattern):**
> This project does **not** simulate real HTTP REST endpoints for its mock data (no MSW, no fake network layer, no request/response JSON contracts over HTTP). Instead, v1 uses a **direct data-access layer**: a set of plain TypeScript functions (e.g., `getClients()`, `updatePlan()`) that operate on in-memory/local fixture data and return typed objects/Promises directly — no network simulation involved. This was a deliberate, explicit decision (not an oversight) to keep v1 simple. These function signatures are designed to be **drop-in replaceable** with real Supabase calls in v2 — same names, same shapes, different internals. Do not introduce a mock REST/HTTP layer unless this decision is explicitly revisited.

> **Note on packages (T2):** `framer-motion` **stays** — it is the declared animation stack for the Milestone 9 styling/animation pass. `@supabase/supabase-js` was **removed in T2** because v1 has no backend calls, and it is **re-added in v2** with the Supabase backend. The T2 fixture-seed split into per-entity modules **stays**; `seed.ts` remains the assembler behind the unchanged `seedDatabase()` entry point.

> **Note on Experimental Techniques (WebAssembly, strict TDD):**
> Neither is used by default. However, if during implementation a specific task appears to have real, measurable justification for either (e.g., a genuinely CPU-heavy computation for WASM, or a task where writing tests first would meaningfully reduce risk for TDD), **flag it to the user and ask before proceeding** — don't default to using them, but don't silently rule them out either.

---

## 2. Coding Constitution (Mandatory Standards)

- **Clean Code:** Modular, DRY, self-documenting. **DRY is the priority; KISS is the default shape** — extract shared code on the second real duplication, keep the simplest solution that meets this spec, and ask the owner only when an extraction is critical (it changes behaviour, ownership, or a public interface). Feature-based folder structure (see §5), not MVC — components own their own view+logic, grouped by domain (clients, plans, check-ins), not by technical layer.
- **Readability:** Clear naming (no abbreviations like `clt` for `client`), comments only for non-obvious logic (e.g., why version cap defaults to 3, why compliance is per-plan-type not blended).
- **Accessibility (a11y):** All UI components must be ARIA-compliant, fully keyboard-navigable, with visible focus rings (2px, accent color, 2px offset) — non-negotiable, not a "nice to have."
- **Type Safety:** Strict TypeScript. No `any`. All data flows through the typed interfaces defined in §4.
- **Bundle discipline:** Every library choice must be small and tree-shakable — this was an explicit, repeated requirement throughout planning. Verify before adding any new dependency.
- **Sync Protocol:** Code must always match this SPEC.md. If SPEC.md changes, code must be refactored to match — **update this file first, before or alongside any feature implementation, never rely on chat memory alone.**

---

## 3. Core Features (MVP Scope)

### 3.1 Authentication

- **Deferred to Release 2.** v1 has no login, signup, or protected-route gate. The app runs with a single mocked coach returned by `getCurrentCoach()` (§4.2), so every route is accessible directly.
- **Release 2 (planned):** Coach signs up/logs in via Supabase Auth. Single account per coach; no roles, teams, or permission tiers. Unauthenticated users cannot access any route except login/signup; session persists across reloads.
- **Tradeoff:** the v1 portfolio demo shows no auth flow; auth E2E practice moves to v2.

### 3.2 Client Management

- **Description:** Coach manually creates, views, searches, tags, archives, and reactivates clients.
- **User Flow:** Coach clicks "Add Client" → enters name, phone, email, intake notes, optional tags → client appears in list (active).
- **Acceptance Criteria:**
  - Client list supports search, being narrowed to **name, phone, email only** (moved to **Milestone 10**, 2026-12-20 — today the search also matches `intakeNotes`). Tag filtering uses toggle chips; tags are matched through the chips, not the text query. Plan titles, activity log text, intake notes and coach notes move to global search (§3.9).
  - Tag filtering is **AND semantics**: selecting multiple tags shows only clients carrying all selected tags. Tag chips include preset tags, tags in use by existing clients, and the coach's custom tags. Custom tags are a **coach-level list in the data layer**, merged into `getAllTags(coachId)`; the Zustand `tagStore` is removed. Like all mock data, custom tags reset on reload in v1; in v2 they are stored in Supabase.
  - Client list sorts by **name** or **created date**, ascending/descending via column-header toggles (3-state cycle: asc → desc → off). Sorting applies client-side after filtering; the `getClients()` contract (§4.2) is unchanged.
  - The list **clamps to the last existing page** when archiving or filtering shrinks the result set, so the coach never lands on an empty page that no longer exists.
  - **Future (deferred from v1):** manual drag-and-drop client ordering (coach-controlled order). It requires a `sortOrder: number` field on `Client` (SPEC §4.1) plus a `reorderClients(orderedIds)` data-access function (SPEC §4.2) with an invalidating `useMutation`. v1 ships column sorting only.
  - Archiving (`isActive: false`) hides from active list but retains all data — happens either manually or automatically when a client's package expires.
  - Reactivating (manual or via package renewal) restores `isActive: true`.
  - **Reactivation edge case (verified 2026-12-19):** manual **Reactivate** sets only `Client.isActive = true`. A client archived by package expiry therefore returns to the active list while the `ClientPackage` stays inactive and expired, so the package card still shows **Expired / Renew package**. The proposed future **Client renewal flow** is recorded in §3.12b (not built; moved to Milestone 10 on 2026-12-20).
  - **Clients-page Archive / Reactivate buttons (verified 2026-12-19; overlap fixed by 9.2 on 2026-12-20).** Read-only Playwright reproduction confirmed each button opens a confirmation dialog and, once confirmed, the data changes, an action toast appears, and the list refreshes (the row leaves Active and the row leaves Archived; on All the badge updates). At 1280×720 the always-visible five-toast stack used to overlap the Actions column; the **9.2** toast panel replaces it with a header bell and a panel that starts collapsed when there are more than 3 active toasts, so the overlap no longer happens.
  - Tags: small preset list (e.g., Weight Loss, Strength, Nutrition-only, VIP, New Client) + custom tags allowed.

### 3.3 Client Page (Anchor Screen)

- **Description:** The primary screen per client — not a generic dashboard. The page opens with a **Back to clients** link, then a **client info card** (name, tags, Start date, Check-in streak, Message button) followed by **tabbed sections** — Overview, Progress, Check-ins, Plans, Notes — all scoped to that one client.
- **Acceptance Criteria:**
  - A **Back to clients** link returns the coach to the Clients list (`/clients`) from anywhere on the page.
  - The info card shows the client's **name**, their **tags**, a **Message** button (chat placeholder — messaging is a v2 feature), **Start date** (creation date), and **Check-in streak** (consecutive calendar days with a submitted check-in, counted back from the most recent one; days are compared by local calendar date, so a daylight-saving change neither breaks nor extends a streak).
  - **Known issue (recorded 2026-12-20):** the Client Page has **no client status badge** (the only Active/Archived badge is on the Clients list row, reading `client.isActive`). An archived client therefore looks fully active on their own page. A client status badge on the Client Page is scheduled for **Milestone 10**.
  - **Overview tab:** Weight change (first vs. latest recorded body weight; shows the single latest weight if only one is recorded) plus the client's assigned plans — each with title, type, tags, and assignment timestamp. It ends with the **Activity log** section (§3.14): newest-first entries, the latest **5** shown with a **Show all (n)** button to reveal the rest and **Show latest 5** to collapse again.
  - **Progress tab:** Body weight over time and body measurements (waist/chest/hips/arms/thighs) rendered as Recharts line charts, plus a **Change per check-in** bar chart showing the weight delta at each reading vs. the previous one (first reading shows no bar), plus the progress photos gallery as a photo grid. The **Body weight** section shows a signed change summary (first → latest weight) beside the charts. **`alt` text is mandatory on every progress photo image** (WCAG).
  - **Check-ins tab:** check-in history grouped per plan, showing changed items as deltas plus coach notes. Each item acts as a button that opens the **same review modal** as the Check-in page (with per-change coach-note editing and weight-vs-last comparisons, §3.6).
  - **Plans tab:** the plan cards (§3.5) plus a **per-plan-type compliance card** (§3.8) with week / month / 90-day windows.
  - **Notes tab:** intake notes (read-only), an editable **Coach notes** textarea for the coach's private note about the client (`Client.coachNotes`), and the notes the coach wrote during check-in reviews — coach-private only ("visible only to the user") — never client-facing in v1.
  - **Section tabs** (Overview / Progress / Check-ins / Plans / Notes) use the shared **segmented control** (§ Design System) — the same component, styling, and transition as the client status filter on the Clients list, the check-in status filter on the Check-ins page, the plan-type picker, the check-in frequency picker, and the time-unit (sec/min) picker.
- **Access & security (Client Page only, coach dashboard):**
  - The `$clientId` route param is validated as a **UUID** at the route boundary; a non-UUID id renders the not-found state (no query attempt).
  - The page renders client data only when the client belongs to the authenticated coach (`client.coachId === coach.id`). An unknown client, an invalid UUID, or a client owned by another coach all render the **same** not-found state — the UI never reveals whether a client id exists.
  - The page title/description shows the client's **name**, never the raw id.
  - v1 enforces this in the UI + data-access seam (single mocked coach); v2 replaces it with real Supabase Row-Level Security — the route/UI check stays as defense-in-depth, not a replacement for RLS.

### 3.4 Plan Builder

- **Description:** Coach builds a general plan (Workout, Nutrition, or Cardio type) independent of any specific client — a reusable template — then assigns it to a client later.
- **User Flow:** Coach opens Plan Builder → creates/edits a template (sets exercises/macros/cardio targets) → later selects "Assign to Client" → picks client + sets checkpoint date + check-in frequency.
- **Acceptance Criteria:**
  - Assignment is a **copy**, not a live link: editing the original template afterward does **not** affect any already-assigned client's plan.
  - Each client can have up to 3 plan _types_ concurrently (Workout, Nutrition, Cardio), each independent.
  - Every plan carries a **plan type (subType), optional sub-type (subSubType, workout-only), and tags**, chosen from per-type preset lists:
    - Workout plan types: `full body`, `upper & lower`, `ppl`, `ulppl`, `arnold`, `pro split`. Each workout plan type maps to a set of sub-types (e.g. `ppl` → push/pull/legs, `pro split` → chest/back/bior tri/shoulder/legs); `full body` has no sub-types. Every workout plan type also offers a free-text `other` option.
    - Nutrition plan types (goal): `deficit`, `maintain`, `surplus`; nutrition tags (style): `Intermittent Fasting`, `Vegetarian`, `Vegan`, `High-Protein`, `Low-Carb`, `Low-Fat`, `Keto`.
    - Cardio plan types: `LISS`, `MISS`, `HIIT`, `Fartlek Training`, `Circuit Training`.
    - `subType: string | null` (single pick, labeled "Plan type" for workout/cardio and "Goal" for nutrition) + `subSubType: string | null` (workout-only) + `tags: string[]` (multi) live on `Plan` (§4.1) and are copied to the client's plan on assignment.
  - Workout exercises carry detailed prescription fields: **rest interval (seconds), intensity (all of RPE / RIR / % of 1RM may be set simultaneously, each optional), and rep tempo**, in addition to name/sets/reps/notes (§4.1).
  - Exercise (and meal) ordering is **coach-controlled via accessible drag-and-drop** (@dnd-kit, keyboard supported); order is preserved as authored.
  - Nutrition plans are **meal-based**: the coach splits targets into meals, each with its own food items and per-meal macros (protein/carbs/fat/kcal). Plan and meal **calories and macros are whole numbers** — the inputs reject decimals, so the sum check is exact — and the form **blocks saving when the sum of all meals' calories/macros does not match the plan targets** (per-macro mismatch messages) — it does not auto-adjust targets.

### 3.5 Plans (Assigned) & Editing

- **Description:** Each assigned plan has an estimated checkpoint date. At checkpoint, coach reviews and chooses to continue or edit.
- **Acceptance Criteria:**
  - Editing saves the changes **in place**, overwriting the plan's `content`, title, and sub-type/tags. The edited plan remains the same single record — no versioning.
  - **`isActive` rule (T4, Option 2):** editing a plan — template or assigned — **never changes `isActive`**. Only `assignPlanToClient` makes a plan live, and it deactivates the other plans of the same client and type. Templates are never live: their `isActive` stays `false`. Deleting the active plan leaves no active plan for that type (no automatic promotion).
  - Editing an assigned plan can **rename it and change its plan type / sub-type / tags** — the edit dialog mirrors the Plan Builder editor; saving persists the meta and content on the `Plan` itself.
  - **Delete dialog wording (9.5, 2026-12-26):** one shared `DeletePlanDialog` serves both Plan Builder templates and assigned plans. A template shows `Delete template "{title}"?` with `This deletes the template only. Plans already assigned to clients are copies and are not affected.` and action `Delete template`. An assigned plan shows `Delete "{title}"?` with `This deletes the plan assigned to this client. Its existing check-ins are kept.` and action `Delete plan`.
  - Each plan type is reviewed/edited fully independently of the others (no shared schedule).
  - **Future roadmap note (deferred, NOT in v1):** a **per-type template-count cap in the Plan Builder** (e.g., max 3 templates per type) is planned as a mocked-then-real subscription-tier gating feature (`starter` / `pro` / `elite`, §3.10) — the free tier limits how many _builder templates_ a coach can keep.

#### Plan versioning — deferred, not cancelled

- **Version history on edit**, the **`PlanVersion` entity** and the version-history UI are **planned future features (deferred, not cancelled)**. The **cap of 3 versions per plan type per client** and the **`version_cap_reached` toast** are **deferred** as well. **Nothing is built in v1** — v1 edits plans in place (see above). The **per-type template-count cap** in the Plan Builder (§3.5) is a separate deferred item.

### 3.6 Check-ins

- **Description:** v1 mocks fixture data **as if a client app exists** — the coach reviews what the client did against what was assigned. Coach manual entry is the **fallback path** and lives on the same screens, not a separate flow. It is **deferred (owner decision 2026-12-15)**: it only matters for a client who refuses to use the client app, which is a Release 2 concern, so v1 ships without it. `logCheckIn` stays in the §4.2 contract and is unused by the UI. The design decisions below are kept as the reference for the future task — nothing in them is built in v1.
- **Acceptance Criteria:**
  - Frequency configurable per client/plan: daily, weekly, or monthly.
  - **Cadence meaning (built in 9.5, 2026-12-26):** each assigned plan card shows a frequency badge (`Daily check-ins` / `Weekly check-ins` / `Monthly check-ins`) and the plain-words meaning directly underneath, from `CADENCE_LABELS` and `CADENCE_DESCRIPTIONS` in `src/lib/checkInCadence.ts` (moved out of `features/check-ins/` so `plans` can import it without a feature cycle). Covered by `tests/unit/features/plans/PlanCard.test.tsx` (3-row `it.each` plus the null-frequency case). Decided 2026-12-19.
    - **Daily** = coach verifies the client logged/completed workout & nutrition correctly, fixes plan issues if needed.
    - **Weekly** = coach confirms the client did everything right over the past 7 days, ready for next week.
    - **Monthly** = coach confirms the client hit the estimated progress goal set for that period.
  - Each plan defines **named items** (exercises or meals). A check-in reports **per item** `as_planned` or `changed`, with actual values and a timestamp for changed items. `CheckIn` carries `source: 'client_submitted' | 'coach_manual'`, `reviewed`, and `reviewedAt?` (§4.1).
  - **`/check-ins` page (review inbox):** **client cards** with status filter (**All / Submitted / Reviewed**), changed-item count, submission timestamp, and a review modal. The modal has two actions: **Mark as reviewed** (marks all of that client's unreviewed check-ins as reviewed at once) and **Message client** (chat placeholder — messaging is a v2 feature). Manual **"Log check-in"** is deferred (not built in v1); see the deferred design below.
  - **Review modal:** diff view **grouped by plan type** (Workout / Nutrition / Cardio), shown **collapsed** and expanded on click; a **"vs plan / vs previous"** toggle; and a **coach-note textarea per changed item**. The diff is **computed, not stored**. Items are shown as **deltas only** (e.g. `+150 kcal · -5 P · +15 C`), never as target vs. actual pairs, and items done as planned carry no line. Notes on an item are treated as a change.
  - **Coach notes:** each change has a private note (`coachNote` on the log entry, §4.1) persisted via `updateCheckInItemCoachNote` and shown on the client's check-in cards; **in v2 they are excerpted into the client's notification summary.**
  - **Client Page Check-ins tab:** that client's history grouped per plan. Deleted-plan check-ins use one **`Deleted plan`** heading and each card carries `(deleted)`; deleting a plan with no check-ins shows no `Deleted plan` heading. Only the `/check-ins` inbox and the review modal group deleted-plan check-ins by plan type (Workout / Nutrition / Cardio). The **"Log check-in"** action and its plan picker are deferred with the manual entry design below.
  - **Deleted plans:** deleting an assigned plan keeps its check-ins, and they stay visible in both the inbox client cards and the Client Page Check-ins tab. They are marked `(deleted)`, show no deltas because the plan content is gone, and their changed-item count comes from the entries the client marked `changed`. `getAllCheckIns` is scoped by the coach's clients, never by plan ids, so a deleted plan cannot hide a check-in. Deleting a template in Plan Builder affects only the template: assigned plans are copies and keep their check-ins unchanged.
  - **Manual entry design (deferred, T3, Option A):** one **plan-driven shared form** in a modal, rendering one row per plan item with an `as_planned` default and per-item change fields. A `coach_manual` check-in is created with **`reviewed: true` and `reviewedAt: now`** — the coach is its author, so it never inflates the review inbox, while still counting in history and compliance. Nothing in this bullet ships in v1.
  - **T3 validation rules (owner-confirmed 2026-12-08, kept for the future task):**
    - A `changed` item is valid with **at least one actual value or a non-empty note**.
    - **Block future dates and dates before the client's start date.** A second check-in for the same plan on the same date is allowed.
    - A plan with **no items** stays selectable in the plan picker, shows a message, and disables submit.
  - **Concurrency rule:** last-write-wins, no conflict warning needed.

### 3.7 Progress Tracking

- **Description:** Progress photos and body measurements (waist, chest, hips, arms, thighs), tracked over time, displayed inside the Client Page.
- **Acceptance Criteria:** Chronological photo gallery; body-weight and measurement history rendered via Recharts line charts, with the **Body weight** section showing a signed first → latest change summary and a **Change per check-in** delta bar chart (each reading vs. its predecessor).

### 3.8 Compliance / Adherence Rate

- **Description:** Computed (not stored) view with **two numbers per plan type** (C2).
- **Adherence:** `as_planned` items ÷ logged items in the window (the current v1 number). Changes are counted as `changed` for now; see the deferred positive-change rule below.
- **Cadence:** distinct due periods with at least one check-in ÷ periods due in the window. Due periods come from the plan's check-in frequency and its assignment/start date (`Plan.createdAt`): days for `daily`, ISO weeks for `weekly`, calendar months for `monthly`. Period keys use local calendar time and are clipped to the selected window and the plan start date; the current in-progress period counts as due once it has started.
- **Acceptance Criteria:** Shown **per plan type** (Workout / Nutrition / Cardio separately) — never as one blended client-level number. Supports week / month / 90-day windows (local calendar days, including today: 7 / 30 / 90). One compliance card per plan type inside the client page's **Plans tab**, each with its own period selector showing both numbers and their labels. A window with no logged items (adherence) or no due periods (cadence) renders `—`, never a misleading 0% or 100%.
- **Deferred rules (owner decision 2026-12-15):**
  - **Positive changes in adherence:** a changed item whose change is an improvement over the plan should count as adherent, and a non-positive change should stay non-adherent. This is deferred to a future version because "positive" depends on the plan type and goal (for example, more protein is good, but more calories is bad on a `deficit` plan), and workout logs carry no target weight to compare against. C2 counts only `as_planned` items for adherence.
  - **Rest days and free days in cadence:** a day off (workout rest days; cardio or nutrition plans may later allow one or two free days) must not count as a missed cadence period. This is deferred to a future version; v1 cadence treats every due period as expected.

### 3.9 Global Search

- **Description:** One search box on **Home** across the coach's whole workspace. In-memory, case-insensitive substring matching (no indexing in v1; deferred to v2 real-data scale). Results are grouped and each result navigates to its screen.
- **Entities and fields:**
  - **Clients:** name, phone, email, tags, intake notes, coach notes → Client Page.
  - **Plans:** title, sub-type, tags → the client's **Plans** tab when assigned; the **Plan Builder** when `clientId` is `null` (template).
  - **Subscription offers:** title, description → Subscriptions.
  - **Notifications:** message → Notifications.
  - **Check-ins:** coach notes (check-in level and per-item `coachNote`) → the client's **Check-ins** tab.
  - **Activity log:** description → Client Page (Overview tab).
  - **Pages and settings:** a fixed list of screen names (Home, Clients, Plan Builder, Check-ins, Notifications, Subscriptions, Settings) → the route.
- **Acceptance Criteria:** An empty or whitespace query returns no results. Groups with zero matches are not rendered. The Clients-list search is a separate, narrower filter (§3.2); narrowing it from the current wider match to **name, phone and email only** is part of **Milestone 10**. Every mutation that changes a searched field invalidates `searchKeys.all`. The search UI on Home is scheduled for **Milestone 10** (still a v1 scope item).

### 3.10 Subscriptions (Mocked, No Real Payments)

- **Description:** Two independent-but-linked concepts:
  1. **Coach's own subscription to Ares Coach App** — mocked tiers (`starter` / `pro` / `elite`), gates things like the Plan Builder template-count cap (future, see §3.5).
  2. **Client's paid package/subscription to the coach** — mocked, has an expiry date.
- **Acceptance Criteria:**
  - When a client's package expires, the client is **automatically archived** (`isActive: false` on both `Client` and `ClientPackage`).
  - Renewing/paying (`renewClientPackage`) automatically **reactivates** the client (`isActive: true` on both).
  - No real payment processing anywhere in v1.

### 3.11 In-App Toasts & Notifications Page

- **Description:** Coach-facing alerts only (no external notifications in v1).
- **Types:** `plan_overdue`, `package_expired`.
- **Acceptance Criteria:**
  - One message per issue with a **dynamically computed elapsed time** (e.g., "expired 3 days ago" — computed at render from a stored `triggerDate`, never a static day-count snapshot, never re-fires as a new message each day).
  - **Every toast automatically appears in a dedicated Notifications page immediately** — this is not conditional on dismissal.
  - "Don't show me again"/OK only stops it from actively popping up (`dismissed: true`) — it does not remove it from the Notifications page.
  - Max **5 toasts visible at once**, overflow queues.
  - Notifications page supports **type filtering via toggle chips** (`Plan overdue` / `Package expired`) with **OR semantics** — selecting no chip shows all, selecting one shows only that type, selecting both shows all. Visual style mirrors the Clients tag chips.
  - Each notification card is **clickable and navigates to the client page** (`/clients/$clientId`); the card also has a **Message** button (chat placeholder — messaging is a v2 feature) that shows a toast without navigating; the dismiss button stops propagation so it does not trigger navigation.
  - **Runtime generation (T1b, owner-confirmed 2026-12-08):** one function, `syncCoachNotifications(coachId)`, runs in the app shell **once per app open** (not only on Home). It calls the unchanged `checkAndArchiveExpiredPackages` and creates a `package_expired` toast per newly archived client plus a `plan_overdue` toast per **active** assigned plan (`isActive: true`, `clientId !== null`) past its `checkpointDate`. A replaced/inactive plan never raises a toast, so the coach can always clear the issue by acting on the plan itself (owner decision, 2026-12-14). **Overdue-plan toasts still fire for archived clients** (earlier decision, confirmed 2026-12-19); revisit together with the Client renewal flow (§3.12b).
  - **Duplicate rule:** a toast is created only when no existing toast matches on **type + client + plan type + trigger date**. There is **no schema change**. The match key lives in one pure helper, `toastIssueKey`, so v2 can map the same tuple to a database unique constraint.
- **Popup preference (Milestone 8):** the coach-wide `Coach.toastPopupsEnabled` switch hides the bell, panel and live region only (`ToastHost` returns `null`). Toasts are still generated and the Notifications page is unaffected.
- **Toast panel with a bell icon (9.2, built 2026-12-20):** the always-visible bottom-right stack is replaced by a **bell button** in the top bar, owned by `ToastHost` (mounted in `TopBar`, no longer in `__root.tsx`) together with the panel, state, Escape and focus handling.
  - **Bell:** lucide `Bell` icon and a count badge of **active** (undismissed) toasts — the same count as the sidebar badge. Accessible name is `Notifications, N active` when N > 0 and `Notifications` at 0 (the badge is `aria-hidden`). It has `aria-expanded`, `aria-controls="toast-panel"` and a visible focus ring. When `Coach.toastPopupsEnabled === false` the bell, panel and live region render nothing.
  - **Panel:** a `section#toast-panel` rendered through a `document.body` portal so header blur or transforms cannot break its fixed position. It is labeled `Toast notifications`, uses the `.toast-panel` glass class (fixed below the header), and slides off-screen and back (`translate-x-full` ↔ `translate-x-0`). When closed it is `inert` and `invisible`, so it cannot take focus, intercept clicks or show a horizontal scrollbar. The active list is `<ul aria-label="Active notifications">` of `<li>` `ToastCard` rows showing the message, computed elapsed time, **X** (hides the popup for the session via local `hiddenIds` only — never changes `dismissed`), and **Don't show again** (persists `dismissed` through `useDismissToast`). At most **5** cards are visible; the remainder shows `+N more notification(s) queued`. An empty open panel shows `No active notifications.`.
  - **Default state:** local `ToastHost` state (not `useUiStore`). Computed once when toast data first arrives through `shouldOpenToastPanel(activeCount, isDesktop)` in `src/features/notifications/toastPanel.ts` (`AUTO_OPEN_TOAST_LIMIT = 3`): open only on desktop (`min-width: 1024px`, matching `lg`) with up to 3 active toasts; 4 or more starts collapsed. Mobile always starts collapsed. Later count changes or the coach's toggle are respected (no auto-collapse).
  - **Keyboard:** Escape closes an open panel and returns focus to the bell.
  - **Live region:** an always-mounted `sr-only` `role="status"` `aria-live="polite"` element lists the active toast messages keyed by id, so new toasts still announce while the panel is collapsed. Cards are plain `<li>` rows with no nested `role="status"`.
  - The panel collapsed by default with 5 seeded active toasts fixes the 1280×720 overlap; the two previously failing E2E specs (`planBuilder.spec.ts` and the activity-log test in `clientsPage.spec.ts`) now pass without dismissing toasts in those tests.

### 3.12 Home / Dashboard

- **Description:** Sidebar-accessible overview page: mocked revenue, active client count, and pending check-ins. The sidebar is **Home, Clients, Plan Builder, Check-ins, Notifications, Subscriptions, Settings**.
- **Acceptance Criteria:**
  - Shows **Active clients** (count, link to Clients), **Monthly revenue** (estimated `$149 × active clients` + coach tier badge), and **Check-ins to review** (count of all unreviewed check-ins across every client, with helper text and a link to the Check-ins inbox).
  - Home does **not** show active-toasts card or Recent alerts — those are exclusive to the Notifications page to avoid duplication.
  - Home hosts the **global search box** (scheduled for **Milestone 10**; not built yet): in-memory match over the entities and fields listed in §3.9, grouped results, each navigating to its screen. The Clients-list search is separate; narrowing it to name, phone and email only is also in Milestone 10 (today it also matches `intakeNotes`).
- Layout/IA beyond this rough shape to be finalized during implementation.

### 3.12b Subscriptions Page (Coach Offers)

- **Description:** Dedicated route for coach-owned subscription offers — reusable packages the coach creates (title, duration in days, price, optional description) and assigns to clients to renew their `ClientPackage`.
- **User Flow:** Coach opens Subscriptions → creates an offer (e.g. "3-Month Gold — 90 days — $399") → clicks Assign → picks an active client → client's package expiry is set to `now + durationDays` and `client.isActive` is restored.
- **Acceptance Criteria:**
  - Offers are **coach-scoped** (`coachId`) and listed newest-first in a card grid; each card shows title, price, duration, and an Edit + Assign + Delete action.
  - **Delete** is permanent and does not affect already-assigned client packages (copy/apply semantics, not a live link).
  - **Assign** renews the target `ClientPackage` (`expiryDate = now + durationDays`, `isActive: true`, `startDate = now`) and reactivates an archived client; the mutation invalidates `subscriptionKeys.offers`, `subscriptionKeys.package(clientId)`, `clientKeys`, and `toastKeys`.
  - No real payment processing.
- **Reactivation edge case (verified 2026-12-19):** manual **Reactivate** only restores `Client.isActive = true`; a package expired by the sweep stays inactive and expired, so the client card is Active while the package card still shows **Expired / Renew package**.
- **Proposed future task — "Client renewal flow" (not built; moved to Milestone 10 on 2026-12-20; owner approval needed):**
  1. On the Client Page, **Reactivate** for a client with an **expired** package opens a confirmation modal showing the client, the last offer (title, price, duration) and the new expiry date. Confirming renews with the last offer (the same effect as assigning that offer) and reactivates the client. If the client has no previous offer, open the offer-list modal instead.
  2. If the client was archived by hand and the package is still valid, Reactivate just reactivates the client with no renewal.
  3. The **Renew package** button opens a modal listing the coach's subscription offers, so the coach can renew in one click, plus a **Renew manually** button for a custom expiry date.
  4. **Reuse check (2026-12-19): no new data-access function is needed.** Offer-based renewal (the expired-package Reactivate confirmation and the Renew package offer list) reuses `assignSubscriptionOfferToClient(offerId, clientId)`, which already sets the expiry to now + duration, marks the package and client active, resets `startDate` and copies the offer id/title. Manual expiry reuses `renewClientPackage(clientId, newExpiryDate)`, which sets the expiry and marks the package and client active; it leaves `startDate` and the copied offer link unchanged. The "last offer" is found through `ClientPackage.subscriptionOfferId` in `getSubscriptionOffers(coachId)`; if that offer was deleted (the package keeps only the title, not price or duration), treat it as no previous offer and open the offer list. A new function would only be needed if the last offer's price and duration had to survive offer deletion (schema change), which is not part of this proposal.
  - The Clients-page Archive/Reactivate button behaviour is **verified** (see §3.2): the buttons work, and the 9.2 header bell and collapsible toast panel no longer overlap them at 1280×720.

### 3.13 Coach Profile & Settings

- **Description:** Coach profile (photo, bio/experience) — in scope for v1. Settings page: profile editing, toast preferences, mocked subscription tier display.
- **Acceptance Criteria:**
  - The profile form edits **name, email and bio** (bio capped at 500 characters, with a live counter) and the **profile photo** with **Add photo** (when empty) or **Change photo** (when a photo exists) plus **Delete photo** controls. The native file input stays hidden; the button opens the file picker. Clicking an existing photo opens a modal viewer, like progress photos. In v1 the photo is stored as a data URL, like progress photos; v2 replaces it with a Supabase Storage URL.
  - Saving validates at the boundary with Zod and shows an action toast; a cleared bio or photo removes the field.
  - **Toast preferences** are one coach-wide **"Show toast popups"** switch (`Coach.toastPopupsEnabled`). Turning it off hides the popups only — `syncCoachNotifications` still creates them and the Notifications page still lists every notification. Per-toast "Don't show again" is unchanged. **Audio cues are deferred** (see `PROJECT_CONTEXT.md` §3.12).
  - The **subscription tier is displayed as a badge only**. Changing the coach's own tier is **deferred** until the business model is final, so no tier control is built in v1.
  - The page has `h1` → `h2` section headings, a loading skeleton and a query error state with a retry action.

### 3.14 Activity Log

- **Description:** Per-client audit trail — what changed and when. Built in **9.1 (2026-12-19)**.
- **Location:** shown on the **Client Page**, at the bottom of the **Overview tab** (below Weight change and Assigned plans), newest first. The section shows the latest **5** entries; when there are more, a **Show all (n)** button reveals all entries and **Show latest 5** collapses the list again. Empty renders `No activity yet.`; loading shows skeletons. A **scroll box with infinite loading** for this list is deferred.
- **Written where:** inside the `data/*.ts` mutation functions through the internal `recordActivity(clientId, description)` helper in `src/data/activityLog.ts`, never in hooks or components. Each entry gets a UUID (`createId()`), an ISO timestamp and a readable sentence. Mutations that fail or make no change (for example an unchanged tag or note save, or a missing entry) write nothing. **Template** plan create/edit/delete in Plan Builder are **not logged** (no client).
- **Logged events and wording (9.1):**
  - **Clients:** `Client created`; `Client archived` (`archiveClient` and the expiry sweep `checkAndArchiveExpiredPackages`); `Client reactivated`; `Client tags updated: <tags>` or `Client tags cleared`; `Coach notes updated` or `Coach notes cleared`.
  - **Assigned plans:** `<Workout|Nutrition|Cardio> plan "<title>" assigned`; `<Type> plan "<title>" updated` (the updated title); `<Type> plan "<title>" deleted`.
  - **Check-ins:** `Check-in reviewed`; `1 check-in reviewed` or `<n> check-ins reviewed`; per-item note `Coach note added|updated|cleared for "<item>" in <Type> plan "<title>"`. If the plan was deleted the context becomes `on a check-in`; if the item name is missing the subject becomes `a check-in item`.
  - **Progress:** `Progress photo added|updated|deleted`; `Body measurement added|updated|deleted`.
  - **Subscriptions:** `Package renewed until <date>` (formatted with `formatDate`); `Offer "<title>" assigned`.
- **Not logged:** toast dismissals, filters, searches, reads, template plan operations, and failed/no-change mutations.
- **Fixture wording follow-up (owner decision 2026-12-19):** seeded fixture activity text stays unchanged in v1 (for example `Full Body Foundation assigned`, `Workout plan updated`). A later docs/cleanup task normalises the fixture wording to the runtime `Plan type "Title" action` style; recorded in `PROJECT_CONTEXT.md` §3.12.
- `getActivityLog(clientId)` returns that client's entries newest first; same-timestamp entries keep later-inserted entries first (the filtered list is reversed before a stable timestamp sort).

### 3.15 Empty, Loading & Error States

- **Empty:** simple text only (e.g., "You have no clients yet") — no illustrations.
- **Loading:** skeleton loaders for content (the card-grid routes and the check-in inbox keep their skeleton markup inline); spinner + auto-disable for in-flight button actions (`FormSubmitButton` replaces `PlanContentSubmit` and is shared by `NewClientForm` and the three plan content forms).
- **Query error states (9.5, 2026-12-26):** shared `QueryErrorState` (`src/components/shared/QueryErrorState.tsx`) renders a `role="alert"` message and a `Try again` button; callers pass `retryFailedQueries(...queries)` from `src/lib/queryRetry.ts`, which calls `refetch()` only for queries with `isError`. It is rendered at 21 sites across 21 files (14 feature components and 7 route files: Home, Clients via `ClientTable`, Client Page, Plan Builder, Check-ins, Notifications, Subscriptions, Settings). The global Query/Mutation error toast stays as the safety net; a few secondary lookups (for example tag options) still rely on that toast only. **Keep rule (owner discussion 2026-12-26):** TanStack Query's `refetch()` always runs `queryFn`, so the guard inside `retryFailedQueries` is kept to avoid refetching healthy queries (which would fire redundant requests against the v2 backend).

### Motion & UX checklist (9.5, 2026-12-26)

A written record of the styling, animation and accessibility practices applied in 9.5, measured where a number exists (details in `ENGINEERING_NOTES.md` §12):

- **Motion runtime:** `LazyMotion` + `domAnimation` only (`strict`), wrapped in `MotionConfig reducedMotion="user"` in `src/routes/__root.tsx`; no Lottie, no audio cues, no React Bits component added.
- **Route entrance:** the root outlet keyed by pathname fades and slides 6 px (`opacity 0→1`, `y 6→0`, 180 ms ease-out).
- **Card-list entrances:** shared `MotionGrid` / `MotionGridItem` stagger card grids (Plan Builder, assigned plans, Check-ins inbox, Subscriptions) at 35 ms per item, 180 ms per card, 8 px rise.
- **CSS polish:** reduced-motion media query collapses animation/transition durations to 0.01 ms and disables smooth scrolling; press feedback scales `interactive-base` buttons/controls to `var(--scale-press)` (0.98) on active; hover/press/focus states follow §6; all new code uses logical Tailwind utilities (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `text-end`) and no arbitrary values.
- **Reduced motion:** honoured in two layers — Framer's `MotionConfig reducedMotion="user"` and the global CSS media query; Vitest sets `MotionGlobalConfig.skipAnimations = true`.
- **Glassmorphism:** still limited to modals, the toast panel and the mobile sidebar drawer.
- **Shared UI extracted (DRY):** `CardActions`, `FormSubmitButton`, `QueryErrorState`, `MotionGrid`, `DeletePlanDialog`; validation helpers in `src/lib/validation/plan.ts` and `progress.ts`; `formatCountDelta` in `checkInDiff/formatting.ts`; `buildClientSummaries` in `features/check-ins/checkInSummaries.ts`. Long components were split into subcomponents/subcomponent files (`AssignPlanForm.tsx`, `MeasurementsContent.tsx`, `ProgressPhotosContent.tsx`, and same-file subcomponents in client-page, progress and subscription dialogs) rather than render helpers; the previously extracted invalidation/offer helpers and shared skeleton components were reverted (2026-12-26).
- **Toast panel focus/announcement:** the collapsed panel is `inert` (out of the tab order), and the always-mounted live region still announces active toasts; covered by unit tests added in 9.2 and 9.5.
- **Other rules:** `App` uses a named export; component return types are inferred (the 9.5 `ReactElement` annotations were removed 2026-12-27); 16 unnecessary `.gitkeep` files were deleted; nested ternaries were reduced (22→19 directly nested; same-tool AST scan before → after recorded in `ENGINEERING_NOTES.md` §15); `globals.css` (288 lines) exceeds 200 lines by explicit owner exception.

### Deferred, not cancelled

- **Supabase Auth, login/signup, protected routes** — Release 2, with the Supabase backend.
- **Per-type template-count cap in the Plan Builder** (tier gating) — after v1, with real tiers.
- **Manual drag-and-drop client ordering** (`sortOrder`, `reorderClients`) — after v1.
- **`noteVisibleToClient` in use** (client-visible notes) — Release 2.
- **CI pipeline** (lint, types, unit, E2E on every push) — Milestone 9.8.
- **Automated accessibility tests** — Milestone 9.6.
- **Global search on Home** (and narrowing the Clients-list search to name, phone, email only) — Milestone 10, still a v1 scope item (§3.9).
- **Client renewal flow** (expired-package Reactivate confirmation, offer-list Renew package modal plus manual date, one shared Reactivate/Archive modal) — Milestone 10 (§3.12b).
- **Client status badge on the Client Page** — Milestone 10 (§3.3; proposal pending owner approval: pull a text badge into 9.6, keeping the shared Reactivate/Archive modal in Milestone 10).
- **Positive changes counted as adherence** — after v1; a changed check-in item counts as adherent only when the change is an improvement for its plan type/goal (see §3.8).
- **Rest/free days excluded from cadence** — after v1; workout rest days and optional cardio/nutrition free days are not missed check-in periods (see §3.8).
- **Manual coach check-in entry (`logCheckIn` UI)** — deferred 2026-12-15: it only helps a client who refuses the client app, which is a Release 2 concern. The Option A design and the three validation rules stay in §3.6 as the reference for the future task.
- **Home page widgets** (a "needs attention" list, check-ins per week chart, client growth chart, compliance per plan type, activity feed) — Milestone 10, after Milestone 9 and the merge to `main`.
- **Error monitoring (Sentry)** — Release 2.
- **Docker** — not needed in v1; revisit when Supabase local development needs it.
- **Modern Web Guidance** — tried in 9.5 and 9.6 as advisory only; `AGENTS.md` wins when they disagree.
- **Scrollable activity panel with infinite loading** — deferred after 9.1; the Overview Activity list shows the latest 5 with a Show all / Show latest 5 toggle until then (see §3.14).
- **URL-based list state** (Clients filters, page and sort in the URL) — Milestone 10 (owner decision 2026-12-22).
- **Feature-sliced structure evaluation** — future task after Milestone 10; it requires reviewing the no-barrel rule first because a feature-sliced public `index.ts` conflicts with it (owner decision 2026-12-22).
- **Fixture activity wording normalisation** — seeded fixture descriptions keep their current wording in v1; a later docs/cleanup task normalises them to the runtime `Plan type "Title" action` style.
- **Scheduled server-side expiry and toasts (v2)** — expiry archiving and toast creation move to a scheduled server job, and "expired" is derived from the date when the UI reads.

**Known issues (2026-12-20, recorded from the owner's read-only questions):**

- The Client Page has no client status badge, so an archived client looks fully active on their own page (Milestone 10).
- Reactivating a client with an expired package leaves the package expired; the package card still says "Expired / Renew package" (Client renewal flow, Milestone 10).
- "Renew package" only shows one date picker. It does not use subscription offers and does not change the start date or the copied offer title (Client renewal flow, Milestone 10).
- The Clients-page Archive and Reactivate mutations refresh only the client lists, client details and the activity log — not the package or toast data. Harmless today; the renewal flow would need the package key.

**Not in v1, undecided for later:** plan version history, the 3-version cap, `PlanVersion`, and the `version_cap_reached` toast (see §3.5).

### Explicitly Out of Scope for Release 1

- Client login / Client App (Release 2)
- External notifications — push, WhatsApp, email (Release 2)
- Real payments/billing
- Languages other than English and Arabic (Arabic and RTL support is Milestone 9.9; other languages wait for v2/v3)
- Team/agency multi-user roles
- Data export (CSV/PDF) — possible v3 idea instead: auto-import spreadsheets on new coach signup
- Calendar/Zoom/Google Calendar integrations

---

## 4. Data Architecture & API Interfaces

> Per the confirmed decision in §1, there is **no simulated REST/HTTP layer**. The "API" here means the **data-access function contract** — plain typed functions that v2 will re-implement against real Supabase calls, same names and shapes.

### 4.1 Core Type Definitions

> **Id format:** every entity `id` (and every foreign key such as `clientId`/`planId`/`coachId`) is a **UUID**. Runtime-created rows use `crypto.randomUUID()`; fixture seed rows use deterministic UUIDs (see `src/data/fixtures/ids.ts`). Readable/prefixed ids (`client-1`) are never used. Client `id`s are additionally validated as UUIDs at the `/clients/$clientId` route boundary (§3.3).

```typescript
interface Coach {
  id: string
  name: string
  email: string
  photoUrl?: string
  bio?: string
  subscriptionTier: 'starter' | 'pro' | 'elite' // mocked
  toastPopupsEnabled: boolean // coach-wide "Show toast popups" preference — hides popups only, never the Notifications page
  createdAt: string
}

interface Client {
  id: string
  coachId: string
  name: string
  phone: string
  email: string
  intakeNotes?: string
  coachNotes?: string // coach's free-form private note about the client — never client-facing
  isActive: boolean // false = archived (manual OR expiry-triggered — same state, no distinction)
  tags: string[] // preset + custom
  createdAt: string
}

interface Plan {
  id: string
  coachId: string
  clientId: string | null // null = unassigned plan (Plan Builder template)
  type: 'workout' | 'nutrition' | 'cardio'
  title: string
  subType: string | null // single pick from per-type presets (workout split, cardio type, or nutrition goal) — labeled "Plan type" for workout/cardio, "Goal" for nutrition
  subSubType: string | null // workout-only: second-level pick within subType (e.g. ppl -> push/pull/legs); nullable; supports a free-text 'other'
  tags: string[] // multi pick from per-type presets (e.g. nutrition style='Vegan')
  checkpointDate: string | null // set only once assigned
  checkInFrequency: 'daily' | 'weekly' | 'monthly' | null // set once assigned
  isActive: boolean // true = current default/live plan for this client+type
  content: PlanContent // plan content lives ON the Plan — no separate versions. Edits overwrite this in place.
  createdAt: string
}

// PlanVersion (the version-history entity) is not in v1 — plans edit in place.
// Plan versioning is deferred, not cancelled: version history is a planned future
// feature, the version cap is deferred, and nothing is built in v1.
// See §3.5 "Plan versioning — deferred, not cancelled".

type PlanType = 'workout' | 'nutrition' | 'cardio'

type CheckInFrequency = 'daily' | 'weekly' | 'monthly'

type PlanContent = WorkoutPlanContent | NutritionPlanContent | CardioPlanContent

interface WorkoutExercise {
  id: string
  name: string
  targetSets: number
  targetReps: number
  restSeconds?: number // rest interval between sets
  intensity?: {
    rpe?: number // RPE scale
    rir?: number // RIR scale
    percentage1rm?: number // % of 1RM
  } // all three may be present simultaneously; the whole object is optional
  tempo?: string // rep tempo, e.g. '3-1-1' or '20X0'
  notes?: string
}

interface WorkoutPlanContent {
  exercises: WorkoutExercise[]
}

interface NutritionMeal {
  id: string
  name: string
  items: string[] // e.g. '2 eggs', '200g chicken'
  targetCalories: number
  targetMacros: { protein: number; carbs: number; fat: number }
  time?: string // optional meal time label
}

interface NutritionPlanContent {
  targetCalories: number
  targetMacros: { protein: number; carbs: number; fat: number }
  targetWater: number
  meals: NutritionMeal[] // sum of all meals must equal targetCalories + targetMacros (validated, blocks save on mismatch)
  notes?: string
}

interface CardioExercise {
  id: string
  name: string
  reps?: number // rep-based cardio
  durationSeconds?: number // time-based cardio (use one or the other)
  sets: number
  targetCalories?: number
  notes?: string
}

interface CardioPlanContent {
  exercises: CardioExercise[]
}

type CheckInSource = 'client_submitted' | 'coach_manual'

type CheckInItemStatus = 'as_planned' | 'changed'

interface CheckIn {
  id: string
  clientId: string
  planId: string // check-ins are reviewed per plan-type independently
  date: string
  source: CheckInSource
  reviewed: boolean
  reviewedAt?: string
  workoutLog?: WorkoutLogEntry
  nutritionLog?: NutritionLogEntry
  cardioLog?: CardioLogEntry
  coachNotes?: string
}

// Each log entry tracks a single plan item (by its stable planExerciseId /
// planMealId) and reports whether the client did it exactly as assigned
// (as_planned) or deviated (changed, carrying the actual values). Entries not
// tied to a plan item are free-form additions (id unset, name supplied).
// `notes` on any entry is treated as a change for review purposes.
// `coachNote` is the coach's private per-item note written during review —
// in Release 2 these notes are what the client's notification summary excerpts.

interface ExerciseLogEntry {
  planExerciseId?: string
  name?: string // free-form items not tied to a plan exercise
  status: CheckInItemStatus
  actualSets?: number
  actualReps?: number
  actualWeight?: number
  timestamp: string
  notes?: string
  coachNote?: string // coach's private review note on this item
}

interface WorkoutLogEntry {
  exercises: ExerciseLogEntry[]
}

interface CardioExerciseLogEntry {
  planExerciseId?: string
  name?: string // free-form items not tied to a plan exercise
  status: CheckInItemStatus
  actualReps?: number
  actualDurationSeconds?: number
  actualSets?: number
  actualCaloriesBurned?: number
  timestamp: string
  notes?: string
  coachNote?: string // coach's private review note on this item
}

interface CardioLogEntry {
  exercises: CardioExerciseLogEntry[]
}

interface MealLogEntry {
  planMealId?: string
  name?: string // free-form meals not tied to a plan meal
  status: CheckInItemStatus
  actualCalories?: number
  actualMacros?: { protein: number; carbs: number; fat: number }
  timestamp: string
  notes?: string
  coachNote?: string // coach's private review note on this item
}

interface NutritionLogEntry {
  meals: MealLogEntry[]
  water: number
  bodyWeight?: number // present only per client's configured frequency
  notes?: string
}

interface ProgressPhoto {
  id: string
  clientId: string
  imageUrl: string // mocked path in v1, real Supabase Storage URL in v2
  date: string
  notes?: string
  noteVisibleToClient?: boolean // dormant, Release 2 preview — no client-facing UI in v1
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
  noteVisibleToClient?: boolean // dormant, Release 2 preview — no client-facing UI in v1
}

interface ClientPackage {
  // client's mocked paid package to the coach
  id: string
  clientId: string
  startDate: string
  expiryDate: string
  isActive: boolean // mirrors Client.isActive when this drives the archive
  subscriptionOfferId?: string | null // optional link to the offer that created/renewed this package
  subscriptionOfferTitle?: string | null // copied offer title, kept as an audit trail after rename/delete
}

interface SubscriptionOffer {
  id: string
  coachId: string
  title: string
  durationDays: number
  price: number
  description?: string
  createdAt: string
}

interface ActivityLogEntry {
  id: string
  clientId: string
  description: string
  timestamp: string
}

interface Toast {
  id: string
  coachId: string
  type: 'plan_overdue' | 'package_expired' // v1 types only — 'version_cap_reached' is not in v1 (plan versioning cancelled for v1, later undecided)
  clientId: string
  planType?: 'workout' | 'nutrition' | 'cardio' // needed for plan_overdue
  message: string // static text — elapsed time computed at render, not baked in
  triggerDate: string // checkpoint date / expiry date — used to compute elapsed time dynamically
  dismissed: boolean
  createdAt: string
}

// Typed result wrappers — used by data-access functions whose expected failure cases
// are business outcomes, never thrown exceptions (AGENTS.md §7). The result-shape
// discriminates on `success`; on failure `reason` carries the machine-readable cause.
type Result<T, E extends string = string> =
  { success: true; data: T } | { success: false; reason: E }

type ActionResult<E extends string = string> = { success: true } | { success: false; reason: E }
```

### 4.2 Data-Access Function Contract

```typescript
// Auth
getCurrentCoach(): Coach
  // returns a deep copy (structuredClone) of the mocked coach so cached query data never aliases the
  // store. The single-coach lookup lives behind a private requireCurrentCoach() in coach.ts.
updateCoachProfile(coachId: string, profile: Pick<Coach, 'name' | 'email' | 'bio' | 'photoUrl'>):
  Result<Coach, 'coach_not_found'>
  // overwrites the coach's editable profile fields (name, email, bio, photo).
  // An empty bio or an empty photoUrl removes the field. The photo is a data URL
  // chosen via the Add photo / Change photo button in v1; v2 replaces it with a Supabase Storage URL.
setToastPopupsEnabled(coachId: string, enabled: boolean): Result<Coach, 'coach_not_found'>
  // toggles the coach-wide "Show toast popups" preference. When false the toast
  // host renders no popups; toasts are still generated and the Notifications
  // page still lists every one of them.

// Clients
getClients(query?: string, page?: number, pageSize?: number): { clients: Client[]; total: number }
getClientById(id: string): Client | null // scoped to the current coach — returns null for other coaches' clients
// getClients and getClientById use the single mocked coach (`getCurrentCoach().id`); v2 replaces this with Supabase RLS.
// Every read and mutation result in this contract returns a deep copy (`structuredClone` via internal `src/data/clone.ts`).
createClient(data: Omit<Client, 'id' | 'coachId' | 'isActive' | 'createdAt'>): Client
  // also registers any tag in `data.tags` that is not a preset and not already
  // a coach custom tag (see registerCustomTags below)
archiveClient(id: string): void // sets isActive = false
reactivateClient(id: string): void // sets isActive = true (manual)
updateClientTags(clientId: string, tags: string[]): Result<Client, 'client_not_found'>
  // stores the tag list on the client and registers any unknown tag as a coach
  // custom tag, so a save needs one mutation and one invalidation
updateClientNotes(clientId: string, notes: string): Result<Client, 'client_not_found'>
  // sets (or clears, on an empty string) the coach's private note about the client
  // (`Client.coachNotes`) — never client-facing in v1
getPresetTags(): string[]
getCustomTags(coachId: string): string[] // coach-level custom tags, registration order
getAllTags(coachId: string): string[]
  // merge order: presets (fixed order), then custom tags (registration order),
  // then tags in use by the coach's clients that are not already listed.
  // Case-insensitive dedupe; the first spelling encountered wins.
// registerCustomTags(coachId: string, tags: string[]): string[] — internal to
// src/data/clients.ts, not exported. Trims each tag, drops empty/whitespace-only
// tags, and skips (case-insensitively) presets and existing custom tags.
// Returns the tags it actually registered. Coach custom tags live in the fixture
// database (reset on reload in v1; Supabase in v2) and are read through
// `clientKeys.tags(coachId)` — no separate query key.

// Plan Builder (templates)
getPlanTemplates(coachId: string): Plan[]
createPlanTemplate(coachId: string, type: Plan['type'], title: string, subType: Plan['subType'], subSubType: Plan['subSubType'], tags: Plan['tags'], content: PlanContent): Plan
updatePlan(planId: string, title: string, subType: Plan['subType'], subSubType: Plan['subSubType'], tags: Plan['tags'], content: PlanContent):
  Result<Plan, 'plan_not_found'>
  // Overwrites the plan's meta (title/subType/subSubType/tags) and content in place.
  // Never changes isActive: only assignPlanToClient makes a plan live, and templates stay inactive.
  // Works for both unassigned templates and assigned plans — there are no versions.
assignPlanToClient(planId: string, clientId: string, checkpointDate: string, checkInFrequency: Plan['checkInFrequency']):
  Result<Plan, 'template_not_found'>
  // Creates a NEW Plan (clientId set), copying the template's content, subType, subSubType, and tags.
  // Original template is untouched; future template edits do not affect assigned clients.
  // Presets (workout splits, nutrition goals/styles, cardio types) are STATIC CONFIG in
  // `src/lib/planPresets.ts` — components may import it directly (PlanMetaFields.tsx does).
  // They are not data-access functions and do not go through TanStack Query.

// Plans (assigned/live)
getPlansForClient(clientId: string): Plan[]
getPlansForCoach(coachId: string): Plan[] // every plan (templates + assigned) owned by the coach
deletePlan(planId: string): ActionResult<'plan_not_found'>
  // Deletes a plan. For a template (clientId null) this deletes only the template —
  // assigned plans are copies and are unaffected. For an assigned plan, its check-ins are kept
  // and stay visible, marked (deleted) and without deltas (§3.6).
  // Plan content lives in place on the Plan — no versions to delete.

// Check-ins
getCheckIns(clientId: string, planId?: string): CheckIn[]
getAllCheckIns(coachId: string): CheckIn[] // coach's whole review inbox, newest first
  // Scoped by the coach's clients, not by plan ids, so a deleted plan never hides a check-in.
markCheckInReviewed(checkInId: string): Result<CheckIn, 'checkin_not_found'>
markClientCheckInsReviewed(clientId: string): number
  // marks ALL of the client's unreviewed check-ins reviewed at once; returns how many were marked.
  // Feeds the Check-in page's single "Mark as reviewed" action.
updateCheckInItemCoachNote(checkInId: string, logType: 'workout' | 'nutrition' | 'cardio', entryIndex: number, coachNote: string):
  Result<CheckIn, 'checkin_not_found'>
  // stores the coach's private per-change note (coachNote) on the log entry at
  // entryIndex within that check-in's workout/nutrition/cardio log; an empty
  // string clears it. In v2 these notes are excerpted into the client's
  // notification summary.
logCheckIn(clientId: string, planId: string, data: Omit<CheckIn, 'id' | 'clientId' | 'planId'>): CheckIn
  // Manual coach entry is deferred (owner decision 2026-12-15) and has no UI in v1.
  // When it is built, a `coach_manual` check-in is created reviewed with reviewedAt set.

// Progress
getProgressPhotos(clientId: string): ProgressPhoto[]
addProgressPhoto(clientId: string, imageUrl: string, date: string, notes?: string, noteVisibleToClient?: boolean): ProgressPhoto
updateProgressPhoto(id: string, data: Pick<ProgressPhoto, 'imageUrl' | 'date'> & { notes?: string; noteVisibleToClient?: boolean }):
  Result<ProgressPhoto, 'photo_not_found'>
deleteProgressPhoto(id: string): ActionResult<'photo_not_found'>
getBodyMeasurements(clientId: string): BodyMeasurement[]
addBodyMeasurement(clientId: string, data: Omit<BodyMeasurement, 'id' | 'clientId'>): BodyMeasurement
updateBodyMeasurement(id: string, data: Omit<BodyMeasurement, 'id' | 'clientId'>):
  Result<BodyMeasurement, 'measurement_not_found'>
deleteBodyMeasurement(id: string): ActionResult<'measurement_not_found'>
getComplianceRate(clientId: string, planType: 'workout' | 'nutrition' | 'cardio', period: 'week' | 'month' | '90day'):
  {
    adherence: { completed: number; expected: number; rate: number }
    cadence: { completed: number; expected: number; rate: number }
  }
  // adherence: as_planned logged items / all logged items in the local calendar-day window.
  // cadence: distinct due periods with at least one check-in / due periods, using the plan's
  // checkInFrequency and createdAt (Plan.createdAt is the assignment/start date).
  // rate is 0 when expected is 0; the UI renders "—" whenever expected is 0.

// Subscriptions (mocked)
getCoachSubscription(coachId: string): Result<Coach['subscriptionTier'], 'coach_not_found'>
getClientPackage(clientId: string): ClientPackage | null
renewClientPackage(clientId: string, newExpiryDate: string):
  Result<{ client: Client; package: ClientPackage }, 'client_not_found' | 'package_not_found'>
  // sets package.isActive = true AND client.isActive = true
checkAndArchiveExpiredPackages(coachId: string): Client[]
  // finds expired packages -> sets package.isActive = false AND client.isActive = false
  // returns newly-archived clients (feeds the package_expired toast)
getSubscriptionOffers(coachId: string): SubscriptionOffer[]
createSubscriptionOffer(coachId: string, data: Omit<SubscriptionOffer, 'id' | 'coachId' | 'createdAt'>): SubscriptionOffer
updateSubscriptionOffer(offerId: string, data: Partial<Omit<SubscriptionOffer, 'id' | 'coachId' | 'createdAt'>>): Result<SubscriptionOffer, 'offer_not_found'>
deleteSubscriptionOffer(offerId: string): ActionResult<'offer_not_found'>
assignSubscriptionOfferToClient(offerId: string, clientId: string):
  Result<{ client: Client; package: ClientPackage }, 'offer_not_found' | 'client_not_found' | 'package_not_found'>
  // sets expiryDate = now + offer.durationDays, isActive true, startDate now, reactivates client

// Toasts / Notifications
getActiveToasts(coachId: string): Toast[] // dismissed: false — shown as popups
dismissToast(toastId: string): void // sets dismissed = true (does NOT remove from Notifications page)
getNotifications(coachId: string): Toast[] // ALL toasts, always, regardless of dismissed state
syncCoachNotifications(coachId: string): void
  // T1b: calls checkAndArchiveExpiredPackages, then creates one package_expired toast
  // per newly archived client and one plan_overdue toast per active assigned plan
  // (isActive: true) past its checkpointDate. Runs once per app open in the shell.
  // Skips any toast whose toastIssueKey (type + clientId + planType + triggerDate)
  // already exists — no schema change; v2 maps the same tuple to a unique constraint.
toastIssueKey(issue: { type: Toast['type']; clientId: string; planType?: PlanType; triggerDate: string }): string
  // The one pure duplicate-detection helper: joins the four issue parts, with an
  // empty planType for package_expired, so the tuple can become a UNIQUE constraint in v2.

// Activity Log
getActivityLog(clientId: string): ActivityLogEntry[]
  // newest first; same-timestamp entries keep later-inserted entries first.
  // Written internally by data mutations through recordActivity (§3.14).

// Global Search
interface SearchPageResult {
  label: string // fixed screen name, e.g. 'Plan Builder'
  to: string // route path, e.g. '/plan-builder'
}
interface SearchResults {
  clients: Client[] // name, phone, email, tags, intakeNotes, coachNotes
  plans: Plan[] // title, subType, tags; clientId null = template
  offers: SubscriptionOffer[] // title, description
  notifications: Toast[] // message
  checkIns: CheckIn[] // coachNotes and per-item coachNote
  activity: ActivityLogEntry[] // description
  pages: SearchPageResult[] // static list from src/lib/searchPages.ts
}
searchAll(coachId: string, query: string): SearchResults
  // case-insensitive substring match; empty/whitespace query returns empty groups;
  // every mutation that touches a searched field invalidates searchKeys.all
```

**Request cancellation — v2 contract rule (owner decision 2026-12-20).** TanStack Query passes an `AbortSignal` to each query function. In v2, read functions accept an optional `{ signal }` second argument and hooks forward it (with Supabase: `.abortSignal(signal)`). Debounced search keeps the previous data while the user is typing. Mutations are never cancelled. In v1 the data functions are synchronous, so there is nothing to cancel. **9.3 decision (2026-12-21):** no shared `Promise.resolve(...)`/`AbortSignal` helper is added in v1; one small helper that all hooks use stays a v2 candidate alongside signal forwarding.

**Optimistic updates — v2 note (owner decision 2026-12-22).** When the backend lands, optimistic updates use TanStack Query's `onMutate` rollback pattern plus React 19 `useOptimistic` for local transitions. In v1 every data function is synchronous, so no mutation can be faster than it already is and no optimistic layer is added (same reasoning as cancellation above).

---

## 5. Project Structure

> **Real structure.** This is the tree in the repo on 2026-12-26. It replaces the earlier "intended structure" list.

```
F:\coding\Ares\
├── .opencode/
│   └── skill/                       # singular; six skills: accessibility-security-review, component-generator, data-access-function, gitflow-release, tailwind-design-system, test-writer
├── scripts/
│   └── check-feature-cycles.mjs     # zero-dependency Tarjan SCC cycle check over src/features/* (`pnpm cycles`)
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── routeTree.gen.ts             # generated
│   ├── components/
│   │   ├── layout/                  # PageContainer, Sidebar, SidebarDrawer, TopBar
│   │   ├── shared/                  # CardActions, DialogFormActions, ErrorBoundary, FilterChipGroup, FormField, FormSubmitButton, IntentLink, MotionGrid, NotFound, QueryErrorState, RouteError, RoutePending, SortableItem, TimeUnitInput
│   │   └── ui/                      # shadcn/ui primitives plus ActionToastHost, carousel, date-picker, pagination, segmented, tabs
│   ├── data/
│   │   ├── activityLog.ts, checkIns.ts, clients.ts, clone.ts, coach.ts, compliancePeriods.ts, plans.ts,
│   │   │   progress.ts, search.ts, subscriptions.ts, toasts.ts, types.ts
│   │   └── fixtures/                # ids.ts, dates.ts, coach.ts, clients.ts, plans.ts, checkIns.ts, progress.ts, packages.ts, activityLogs.ts, offers.ts, toasts.ts, index.ts, seed.ts
│   ├── features/
│   │   ├── check-ins/
│   │   │   ├── checkInStats.ts, checkInGroups.ts, checkInSummaries.ts
│   │   │   ├── checkInDiff/         # diff engine: builders, cardio, formatting, lastSession, nutrition, types, utils, workout
│   │   │   ├── components/          # CheckInCard, CheckInChangesList, CheckInInbox, CheckInTypeGroupSection, ClientCheckInModal
│   │   │   └── hooks/
│   │   ├── client-page/             # Client Page composition (extracted in 9.3)
│   │   │   └── components/          # CheckInsSection, ClientActivitySection, ClientInfoCard, ClientNotesSection, ClientOverviewSection, ClientPlansSection, ClientProgressSection
│   │   ├── clients/
│   │   │   ├── clientFilters.ts, clientSort.ts
│   │   │   ├── components/          # table, row, header, dialogs, forms, TagPicker
│   │   │   └── hooks/
│   │   ├── notifications/           # ToastHost, NotificationItem; active-toast and notification hooks
│   │   ├── plan-builder/            # template dialogs (AssignPlanForm), type picker; hooks
│   │   ├── plan-editing/            # shared plan editing UI (extracted in 9.3)
│   │   │   └── components/          # PlanMetaFields, content forms, form models, summary, SortableListEditor
│   │   ├── plans/                   # plan cards, edit dialog, DeletePlanDialog; hooks
│   │   ├── progress/                # photos (ProgressPhotosContent), measurements (MeasurementsContent), body weight, compliance; hooks
│   │   ├── settings/                # components (profile, tier badge, toast preferences); hooks (coach profile/preferences)
│   │   └── subscriptions/           # offer dialogs and cards, client picker, package card; hooks
│   ├── hooks/useCoach.ts            # shared current-coach query hook
│   ├── lib/
│   │   ├── checkInCadence.ts, pages.ts, planPresets.ts, queryClient.ts, queryKeys.ts, queryRetry.ts, utils.ts
│   │   └── validation/              # client.ts, plan.ts, progress.ts
│   ├── routes/                      # __root.tsx, index.tsx, check-ins/, clients/, notifications/, plan-builder/, settings/, subscriptions/
│   ├── stores/                      # uiStore, actionToastStore
│   └── styles/globals.css           # design tokens as CSS root variables
└── tests/
    ├── e2e/                         # appShell.spec.ts, clientsPage.spec.ts, planBuilder.spec.ts, subscriptions.spec.ts, notifications.spec.ts, settings.spec.ts, toastPanel.spec.ts
    ├── helpers/                     # checkpointDates.ts, collections.ts
    ├── integration/                 # app, checkIns, clientPage, clientPlans, clientsList, planBuilder, queryErrorStates, settingsPage
    ├── perf/                        # measure-cdp.mjs, measure-lighthouse.mjs, screenshot.mjs (raw reports under Git-ignored test-results/perf/)
    └── unit/                        # components, data, features, lib, stores
```

**9.5 structure notes (2026-12-26).** `checkInCadence.ts` moved from `features/check-ins/` to `src/lib/` so `plans` can show the cadence meaning without importing another feature (the import graph stays acyclic). `QueryErrorState` + `retryFailedQueries` standardise per-screen query failures; the retry helper is kept because TanStack Query's `refetch()` always runs `queryFn`, so the guard on `isError` avoids refetching healthy queries. `MotionGrid` wraps the four card grids with Framer Motion entrances; `DeletePlanDialog`, `CardActions` and `FormSubmitButton` remove duplicated dialog/card/form markup, and `formatCountDelta` is shared by the workout/cardio diff builders. `buildClientSummaries` lives in `features/check-ins/checkInSummaries.ts` with its own unit test. Long components were split into subcomponents rather than render helpers: extracted `AssignPlanForm.tsx`, `MeasurementsContent.tsx` and `ProgressPhotosContent.tsx`, plus same-file subcomponents in client-page, progress and subscription dialogs. The earlier invalidation/offer helper extraction and shared skeleton components were reverted, so skeletons stay inline in the card-grid routes and the check-in inbox. `src/App.tsx` exports `App` as a named export; component return types are inferred (the 9.5 `PageContainer` and `ErrorBoundary` `ReactElement` annotations were removed 2026-12-27). 16 `.gitkeep` files in non-empty folders were deleted. `src/styles/globals.css` (288 lines) is over 200 lines by explicit owner exception.

**Tailwind config:** Tailwind **v4 CSS-first** approach — no `tailwind.config.ts`. Theme tokens, `@theme` directives, and the `@import "tailwindcss"` entry live in `src/styles/globals.css`, which is also where the CSS root variables (§6) are defined.

**Routing map:**

| Route                | Page                               |
| -------------------- | ---------------------------------- |
| `/`                  | Home                               |
| `/clients`           | Clients list                       |
| `/clients/$clientId` | Client Page                        |
| `/plan-builder`      | Plan Builder                       |
| `/check-ins`         | Check-in quick-access page         |
| `/notifications`     | Notifications (full toast history) |
| /subscriptions       | Subscriptions (coach offers)       |
| `/settings`          | Settings                           |

**Design rule:** `data/` is the single seam between UI and backend. Every feature hook calls `data/*.ts` functions — never fixtures directly — so swapping to real Supabase calls in v2 touches only this folder.

**Data-access access rules (enforced, see AGENTS.md §3):**

- `getDatabase()` is a module-level singleton, seeded once from `seed.ts` at load time, returned by reference (no cloning per call).
- Only functions inside `data/*.ts` may read or write `getDatabase()`'s contents. Nothing outside `data/` may import or call `getDatabase()` or `seedDatabase()`.
- Reads are consumed only via TanStack Query hooks in `features/*/hooks/` — never call a `data/*.ts` function directly from a component.
- Every mutation in `data/*.ts` is wrapped in a `useMutation` hook that invalidates **every** affected query key on success (e.g., `renewClientPackage` invalidates both `Client` and `ClientPackage` keys).
- **Query keys are never ad-hoc inline arrays.** Every `useQuery`/`useMutation` uses the factory in `src/lib/queryKeys.ts` (e.g., `clientKeys.list(filters)`, `planKeys.forClient(clientId)`, `planKeys.templates(coachId)`). `planKeys` keeps separate top-level namespaces — `templates(coachId)` for unassigned Plan Builder templates (`clientId: null`) and `forClient(clientId)` for assigned plans — so a template list is invalidatable independently of any client. A typo in a raw string becomes a type error, not a silent invalidation bug.

---

## 6. Design System (tokens live in `src/styles/globals.css`)

- **Palette:** Minimal black-and-white base (shadcn/Vercel style), defined as **CSS root variables** (`--background`, `--foreground`, `--surface`, `--border`, `--muted`, `--accent`, `--accent-foreground`, `--accent-text`, `--destructive-foreground`, `--destructive-text`) so re-theming later requires editing variable values only, never component code. `--accent-text` and `--destructive-text` are text-only variants for accent and destructive colors that sit on a surface; they are lighter in dark mode, so links and delete actions keep 4.5:1 while the background tokens (`--accent`, `--destructive`) stay unchanged for white-on-color elements. `--destructive-foreground` is white in both themes and is the text color for filled destructive surfaces (badges, filled buttons). Semantic colors (success/warning/destructive) are kept desaturated.
- **Dark mode:** In scope for v1, via a `.dark` class variable override — same variable names, different values. Native popups that cannot be themed (e.g., the OS-drawn date input calendar) are avoided in favor of themed shadcn/Radix components (Select, Popover-based DatePicker); scrollbars are themed via CSS tokens (`scrollbar-color`/`color-scheme`) so modal/select/menu scroll areas are dark-compatible.
- **Typography:** Montserrat (headings/branding), Cabin (body/UI text) — chosen as a tested geometric/humanist pairing. **Self-hosted** via `@fontsource-variable/montserrat` and `@fontsource-variable/cabin` (CSS and font files only, no JS, no external requests, no Google Fonts link). The Latin subset is the only one loaded at runtime; Arabic fonts wait for RTL support (v2/v3). A system sans stack stays as the fallback in `--font-sans` and `--font-heading`. Scale: 12/14/16/20/24/32px. Weights: Regular/Medium/Semibold only.
- **Spacing:** 4px-based scale (4/8/12/16/24/32/48/64), matches Tailwind defaults.
- **Icons:** lucide-react, 1.5px stroke, 20px default.
- **Glassmorphism:** Applied _only_ to modals, ToastHost, and sidebar-over-content — never on standard cards/tables (visual noise + performance cost otherwise).
- **Motion (9.5, 2026-12-26):** Framer Motion enters through `LazyMotion features={domAnimation} strict` and `MotionConfig reducedMotion="user"` in `src/routes/__root.tsx`; route changes fade/slide 6 px over 180 ms and card grids use `MotionGrid` (35 ms stagger, 8 px rise). CSS press feedback uses `--scale-press` (0.98) on `interactive-base`; `prefers-reduced-motion: reduce` collapses durations and disables smooth scrolling. No Lottie, no audio cues, no React Bits component (its `AnimatedList` needs `@hugeicons/react` and `@hugeicons/core-free-icons`; the extra icon dependencies were not justified). Measured animation JS cost is recorded in `ENGINEERING_NOTES.md` §12.
- **Interaction states:**
  - Hover: 8-10% color shift + shadow bump (flat → `shadow-sm`), 150ms.
  - Active/pressed: deeper color shift + `scale(0.98)`, 100ms.
  - Focus (keyboard): 2px visible ring in accent color, 2px offset — mandatory for a11y.
  - Disabled: 40% opacity, `cursor: not-allowed`.
  - Loading (content): skeleton shimmer. Loading (button/action): spinner + auto-disable.
- **Contrast rule:** Every text/background pairing must hit WCAG AA (4.5:1 normal text, 3:1 large text/UI elements) before shipping.

---

## 7. Implementation Roadmap

Gitflow branch per milestone or task: `feature/<slug>`, merged to `develop` on completion. Cleanup and refactor tasks follow the same workflow.

**Current order (2026-12-17):**

1. **T1 — Finish Milestone 7** — **done 2026-12-04.** E2E fixes (toast stack cap, sidebar-scoped locators), compliance invalidation, missing tests.
2. **T2 — Rule-compliance cleanup** — **done 2026-12-05.** Custom-tag migration (`tagStore` → data layer), self-hosted fonts, arbitrary values, file splits, dead files. **Not fully clean** — see T2b.
3. **T1d — T1 leftovers** — dismiss semantics and the unused `useToastStore`; Home skips the sweep invalidation when nothing was archived; component tests for the tag dialog, the progress add dialogs and the plan content forms; E2E moves into the pre-push hook. The `/settings` E2E spec landed with Milestone 8 (2026-12-16).
4. **T2b — Finish the T2 leftovers** — replace the remaining `any` in `CardioContentForm` with `unknown` (like the other two content forms), remove the three Recharts `as` casts in `MeasurementsSection`, move the duplicated `PLAN_TYPE_LABELS` (×3), `formatSigned` (×2) and `startOfToday` (×2) into shared modules, and delete `tests/unit/setup.test.tsx`.
5. **A11y fixes — Measured accessibility failures** — fix the three contrast tokens (light `bg-success/10 text-success` badge at 3.7:1; dark `text-accent` links at 3.31–3.64:1; dark `text-destructive` buttons at 3.72:1), add an `h2` section heading to Plan Builder, Check-ins and Subscriptions so heading order is `h1 → h2 → h3`, and fix the Notifications card `aria-label` so it contains the visible text (WCAG 2.5.3). Run Lighthouse on all 8 routes in light and dark mode **before and after**, and record both numbers in `ENGINEERING_NOTES.md`.
6. **T1c — Technical errors** — **done 2026-12-14.** Top-level Error Boundary (reset when the route changes), 404 page and route `errorComponent`, and a global Query/Mutation `onError` that shows one deduplicated error action toast. Business outcomes stay typed results.
7. **T1b — Runtime toasts** — **done 2026-12-14.** `syncCoachNotifications` runs in the app shell once per app open, creates `package_expired` when the sweep archives a client and `plan_overdue` for an active assigned plan past its checkpoint date, one per issue, duplicates skipped by `toastIssueKey` (§3.11). Home no longer runs the sweep.
8. **T4 — One active plan per client and type** — **done 2026-12-15.** `updatePlan` no longer sets `isActive = true`; editing a plan (template or assigned) never changes `isActive`, only `assignPlanToClient` makes a plan live (deactivating siblings of the same client and type), templates stay inactive, and deleting the active plan leaves no active plan for that type. This also closed the temporary T1b risk of one `plan_overdue` toast per live plan when a replaced plan was edited.
9. **C2 — Compliance, two numbers** — **done 2026-12-15.** `getComplianceRate` returns `{ adherence, cadence }` per plan type (§3.8); local calendar-day windows (7/30/90 days including today), due periods clipped to the plan start (`createdAt`) and the window, cadence rendered on the same compliance card. Strict TDD: tests were written and failed before the implementation. The positive-change adherence rule and rest/free-day cadence rule are deferred and recorded in §3.8 and the Deferred list.
10. **T3 — Manual check-in entry** — **deferred 2026-12-15 (owner).** It only helps a client who refuses the client app, which is a Release 2 concern. The Option A design and validation rules stay in §3.6 as reference.
11. **T5 — Edge cases** — **done 2026-12-15.** (a) The clients list clamps to the last existing page after archiving; (b) the check-in streak counts local calendar days, so a daylight-saving day no longer breaks it (strict TDD: the test failed before the fix); (c) nutrition calories and macros are whole numbers, so the meal-sum check is exact instead of tripping on floating point; (d) deleting a plan no longer hides its check-ins — they stay in the inbox and the Client Page tab, marked `(deleted)`, with the changed count read from the log entries (§3.6). The template-edit notice already existed, so it was not part of T5.
12. **Cleanup commit** — **done 2026-12-16.** `readme-setup.md` deleted; every finding was fixed or carried a roadmap pointer, and the findings checklist lives in `PROJECT_CONTEXT.md` §9. (`REPO_STATE_FOLLOWUP.md` never existed.) By owner decision, the commit went **directly to `develop`** as a one-off exception to the feature-branch rule (AGENTS.md §5) — the owner explicitly requested it.
13. **Milestone 8 — Settings & Coach Profile** — **done 2026-12-16, refined 2026-12-17.** Coach profile editing (name, email, bio up to 500 characters with live counter, photo upload/delete stored as a data URL), the coach-wide **Show toast popups** switch (`ToastHost` hides popups only; Notifications page unaffected), and a display-only subscription tier badge. The refinements hide the native file input behind an **Add photo / Change photo** button and open a modal viewer when the existing photo is clicked; the popup switch now updates immediately because `getCurrentCoach` returns a copy and `useCoach` no longer disables structural sharing. Changing the coach's own tier and audio cues are deferred. **PhotoDropzone assessment:** it remains a `div` with `role="button"`, `tabIndex={0}` and manual Enter/Space handling; it is keyboard-operable but a native `<button>`/`<label>` is preferred, and replacing it is planned for 9.6.
14. **Milestone 9 — split into 9.2–9.10** — **in progress: 9.1 done 2026-12-19; 9.2 done 2026-12-20; 9.3 done 2026-12-21; 9.4 done 2026-12-22; 9.5 done 2026-12-26; 9.5b and 9.5 leftovers pending; 9.6 next.**
    - **9.1 Activity log — done 2026-12-19.** Data mutations write entries (§3.14), `ClientActivitySection` sits at the bottom of the Overview tab (latest 5, Show all / Show latest 5, skeleton and empty state), and all writing hooks invalidate `activityLogKeys`. The two E2E failures caused by the always-visible toast stack were fixed by the 9.2 bell panel.
    - **9.2 Toast panel with a bell icon — done 2026-12-20.** `ToastHost` (mounted in `TopBar`) owns the header bell, the `document.body` portaled slide-in panel, local open state, Escape/focus return and the live region; a bell click toggles the panel, which starts collapsed with more than 3 active toasts and stays hidden on mobile; `shouldOpenToastPanel` is the pure default rule (§3.11). Tests added at unit, integration and E2E levels, and both previously failing E2E specs now pass.
    - **9.3 Architecture — done 2026-12-21.** The feature import graph is acyclic: `src/features/client-page/` holds the seven Client Page composition sections and `src/features/plan-editing/` holds the shared plan-editing UI (meta fields, content forms, form models). `scripts/check-feature-cycles.mjs` (`pnpm cycles`, wired into pre-push) reports **1 SCC of 5 features before → 0 cycles after** across 10 feature folders. All data reads and mutation results return deep copies (`structuredClone` via `src/data/clone.ts`), `useNotifications` drops its `structuralSharing: false` workaround, coach identity is centralised behind `getCurrentCoach()` / private `requireCurrentCoach()` (with `useCoach` moved to `src/hooks/useCoach.ts`), `useDeletePlan` invalidates `checkInKeys.forClient(clientId)` and `checkInKeys.inbox(coachId)` for assigned plans, and `noUncheckedIndexedAccess` is enabled in both tsconfigs (48 errors → 0). The shared `Promise.resolve`/`AbortSignal` helper was declined for v1 and recorded as a v2 candidate (§4.2). The `searchKeys.all` invalidation gap stays for Milestone 10.
    - **9.4 Performance — done 2026-12-22** (see §7 Milestone 9 list for the full record).
    - **9.5 UI polish — done 2026-12-26** (full record and measurements below).
    - **Priorities until the merge to `main` (owner decision 2026-12-20):** polish, refactoring and optimization, plus evidence for CV keywords — CI, Lighthouse, coverage, cross-browser tests, code splitting, accessibility, and Arabic/RTL support. New features and small-case fixes wait for **Milestone 10**.
    - **Milestone 10 (deferred features and small fixes):** global search on Home (a v1 scope item, coming later), the Client renewal flow (offers modal, manual renewal, one shared Reactivate/Archive modal), a client status badge on the Client Page, Home page widgets, manual check-in entry, the compliance "current period" rule, and the other deferred items (plan version history, template-count cap, client ordering, changing the coach's own tier, audio cues and other Web API feedback, Release 2 work). Order to be set later.
    - The proposed "Client renewal flow" is no longer tied to 9.1; it moves to **Milestone 10** (see §3.12b).

**Measurement rule (owner-confirmed 2026-12-08).** Every task that claims an improvement records a measured **before and after** in `ENGINEERING_NOTES.md` — a table row with what changed, the number, the tool, the date and the commit. Never estimate.

**Milestone 0 — Project Setup**
Scaffold Vite+React+TS+pnpm project; Tailwind config with design tokens; install all core dependencies (§1 stack); set up `main`/`develop` branches; empty feature folders per §5; Vitest + Playwright skeleton configured (no real tests yet).

**Milestone 1 — Data Layer**
Write all TypeScript interfaces (`data/types.ts`); build fixture generators (`data/fixtures/`); implement every data-access function from §4.2 against fixtures.

**Milestone 2 — App Shell & Navigation**
Root layout (`__root.tsx`), sidebar, full routing tree, dark/light mode toggle, ToastHost mounted globally.

**Milestone 3 — Clients Module**
Clients list (table, search, pagination, tags), client creation form, archive/reactivate actions.

**Milestone 4 — Plan Builder & Plans**
Plan Builder page (template CRUD), assign-to-client flow (copy semantics), plan display + in-place edit, plan rename/delete actions.

**Milestone 5 — Check-ins & Logs**
Check-in form with conditional workout/nutrition/cardio fields, check-in history view, cadence-aware review logic.

**Milestone 6 — Progress & Compliance**
Progress photos, body measurements + Recharts visualization, per-plan-type compliance rate cards.

**Milestone 7 — Subscriptions, Toasts & Notifications**
Mocked subscription tiers/packages, auto-archive/reactivate on expiry/renewal, toast computation (dynamic elapsed time, 5-toast cap), Notifications page. **Done 2026-12-04** (T1 closed). Runtime toast generation and the remaining leftovers are tracked as T1b and T1d.

**Milestone 8 — Settings & Coach Profile**
Coach profile (photo, bio), settings page (profile edit, toast preferences, mocked tier display). **Done 2026-12-16:** name/email/bio editing with boundary Zod validation and a live 500-character bio counter, profile photo change/delete stored as a data URL in v1, one global "Show toast popups" switch that hides popups only, and a display-only tier badge. Changing the coach's own tier and audio cues are deferred.

**Milestone 9 — Polish, Performance & Accessibility Pass (9.1–9.10)**
Each sub-task gets its own RADIO, plan and approval; they are worked in order.

- **9.1 Activity log** — **done 2026-12-19.** Entries written inside the `data/*.ts` mutations for the event list in §3.14 (plus `updateCheckInItemCoachNote`; templates stay silent; the expiry sweep logs `Client archived`), and the Activity section at the bottom of the Client Page Overview tab showing newest-first entries, latest 5 with a Show all / Show latest 5 toggle. A scroll box with infinite loading is deferred.
- **9.2 Toast panel with a bell icon** — **done 2026-12-20.** A bell button in the top bar with a count badge of active notifications (`Notifications, N active`), `aria-expanded` and `aria-controls="toast-panel"`, opening a `document.body` portaled panel that slides off-screen and back and is `inert` when closed. The panel starts open only on desktop (`min-width: 1024px`) with 3 or fewer active toasts, and collapsed otherwise, so five toasts no longer cover the page at 1280×720; Escape closes it and returns focus to the bell; an always-mounted live region announces active toasts while collapsed. Open state is local to `ToastHost`; no store, schema or data change. Fixed the two previously failing E2E specs (§3.11).
- **9.3 Architecture** — **done 2026-12-21.** The three feature cycles were removed by extracting `src/features/client-page/` (seven Client Page composition sections) and `src/features/plan-editing/` (shared plan meta fields, content forms, form models, summary, submit and sortable list editor), and `pnpm cycles` (`scripts/check-feature-cycles.mjs`, Tarjan SCC over `src/features/*`, wired into the pre-push hook) now reports **0 cycles** across 10 feature folders (was 1 SCC of 5 features). Data reads and mutation results return deep copies (`structuredClone` via `src/data/clone.ts`); `useNotifications` uses default structural sharing again. Coach identity is centralised behind `getCurrentCoach()` and a private `requireCurrentCoach()`; `useCoach` lives in `src/hooks/useCoach.ts`. `useDeletePlan` invalidates `checkInKeys.forClient(clientId)` and `checkInKeys.inbox(coachId)` when an assigned plan is deleted (templates skip check-in keys). `noUncheckedIndexedAccess` is enabled in `tsconfig.app.json` and `tsconfig.test.json` with 0 errors. No shared `Promise.resolve`/`AbortSignal` helper was added; it stays a v2 candidate (§4.2). The `searchKeys.all` invalidation gap is recorded for Milestone 10. Tests: `tests/unit/data/copyIsolation.test.ts` (20 cases) and two plan-deletion invalidation cases.
- **9.4 Performance — done 2026-12-22.** Routes are code-split: `vite.config.ts` passes `TanStackRouterVite({ autoCodeSplitting: mode !== 'test' })`, so dev and production builds split every route while Vitest keeps static imports (test routers have no pending configuration, and splitting hung 5 integration tests). The router sets `defaultPreload: 'intent'` plus `defaultPendingComponent: RoutePending` (`defaultPendingMs: 0`) — a labelled skeleton region with `aria-busy` and a `role="status"` line — so a slow chunk never shows a blank screen; an E2E spec proves it by delaying the `$clientId` chunk. `IntentLink` (`src/components/shared/IntentLink.tsx`) preloads a target route after 50 ms hover or 300 ms focus and replaces plain `Link` in the sidebar, client rows, the 404/error screens and the Home cards. The Clients list prefetches the next page through `usePrefetchClients` (`queryClient.prefetchQuery` on Previous/Next hover and focus), keeps the old rows with `placeholderData: keepPreviousData`, and shows a visible `Loading clients…` status while fetching. A build-only `ResourceHintsPlugin` in `vite.config.ts` emits `preload` for the two Latin woff2 fonts (with `crossorigin`) and `modulepreload` for the Home and Clients route chunks; there is no third-party `preconnect` because the app makes no third-party requests. **Hint rule (owner decision 2026-12-22, superseding plan point (e)):** a hint with a clear, safe benefit stays even when the gain is not measurable at fixture scale; only a hint that measurably hurts is removed. **Measurement:** baseline production builds for `46bbf8f` (before 9.3) and `af83cf4` (after 9.3) were measured in temporary worktrees that were removed immediately; the Playwright + CDP harnesses live in `tests/perf/` (`measure-cdp.mjs` for all 8 routes, `measure-lighthouse.mjs` for Home and Clients, `screenshot.mjs` for the saved screenshots; Lighthouse 13.8.0 is a dev dependency; `chrome-devtools-mcp` was not needed). Every number is recorded in `ENGINEERING_NOTES.md` §12 with method and dates; raw reports and screenshots are under the Git-ignored `test-results/perf/` and are not committed. Median results (3 runs, production build): route JS on Home fell 354,815 → 145,541 gzip bytes (−59%) and Clients 354,815 → 179,959 (−49%); throttled-mobile CDP LCP improved 2560 → 2056 ms (Home) and 2612 → 2248 ms (Clients); CDP CLS is 0 on Home and Clients; INP stays ≤ 64 ms; Lighthouse mobile TBT fell 91 → 19 ms (Home) and 109 → 31 ms (Clients). Two honest caveats are recorded with the numbers: unthrottled tablet/desktop LCP pays roughly 250 ms for the chunk round trips (136–184 ms → 392–408 ms CDP, still far inside budget), and Lighthouse's simulated mobile LCP is not comparable across the single-bundle and split builds (the Lantern model reports about 753 ms for one 355 KB request chain but about 2.5 s for a multi-chunk waterfall, while the real throttled CDP run shows the improvement) — both numbers are reported as measured with the method stated. Tests added: `IntentLink` and `RoutePending` unit tests, `useClients` unit tests for the shared query options and prefetch, Clients prefetch integration cases, and the pending-fallback E2E spec — 467 unit tests in 52 files and 21 E2E specs, all green. Explicit byte/metric budgets were **not** adopted; the measured numbers stand on their own.
- **9.5 UI polish — done 2026-12-26.** **Query error states:** shared `QueryErrorState` (`role="alert"` + `Try again`) and `retryFailedQueries(...queries)` from `src/lib/queryRetry.ts`, rendered at **21 sites across 21 files** (14 feature components + 7 route files; Clients is covered through `ClientTable`) for Home, Clients, Client Page sections, Plan Builder, Check-ins, Notifications, Subscriptions and Settings; 10 call sites use the `retryFailedQueries` helper (which calls `refetch()` only for queries with `isError`, because `refetch()` always runs `queryFn`; keep rule adopted 2026-12-26) and the rest call `refetch()` directly; integration tests cover Home retry recovery and progress-photo retry reload; a few secondary lookups (for example tag options) still rely on the global error toast. **Simplify/DRY:** extracted `CardActions`, `FormSubmitButton` (replaces `PlanContentSubmit`; shared by `NewClientForm` and the three content forms), `DeletePlanDialog` (template copy `Delete template "{title}"?` / `Delete template`; assigned copy `Delete "{title}"?` / `Delete plan`, with what is kept stated; §3.5), `MotionGrid` / `MotionGridItem`, validation helpers in `src/lib/validation/plan.ts` and `progress.ts`, `formatCountDelta`, and `buildClientSummaries` (moved to `features/check-ins/checkInSummaries.ts`, 4-case unit test); long components were split into subcomponents/subcomponent files (`AssignPlanForm.tsx`, `MeasurementsContent.tsx`, `ProgressPhotosContent.tsx`, plus same-file subcomponents in client-page, progress and subscription dialogs) instead of render helpers; the earlier invalidation/offer helper extraction and shared skeleton components (`CardGridSkeleton`, `CheckInInboxSkeleton`) were reverted on 2026-12-26 so skeletons stay inline; simplified nested ternaries in `checkInDiff` and affected screens; `App` is a named export and component return types are inferred (the 9.5 `PageContainer` / `ErrorBoundary` `ReactElement` annotations were removed 2026-12-27); 16 unnecessary `.gitkeep` files deleted (none kept). **Cadence copy:** `checkInCadence.ts` moved to `src/lib/` (keeps the feature graph acyclic) and wired into `PlanCard` — frequency badge plus plain-words meaning below it; direct test `tests/unit/features/plans/PlanCard.test.tsx` (3-row `it.each` + null-frequency case). **Motion/UX:** `LazyMotion` (`domAnimation`, `strict`) + `MotionConfig reducedMotion="user"`; route fade/slide 180 ms, `MotionGrid` stagger 35 ms / 8 px rise on four card grids; CSS reduced-motion query and `--scale-press` (0.98) press feedback; logical Tailwind utilities only, no new arbitrary values; no Lottie, no audio cues, no React Bits component (`AnimatedList.jsx` imports `@hugeicons/react` + `@hugeicons/core-free-icons` and its own CSS; extra icon dependencies not justified). Written checklist in §3.15. **Before/after measurements (same tool on both sides, 2026-12-26):** class strings over 20 tokens **0 → 0** outside `src/components/ui/` (6 shadcn UI primitives remain exempt); nested ternaries (same AST scanner) **22 directly nested in 15 files / 28 root chains / 52 contained (26 files) → 19 in 12 files / 24 / 37 contained (22 files)** (re-measured 2026-12-26 at `cbc1a63` and `660011f`; the earlier 31 → 25 root-chain figure used a scanner that was not kept); `pnpm dlx jscpd@4 src` **24 clones / 346 lines (1.79%) across 310 files → 12 clones / 174 lines (0.86%) across 327 files** (remaining: three small JSX snippets among the content forms, one upstream shadcn alert-dialog/dialog pair, and duplicated hook bodies after the invalidation/offer helper reverts; the audit's earlier 19/192 was not reproduced with the same command); production build **JS 39 files / 1,237,267 raw / 377,535 gzip B → 40 files / 1,314,952 raw / 405,118 gzip B (+27,583 gzip B, about 26.9 KB, within the ≤50 KB animation budget; includes all 9.5 JS changes, not Framer alone)** and CSS 1 file 10,498 → 10,596 gzip B (+98); **`.gitkeep` 16 → 0**; **file review:** the only non-exempt hand-written file over 200 lines is `src/styles/globals.css` (288 lines, explicit owner exception), and `src/data/progress.ts` (216 lines) was reviewed and left cohesive; `AssignPlanDialog.tsx` was split to `AssignPlanForm.tsx` and is now 97 lines. **Tests:** 467 → **481 in 52 → 56 files** (+14: `tests/unit/components/QueryErrorState.test.tsx` 2, `tests/integration/queryErrorStates.test.tsx` 2, `tests/unit/features/plans/PlanCard.test.tsx` 4 via `it.each` + 1, `tests/unit/features/check-ins/checkInSummaries.test.ts` 4, `ToastHost.test.tsx` inert collapsed-panel tab-order test, `planBuilder.test.tsx` template delete copy test; `clientPlans.test.tsx` assertion updated to the assigned-plan copy). E2E remains **21/21**; the pending-fallback regex in `tests/e2e/clientsPage.spec.ts` was corrected to tolerate the Vite `?t=...` query before `tsr-split=component` (test-only fix; the old regex never matched). Gates: lint 0, format clean, types 0, build ok, unit 481/481, E2E 21/21, `pnpm cycles` 0 cycles, `pnpm lint:arbitrary` clean; `pnpm lint:tailwind` reports 4 pre-existing warnings (supplementary, not a gate).
- **9.5b Best-practice and anti-pattern audit — agreed 2026-12-26, not built yet (read-only audit first; owner picks the fixes).** Check React patterns (effects used for derived state, state copied from server data, index keys, missing effect cleanup, inline objects in props, over-memoization, stale closures), TanStack Query patterns (query data copied into state, inline keys, over-invalidation), Zustand (non-atomic selectors), TypeScript (`as`, non-null `!`, `any`), and accessibility anti-patterns (clickable `div`). Confirm whether the oxlint React and hooks rules are enabled. Trial Modern Web Guidance only as advice (`AGENTS.md` wins on conflict). **Measurement:** findings and counts per category; the owner chooses which fixes become tasks; no fixes inside the audit.
- **9.5 leftovers — agreed 2026-12-26, small tidy-ups before 9.6 unless the owner reorders:**
  - Move the custom components out of `src/components/ui/` into `src/components/shared/` (`ActionToastHost`, `segmented`, `date-picker`), so `ui/` holds only shadcn primitives. Rename `CheckInsSection` to `ClientCheckInsSection`. Keep the `SPEC.md` §5 tree current (`IntentLink`, `RoutePending`, `tests/perf/`; `tests/perf/` was added to the tree on 2026-12-26, `IntentLink` and `RoutePending` were already listed).
  - `lint:tailwind` (a supplementary Tailwind class tool, never `oxlint`): fix the 2 `suggestCanonicalClasses` suggestions (`ToastHost.tsx:76` `-end-1` → `-inset-e-1`; `globals.css:279` `sm:end-4` → `sm:inset-e-4`). Document the 2 `cssConflict` warnings at `globals.css:273` (`opacity-0` vs `group-focus-within:opacity-100` and `group-hover:opacity-100`) as false positives: they style different interaction states, not conflicting rules. Reports must say `lint:tailwind`, not `oxlint`.
  - Lighthouse triage (fresh production build of `660011f`, reports under the temporary folder and not committed): add a real `public/robots.txt`, a `<meta name="description">` in `index.html`, and the missing `public/favicon.svg` (`index.html` already links `/favicon.svg`). SEO scored 82 on Home and Clients desktop/mobile because the meta description scored 0 and `robots.txt` was invalid (21 errors).
    - **Forced reflow:** none flagged. `forced-reflow-insight` scored 1 with an empty items table in all 4 runs (Home and Clients × desktop 1350×940 / mobile 390×844 simulated).
    - **Long tasks:** desktop Home and Clients: none. Mobile Home: 2 long tasks (85 ms and 58 ms), both attributed to `/assets/index-*.js` (the main entry chunk). Mobile Clients: 3 (85 ms and 56 ms in `/assets/index-*.js`, plus 53 ms `Unattributable`). The minified entry chunk contains our app bootstrap and shared libraries (React, React DOM, TanStack Router/Query, Zod and others), so Lighthouse cannot split the cause between our code and libraries; source attribution needs a trace with source maps before deciding whether to act.
    - **Render-blocking:** one CSS request, `/assets/index-*.css` (10,961 B, our app stylesheet); Lighthouse estimated 150 ms savings on mobile.
    - **Built HTML hints verified:** `dist/index.html` contains `preload` for the two Latin woff2 fonts (Montserrat and Cabin, `crossorigin`) and plugin `modulepreload` tags for `/assets/clients-*.js` and `/assets/routes-*.js`, plus Vite's own `modulepreload` tags. The tags really appear in the built HTML. `network-dependency-tree-insight` scored 0 as an informational recommendation on all 4 runs.
  - Stale chunks: when the route error message is `Failed to fetch dynamically imported module`, `RouteError` offers a `Reload page` button (reloads the page) instead of `Try again` (which would fail again on the missing chunk).
- **Proposal decisions (2026-12-27):**
  - **Stop annotating component return types — approved 2026-12-27 and implemented on `feature/inferred-component-return-types`:** `AGENTS.md` §3/§10 and the component-generator skill now require inferred component return types, the "returns `ReactElement`" debt row is removed, and the annotations are removed from 93 files (114 functions, including `ErrorBoundary.render`).
  - **Pending owner approval (recorded 2026-12-26, not decided):** add a client status badge (`Active` or `Archived`, in text, not only colour) to the Client Page info card in 9.6. The shared Reactivate/Archive modal stays in Milestone 10. If approved, §3.3's known issue and the Deferred list move accordingly.
- **Measurement repeatability proposal (from the Prompt 10 reconciliation, plan only):** commit a `.jscpd.json` (pin the default jscpd thresholds, `pnpm dlx jscpd@4 src`, and the output shape) and one small counting script (for example `scripts/count-ternaries.mjs`, based on the temporary AST scanner) plus package scripts, so the duplicate-code and nested-ternary numbers can be reproduced exactly. The reconciliation confirmed the 9.5 jscpd before/after numbers (24 clones / 346 lines / 310 files at `cbc1a63` → 12 / 174 / 327 at `660011f`) and the directly nested (22 → 19 in 15 → 12 files) and contained (52 → 37 in 26 → 22 files) ternary counts; the earlier 31 → 25 root-chain figures could not be reproduced (standard definition: 28 root chains in 26 files → 24 in 22 files). The earlier audit's jscpd numbers (19/192; 12/256) were also not reproduced with the fixed command.
- **Docs diet plan (plan only, nothing moved until the owner says `"Approved"`):** move finished task records, old decision paragraphs and old measurement tables to `docs/archive/` and leave short links behind. Sections are identified by heading, not line number. Keep current rules, open/future tasks, the deferred list and the structure. Measured from the working files on 2026-12-27 (UTF-8 bytes; file sizes rounded, projected sizes exclude the short links left behind):
  - `SPEC.md` (≈129 KB now; projected ≈108 KB): archive the completed-task records in §7 under "Current order" (from item 1, T1, through 9.5's nested record, 7,777 B) and the "Milestone 0–9.5" detailed records (from `**Milestone 0 — Project Setup**` to before `- **9.5b`, 13,184 B; 20,961 B total) to `docs/archive/spec-roadmap-history.md`; keep §7's current order, 9.6–9.10, Milestone 10, and all of §1–§6.
  - `PROJECT_CONTEXT.md` (≈204 KB now; projected ≈56.5 KB): archive §0 "What changed in this sync" (≈84 KB), §9 findings checklist (18,490 B), the dated decision paragraphs older than 2026-12-26 in §7 (20 paragraphs, 30,184 B), and completed task detail in §4 (items T1–Milestone 8, 5,609 B; 9.1–9.5 detail, 9,006 B) to `docs/archive/project-context-history.md`; keep §1–§3, §4 status table and 9.5b/leftovers/9.6–9.10/Milestone 10 plans, §5, §6, §8, and the 2026-12-26 decisions.
  - `ENGINEERING_NOTES.md` (≈129 KB now; projected ≈84.5 KB): archive the 35 resolved debt-register rows (34,663 B) and the detailed 9.4 measurement tables/prose under "Measured — 9.4 route code splitting" (9,395 B; 44,058 B total) to `docs/archive/engineering-notes-history.md`; keep the open debt rows (12, 27, 38, 40), current measurements and summaries, and all current assessments. Total moved across the three files: 212,252 B.
  - `README.md` (≈52.5 KB now): nothing moves; it is already current-state only. `AGENTS.md` (≈34 KB) and `CONTRIBUTING.md` (6,433 B): current rules, stay unchanged. Total committed docs ≈554 KB → ≈342 KB after moves (excluding short links); no text deleted, only relocated.
- **9.6 Accessibility — plan only, not built yet. Wait for owner `"Approved"` before any source change.**

**Objective.** Make every route WCAG 2.1 AA-reachable by keyboard and assistive technology: semantic HTML with labelled controls, one `h1` per page, no skipped heading levels, a skip-to-content link, real `ul`/`li` card lists, a native `PhotoDropzone` button, an axe E2E spec failing on serious/critical violations on every route in light and dark mode, and oxlint `jsx-a11y` warnings tracked before/after.

**RADIO (reference to decisions):**

- Owner decisions (2026-12-22): enable oxlint `jsx-a11y` plugin if installed oxlint supports it, record warning counts before/after excluding `src/components/ui/`; add a skip-to-content link targeting `main` (`id`, `tabIndex={-1}`, visible focus) with one Playwright test (Tab, Enter, focus moves to `main`).
- `PROJECT_CONTEXT.md` §4 row "Accessibility automation": 9.6 semantic HTML audit first, then `@axe-core/playwright` on every route in light and dark mode; manual keyboard and screen-reader checks stay.
- `SPEC.md` §3.13: the Settings page already has `h1 → h2` section headings; Plan Builder, Check-ins and Subscriptions still need an `h2` section heading for `h1 → h2 → h3` order.
- `AGENTS.md` §4: `alt` text mandatory on every image; WCAG 2.1 AA minimum on every shared component; visible focus rings (2px, accent color, 2px offset).

**Files to touch (plan only):**

- `package.json` — add `@axe-core/playwright` as a dev dependency.
- `playwright.config.ts` — add one new spec file to the E2E run.
- `tests/e2e/a11y.spec.ts` (new) — one spec running axe on every route in light and dark mode, failing on serious/critical violations; plus one skip-to-content test.
- `src/routes/__root.tsx` — add a skip-to-content link as the first focusable element targeting `<main id="main-content" tabIndex={-1}>` with visible focus; add `id="main-content"` to the page main region if missing.
- `src/components/layout/PageContainer.tsx` — ensure the page wrapper renders a `<main id="main-content">` region with `tabIndex={-1}` when a skip target is needed.
- `src/features/progress/components/PhotoDropzone.tsx` — replace `div[role="button"]` with a native `<button>`/`<label>` wrapping the hidden file input; keep drag-and-drop and Enter/Space handling.
- `src/routes/plan-builder/index.tsx`, `src/features/check-ins/components/CheckInInbox.tsx`, `src/routes/subscriptions/index.tsx` — convert `div`-stack card grids to real `ul`/`li` lists (with `MotionGrid`/`MotionGridItem` kept or adjusted for list semantics).
- `src/components/layout/` (Sidebar, TopBar) — verify landmarks and heading levels (`h1 → h2 → h3`, no skips).
- `oxlint.config` / package lint script — enable `jsx-a11y` plugin (`pnpm exec oxlint --jsx-a11y-plugin`) if supported; record warning count before/after excluding `src/components/ui/`.
- `ENGINEERING_NOTES.md` §12/§15 — record before/after axe violations, contrast failures, keyboard pass/fail per route, and oxlint `jsx-a11y` warning counts.
- `README.md` / `ENGINEERING_NOTES.md` — refresh status-block gate counts after the task.

**Tests to add (all pass before marking done):**

- `tests/e2e/a11y.spec.ts`: axe run on all 8 routes (`/`, `/clients`, `/clients/$clientId`, `/plan-builder`, `/check-ins`, `/notifications`, `/subscriptions`, `/settings`) in light and dark theme; fail on any serious or critical violation; report per-route/theme counts.
- One Playwright test for skip-to-content: Tab to first focusable element, Enter, assert focus moves to `#main-content`.
- Keyboard checks (manual, reported): Tab, Shift+Tab, Space, Enter, Escape on the main flows (Clients list row actions, Plan Builder add/edit, check-in review modal, toast panel bell + Escape, Settings profile photo).
- oxlint `jsx-a11y` before/after warning counts (exclude `src/components/ui/`).

**Review checklist:**

- [ ] One `h1` per page, no skipped heading levels (`h1 → h2 → h3`).
- [ ] Landmarks present; `<main id="main-content">` target exists and is focusable (`tabIndex={-1}`) with visible focus.
- [ ] Skip-to-content link is first focusable, reaches `main`, one Playwright test passes.
- [ ] All form controls labelled; tables use `th`; real `ul`/`li` for the three card grids.
- [ ] `PhotoDropzone` uses native `<button>`/`<label>`; keyboard-operable (Enter/Space).
- [ ] axe E2E spec passes with 0 serious/critical violations on all routes × both themes.
- [ ] oxlint `jsx-a11y` warnings recorded before/after; `src/components/ui/` excluded.
- [ ] Manual keyboard + screen-reader checks reported per route.
- [ ] Lighthouse accessibility recheck on all routes in both themes (no regression).
- [ ] `alt` text on every image (including progress photos).
- [ ] Gates pass: lint 0, format clean, types 0, unit green, E2E green.

**Commit plan (one `docs:` commit after owner approval of the plan, then a separate implementation commit once 9.6 is approved to build):** not created yet — this is plan-only. Once the owner says `"Approved"`, create `feature/9-6-accessibility` off `develop`, implement, run the five gates, then propose one docs commit on `develop` (this task follows the docs-on-`develop` rule) plus the implementation commit on the feature branch. Do not push or merge without explicit approval.

- **9.7 Test infrastructure.** A coverage tool, and extra E2E for search (the activity-log flow added in 9.1 goes green with the 9.2 toast fix). A **user-journey stories document** with a coverage matrix (which journey has an E2E test), E2E specs for the gaps, **Playwright projects for Chromium, Firefox and WebKit** (Firefox and WebKit in CI, Chromium in the pre-push hook), and direct tests for `checkInCadence.ts` and `checkInGroups.ts`. Additions (decided 2026-12-19): pin the timezone in the daylight-saving streak tests (CI runs in UTC), tests for the carbs and fat whole-number messages, a test rejecting a non-image or oversized profile photo, and a test for the `90day` compliance window. **Owner decision (2026-12-22):** stub `window.scrollTo` in the Vitest setup so the repeated `Not implemented: Window's scrollTo()` noise goes away; state in the task report which code calls it. **Measurement:** coverage percentages, test counts and cross-browser results. Add to 9.7: make the `clientsPage` loading-fallback E2E test deterministic (it failed once on a first run due to timing contention in the full suite — it passes in isolation; add a retry/wait stabilisation so it is reliable in the full suite).
- **9.8 CI.** Lint, types, unit, build and E2E on every push. A **workflow status badge** in the README, a **clean-clone check**, a **pre-commit hook with lint-staged** (format and lint on staged files only; type-check, unit and E2E stay in pre-push), and a **pull request per task with branch protection** once CI exists. **Measurement:** pipeline duration.
- **9.9 Arabic and RTL support.** Add an i18n library, an Arabic font, mirrored layouts and icons, chart behaviour, and tests. New code already uses logical Tailwind utilities (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`); this task migrates the existing physical utilities and checks every screen in both directions.
- **9.10 Release.** Re-audit `README.md` and `ENGINEERING_NOTES.md`, cut a `release/*` branch, tag the version. This is the last task.
- **Last development task of Milestone 9 (before the release merge):** "Client status and renewal flow" — scope to be decided when it is planned. This is the final development task before Milestone 9 merges to `main` and the release branch is cut.

**Milestone 10 — Deferred features and small fixes (after 9.10; order to be set later by the owner).**

- **Priorities until the merge to `main` (owner decision 2026-12-20):** polish, refactoring and optimization, and evidence for CV keywords — CI, Lighthouse, coverage, cross-browser tests, code splitting, accessibility, and Arabic/RTL support. New features and small-case fixes wait here.
- **Global search on Home** — still a v1 scope item, now scheduled in Milestone 10 (entities, fields and result groups in §3.9 and `SearchResults` in §4.1), together with narrowing the separate Clients-list search to name, phone and email only (it still matches `intakeNotes` until then). **URL-based list state (owner decision 2026-12-22):** the Clients list filters, page and sort live in the URL using TanStack Router `validateSearch` with Zod (plus loaders/`beforeLoad` where needed), so reload and Back preserve them and links are shareable.
- **Feature-sliced structure evaluation** — a future task (after Milestone 10) to evaluate feature-sliced architecture; a feature-sliced public `index.ts` conflicts with the no-barrel rule, so that rule needs review first.
- **Client renewal flow** — expired-package Reactivate confirmation with the last offer, hand-archived Reactivate without renewal, a Renew package modal listing offers plus a Renew manually option, and one shared Reactivate/Archive modal (§3.12b).
- **Client status badge on the Client Page** — the page currently shows no client status, so an archived client looks fully active on their own page.
- **Home page widgets** — a "needs attention" list, a check-ins per week chart, a client growth chart, compliance per plan type, and an activity feed.
- **Manual check-in entry** — deferred 2026-12-15; design in §3.6.
- **Compliance "current period" rule** — the compliance cadence may count the current in-progress period as due. The 2026-12-17 review records the behaviour and the numeric examples in `REPO_STATE.md`; no code change is approved yet. Current status: today (daily), this week (weekly) and this month (monthly) all count as due as soon as they start. For weekly and monthly plans the first period in a window is also widened outward to the whole week or month, even when its earlier days sit outside the window. The window drops check-ins by timestamp before matching them to periods, so a weekly plan in the 7-day window shows 0 of 2 even with a check-in six days ago; the first week or month counts in full. The card also appears for inactive plans while the rates use only the active plan. A fixture example on 2026-12-17: Aya Mansour's weekly workout plan shows cadence 0 of 2 (0%) in the 7-day window because the current week and the previous week count, while her 10 December check-in falls outside the window; her 30-day month view shows 3 of 5 (60%).
- **Other deferred items** — plan version history, the 3-version cap, the per-type template-count cap in the Plan Builder, manual drag-and-drop client ordering, changing the coach's own subscription tier, audio cues and other Web API feedback, the scrollable activity panel with infinite loading, fixture activity wording normalisation, and Release 2 work (Supabase Auth, client companion app, external notifications, error monitoring).
- **Backlog after Milestone 10:** README evidence section after 9.4 and 9.7 (Lighthouse on mobile and desktop on the live URL, the coverage percentage and cross-browser results, with screenshots); a "Code style and quality principles" section in `ENGINEERING_NOTES.md` listing the `AGENTS.md` rules with a file example for each and marking where the code breaks them; replace the demo photos once the owner has the placeholder files. (`e2e-run.log` is not tracked and `*.log` is already in `.gitignore`, checked 2026-12-17 — nothing to do there.)

Note: C2 (compliance) and the DST streak fix (T5) are good candidates for strict TDD; flag it at their kickoff (§1, Experimental Techniques).

Each milestone is broken into smaller tasks at implementation time, following the task template: **Objective → (lightweight) RADIO reference to relevant decisions above → Implementation Plan → Review checklist → Approval before code generation.**

---

## 8. Maintenance Protocol

- **Whenever implementing a feature, update this SPEC.md first (or in the same change) — never rely on chat memory alone.**
- If a decision recorded here needs to change during implementation, the change must be made **in this file**, with the old approach clearly superseded (not silently deleted) if it helps explain _why_ — but the current, authoritative rule is always whatever this file says _now_.
- Any new AI session or tool (Cursor, Opencode, a fresh Claude chat) should be able to read this file alone and continue implementation with zero prior context required.

---

_End of SPEC.md — Release 1 (MVP) — Coach Dashboard, coach-only, mocked data, Supabase Auth._
