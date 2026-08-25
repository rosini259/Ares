# SPEC.md — Ares Coach App Platform (Release 1 / MVP)

> **This file is the single source of truth for this project.**
> All AI agents (Cursor, Opencode, Claude, or any future session) must rely solely on this document.
> If chat history and this file ever conflict, **this file wins but ask me first**.
> Any feature change, logic update, or code modification made during implementation **must be reflected here immediately**.

---

---

## 1. Project Overview

- **Project Name:** Ares Coach App (working name)
- **Goal:** Replace independent fitness/life/business coaches' fragmented workflow (Excel, WhatsApp, Notes) with a single professional platform for managing clients, coaching plans, and check-ins.
- **Release 1 Scope:** Coach Dashboard only — no client-facing app, no client login. All client/plan/check-in/subscription data is mocked/local. Coach auth is real (Supabase Auth).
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
| Auth (v1)       | **Supabase Auth only** — single coach account, no team/agency roles                                                                                                                               |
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

> **Note on Experimental Techniques (WebAssembly, strict TDD):**
> Neither is used by default. However, if during implementation a specific task appears to have real, measurable justification for either (e.g., a genuinely CPU-heavy computation for WASM, or a task where writing tests first would meaningfully reduce risk for TDD), **flag it to the user and ask before proceeding** — don't default to using them, but don't silently rule them out either.

---

## 2. Coding Constitution (Mandatory Standards)

- **Clean Code:** Modular, DRY, self-documenting. Feature-based folder structure (see §5), not MVC — components own their own view+logic, grouped by domain (clients, plans, check-ins), not by technical layer.
- **Readability:** Clear naming (no abbreviations like `clt` for `client`), comments only for non-obvious logic (e.g., why version cap defaults to 3, why compliance is per-plan-type not blended).
- **Accessibility (a11y):** All UI components must be ARIA-compliant, fully keyboard-navigable, with visible focus rings (2px, accent color, 2px offset) — non-negotiable, not a "nice to have."
- **Type Safety:** Strict TypeScript. No `any`. All data flows through the typed interfaces defined in §4.
- **Bundle discipline:** Every library choice must be small and tree-shakable — this was an explicit, repeated requirement throughout planning. Verify before adding any new dependency.
- **Sync Protocol:** Code must always match this SPEC.md. If SPEC.md changes, code must be refactored to match — **update this file first, before or alongside any feature implementation, never rely on chat memory alone.**

---

## 3. Core Features (MVP Scope)

### 3.1 Authentication

- **Description:** Coach signs up/logs in via Supabase Auth. Single account per coach; no roles, teams, or permission tiers.
- **User Flow:** Coach visits app → signs up or logs in → lands on Home.
- **Acceptance Criteria:** Unauthenticated users cannot access any route except login/signup. Session persists across reloads.

### 3.2 Client Management

- **Description:** Coach manually creates, views, searches, tags, archives, and reactivates clients.
- **User Flow:** Coach clicks "Add Client" → enters name, phone, email, intake notes, optional tags → client appears in list (active).
- **Acceptance Criteria:**
  - Client list supports search (name, phone, email, tags, plan titles, activity log text — see §3.9), pagination, and tag filtering via toggle chips.
  - Tag filtering is **AND semantics**: selecting multiple tags shows only clients carrying all selected tags. Tag chips include preset tags, tags in use by existing clients, and custom tags added during this session (Zustand `tagStore`), so a freshly created custom tag is immediately filterable.
  - Client list sorts by **name** or **created date**, ascending/descending via column-header toggles (3-state cycle: asc → desc → off). Sorting applies client-side after filtering; the `getClients()` contract (§4.2) is unchanged.
  - **Future (deferred from v1):** manual drag-and-drop client ordering (coach-controlled order). It requires a `sortOrder: number` field on `Client` (SPEC §4.1) plus a `reorderClients(orderedIds)` data-access function (SPEC §4.2) with an invalidating `useMutation`. v1 ships column sorting only.
  - Archiving (`isActive: false`) hides from active list but retains all data — happens either manually or automatically when a client's package expires.
  - Reactivating (manual or via package renewal) restores `isActive: true`.
  - Tags: small preset list (e.g., Weight Loss, Strength, Nutrition-only, VIP, New Client) + custom tags allowed.

### 3.3 Client Page (Anchor Screen)

- **Description:** The primary screen per client — not a generic dashboard. The page opens with a **Back to clients** link, then a **client info card** (name, tags, Start date, Check-in streak, Message button) followed by **tabbed sections** — Overview, Progress, Check-ins, Plans, Notes — all scoped to that one client.
- **Acceptance Criteria:**
  - A **Back to clients** link returns the coach to the Clients list (`/clients`) from anywhere on the page.
  - The info card shows the client's **name**, their **tags**, a **Message** button (chat placeholder — messaging is a v2 feature), **Start date** (creation date), and **Check-in streak** (consecutive days with a submitted check-in, counted back from the most recent one).
  - **Overview tab:** Weight change (first vs. latest recorded body weight; shows the single latest weight if only one is recorded) plus the client's assigned plans — each with title, type, tags, and assignment timestamp.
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
  - Nutrition plans are **meal-based**: the coach splits targets into meals, each with its own food items and per-meal macros (protein/carbs/fat/kcal). The form **blocks saving when the sum of all meals' calories/macros does not match the plan targets** (per-macro mismatch messages) — it does not auto-adjust targets.

### 3.5 Plans (Assigned) & Editing

- **Description:** Each assigned plan has an estimated checkpoint date. At checkpoint, coach reviews and chooses to continue or edit.
- **Acceptance Criteria:**
  - Editing saves the changes **in place**, overwriting the plan's `content`, title, and sub-type/tags. The edited plan remains the same single record — no versioning. An edit (creating a new plan or editing a template) always marks the plan `isActive: true`.
  - Editing an assigned plan can **rename it and change its plan type / sub-type / tags** — the edit dialog mirrors the Plan Builder editor; saving persists the meta and content on the `Plan` itself.
  - Each plan type is reviewed/edited fully independently of the others (no shared schedule).
  - **Future roadmap note (deferred, NOT in v1):** a **per-type template-count cap in the Plan Builder** (e.g., max 3 templates per type) is planned as a mocked-then-real subscription-tier gating feature (`starter` / `pro` / `elite`, §3.10) — the free tier limits how many _builder templates_ a coach can keep.

### 3.6 Check-ins

- **Description:** In v1 the client submits check-ins (seeded fixture data) and the coach **reviews** them on the Check-in page. Manual coach-side entry is **deferred to a future release** (no "Log check-in" form/button in v1) — `logCheckIn` stays in the §4.2 contract for v2.
- **Acceptance Criteria:**
  - Frequency configurable per client/plan: daily, weekly, or monthly.
  - **Cadence meaning (must be reflected in UI copy/logic):**
    - **Daily** = coach verifies the client logged/completed workout & nutrition correctly, fixes plan issues if needed.
    - **Weekly** = coach confirms the client did everything right over the past 7 days, ready for next week.
    - **Monthly** = coach confirms the client hit the estimated progress goal set for that period.
  - **Check-in page (review inbox):** status filter buttons (**All / Submitted / Reviewed**); one card per client showing name, status (submitted vs. reviewed), submission timestamp, and how many items changed. Clicking a client card opens a review modal with the changes info and two actions: **Mark as reviewed** (marks all of that client's unreviewed check-ins as reviewed at once) and **Message client** (chat placeholder — messaging is a v2 feature).
  - Changes in the review modal (and in check-in history) are **grouped by plan type** (Workout / Nutrition / Cardio), shown **collapsed** and expanded on click; notes on an item are treated as a change. Items are shown as **deltas only** (e.g. `+150 kcal · -5 P · +15 C`), never as target vs. actual pairs, and items done as planned carry no line.
  - Each change in the review modal has a **coach-note textarea**: the coach can write (or edit) a private note on any changed item (`coachNote` on the log entry, §4.1). These notes persist via `updateCheckInItemCoachNote` and are shown on the client's check-in cards; **in v2 they are excerpted into the client's notification summary.**
  - In the review modal, workout weights are also **compared against the client's last recorded values for that item** (e.g. `+2.5 kg · -1 rep vs last`), separate from the change vs. plan target.
  - **Concurrency rule:** last-write-wins, no conflict warning needed.

### 3.7 Progress Tracking

- **Description:** Progress photos and body measurements (waist, chest, hips, arms, thighs), tracked over time, displayed inside the Client Page.
- **Acceptance Criteria:** Chronological photo gallery; body-weight and measurement history rendered via Recharts line charts, with the **Body weight** section showing a signed first → latest change summary and a **Change per check-in** delta bar chart (each reading vs. its predecessor).

### 3.8 Compliance / Adherence Rate

- **Description:** Computed (not stored) view comparing actual check-ins logged vs. expected cadence.
- **Acceptance Criteria:** Shown **per plan type** (Workout / Nutrition / Cardio separately) — never as one blended client-level number. Supports week / month / 90-day windows. v1 renders one compliance card per plan type inside the client page's **Plans tab** (each card has its own period selector).

### 3.9 Global Search

- **Description:** Search across clients, plan titles, tags, and activity log text.
- **Acceptance Criteria:** Simple in-memory string matching is sufficient for v1 fixture-scale data (no indexing/optimization needed yet — deferred to v2 real-data scale).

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

### 3.12 Home / Dashboard

- **Description:** Sidebar-accessible overview page: mocked revenue, active client count, active toasts.
- Layout/IA beyond this rough shape to be finalized during implementation.

### 3.13 Coach Profile & Settings

- **Description:** Coach profile (photo, bio/experience) — in scope for v1. Settings page: profile editing, toast preferences, mocked subscription tier management.

### 3.14 Activity Log

- **Description:** Per-client audit trail — what changed and when (e.g., "Workout plan updated").

### 3.15 Empty & Loading States

- **Empty:** simple text only (e.g., "You have no clients yet") — no illustrations.
- **Loading:** skeleton loaders for content; spinner + auto-disable for in-flight button actions.

### Explicitly Out of Scope for Release 1

- Client login / Client App (Release 2)
- External notifications — push, WhatsApp, email (Release 2)
- Real payments/billing
- Multi-language / RTL (English/Arabic — v2/v3)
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

type PlanType = 'workout' | 'nutrition' | 'cardio'

type CheckInFrequency = 'daily' | 'weekly' | 'monthly'

type PlanContent = WorkoutPlanContent | NutritionPlanContent | CardioPlanContent

interface WorkoutPlanContent {
  exercises: {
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
  }[]
}

interface NutritionMeal {
  name: string
  items: string[] // e.g. '2 eggs', '200g chicken'
  calories: number
  macros: { protein: number; carbs: number; fat: number }
}

interface NutritionPlanContent {
  targetCalories: number
  targetMacros: { protein: number; carbs: number; fat: number }
  targetWater: number
  meals: NutritionMeal[] // sum of all meals must equal targetCalories + targetMacros (validated, blocks save on mismatch)
  notes?: string
}

interface CardioPlanContent {
  exercises: {
    name: string
    reps?: number // rep-based cardio
    durationSeconds?: number // time-based cardio (use one or the other)
    sets: number
    targetCalories?: number
    notes?: string
  }[]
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
}

interface ClientPackage {
  // client's mocked paid package to the coach
  id: string
  clientId: string
  startDate: string
  expiryDate: string
  isActive: boolean // mirrors Client.isActive when this drives the archive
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
  type: 'plan_overdue' | 'package_expired'
  clientId: string
  planType?: 'workout' | 'nutrition' | 'cardio' // needed for plan_overdue
  message: string // static text — elapsed time computed at render, not baked in
  triggerDate: string // checkpoint date / expiry date — used to compute elapsed time dynamically
  dismissed: boolean
  createdAt: string
}

// Typed result wrappers — used by data-access functions whose expected failure cases
// are business outcomes, never thrown exceptions (AGENTS.md §6). The result-shape
// discriminates on `success`; on failure `reason` carries the machine-readable cause.
type Result<T, E extends string = string> =
  { success: true; data: T } | { success: false; reason: E }

type ActionResult<E extends string = string> = { success: true } | { success: false; reason: E }
```

### 4.2 Data-Access Function Contract

```typescript
// Auth
getCurrentCoach(): Coach

// Clients
getClients(query?: string, page?: number, pageSize?: number): { clients: Client[]; total: number }
getClientById(id: string): Client | null // scoped to the current coach — returns null for other coaches' clients
createClient(data: Omit<Client, 'id' | 'coachId' | 'isActive' | 'createdAt'>): Client
archiveClient(id: string): void // sets isActive = false
reactivateClient(id: string): void // sets isActive = true (manual)
updateClientTags(clientId: string, tags: string[]): Result<Client, 'client_not_found'>
updateClientNotes(clientId: string, notes: string): Result<Client, 'client_not_found'>
  // sets (or clears, on an empty string) the coach's private note about the client
  // (`Client.coachNotes`) — never client-facing in v1
getPresetTags(): string[]
getAllTags(coachId: string): string[] // preset + coach's custom tags, for autocomplete

// Plan Builder (templates)
getPlanTemplates(coachId: string): Plan[]
createPlanTemplate(coachId: string, type: Plan['type'], title: string, subType: Plan['subType'], subSubType: Plan['subSubType'], tags: Plan['tags'], content: PlanContent): Plan
updatePlan(planId: string, title: string, subType: Plan['subType'], subSubType: Plan['subSubType'], tags: Plan['tags'], content: PlanContent):
  Result<Plan, 'plan_not_found'>
  // Overwrites the plan's meta (title/subType/subSubType/tags) and content in place, and marks it isActive: true.
  // Works for both unassigned templates and assigned plans — there are no versions.
assignPlanToClient(planId: string, clientId: string, checkpointDate: string, checkInFrequency: Plan['checkInFrequency']):
  Result<Plan, 'template_not_found'>
  // Creates a NEW Plan (clientId set), copying the template's content, subType, subSubType, and tags.
  // Original template is untouched; future template edits do not affect assigned clients.
getPlanSubTypePresets(type: Plan['type']): string[] // e.g. workout splits, cardio types, nutrition goals
getPlanTagPresets(type: Plan['type']): string[] // e.g. nutrition diet styles

// Plans (assigned/live)
getPlansForClient(clientId: string): Plan[]
deletePlan(planId: string): ActionResult<'plan_not_found'>
  // Deletes a plan. For a template (clientId null) this deletes only the template —
  // assigned plans are copies and are unaffected. For an assigned plan, its check-ins are kept.
  // Plan content lives in place on the Plan — no versions to delete.

// Check-ins
getCheckIns(clientId: string, planId?: string): CheckIn[]
getAllCheckIns(coachId: string): CheckIn[] // coach's whole review inbox, newest first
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
  // v1-deferred (manual coach entry ships in a later release) — stays in the contract for v2.

// Progress
getProgressPhotos(clientId: string): ProgressPhoto[]
addProgressPhoto(clientId: string, imageUrl: string, date: string, notes?: string): ProgressPhoto
getBodyMeasurements(clientId: string): BodyMeasurement[]
addBodyMeasurement(clientId: string, data: Omit<BodyMeasurement, 'id' | 'clientId'>): BodyMeasurement
getComplianceRate(clientId: string, planType: 'workout' | 'nutrition' | 'cardio', period: 'week' | 'month' | '90day'):
  { completed: number; expected: number; rate: number }

// Subscriptions (mocked)
getCoachSubscription(coachId: string): Result<Coach['subscriptionTier'], 'coach_not_found'>
getClientPackage(clientId: string): ClientPackage
renewClientPackage(clientId: string, newExpiryDate: string):
  Result<{ client: Client; package: ClientPackage }, 'client_not_found' | 'package_not_found'>
  // sets package.isActive = true AND client.isActive = true
checkAndArchiveExpiredPackages(coachId: string): Client[]
  // finds expired packages -> sets package.isActive = false AND client.isActive = false
  // returns newly-archived clients (feeds the package_expired toast)

// Toasts / Notifications
getActiveToasts(coachId: string): Toast[] // dismissed: false — shown as popups
dismissToast(toastId: string): void // sets dismissed = true (does NOT remove from Notifications page)
getNotifications(coachId: string): Toast[] // ALL toasts, always, regardless of dismissed state

// Activity Log
getActivityLog(clientId: string): ActivityLogEntry[]

// Global Search
searchAll(coachId: string, query: string): { clients: Client[]; plans: Plan[]; notes: ActivityLogEntry[] }
  // matches: client name, phone, email, tags, plan titles, activity log text
```

---

## 5. Project Structure

```
coach-saas/
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── routes/                     # TanStack Router route tree
│   │   ├── __root.tsx              # sidebar layout, ToastHost, dark/light toggle
│   │   ├── index.tsx                # Home
│   │   ├── clients/
│   │   │   ├── index.tsx            # Clients list (table, search, pagination, tags)
│   │   │   └── $clientId.tsx        # Client Page (plans, check-ins, progress, measurements, compliance)
│   │   ├── plan-builder/index.tsx
│   │   ├── check-ins/index.tsx
│   │   ├── notifications/index.tsx
│   │   └── settings/index.tsx
│   │
│   ├── features/                    # feature-based domains (NOT MVC)
│   │   ├── clients/{components,hooks,types.ts}
│   │   ├── plans/{components,hooks,types.ts}
│   │   ├── plan-builder/{components,hooks,types.ts}
│   │   ├── check-ins/{components,hooks,types.ts}
│   │   ├── progress/{components,hooks}
│   │   ├── notifications/{components,hooks}
│   │   └── settings/{components,hooks}
│   │
│   ├── data/                         # data-access layer (fixtures now -> Supabase later)
│   │   ├── fixtures/
│   │   ├── coach.ts                  # getCurrentCoach
│   │   ├── clients.ts
│   │   ├── plans.ts
│   │   ├── checkIns.ts
│   │   ├── progress.ts
│   │   ├── subscriptions.ts
│   │   ├── toasts.ts
│   │   ├── activityLog.ts
│   │   ├── search.ts                 # searchAll (Global Search)
│   │   └── types.ts                  # §4.1 interfaces live here
│   │
│   ├── components/
│   │   ├── ui/                        # shadcn/ui-based primitives: Button, Card, Input, Modal, Table, Skeleton, Badge, Toast, Select, DatePicker
│   │   ├── layout/                    # Sidebar, SidebarDrawer (mobile nav dialog), TopBar, PageContainer
│   │   └── shared/                    # generic non-plan building blocks reused across features: SortableItem, TimeUnitInput
│   │
│   ├── stores/                        # Zustand — UI state only, not server data
│   │   ├── uiStore.ts
│   │   └── toastStore.ts
│   │
│   ├── lib/
│   │   ├── pages.ts                    # PageKey union + PAGE_TITLES map (typed PageContainer titles, reused by the sidebar nav)
│   │   ├── planPresets.ts              # per-type plan subType + tag preset lists (workout splits, nutrition goals/styles, cardio types)
│   │   ├── queryClient.ts
│   │   ├── queryKeys.ts                # single source of truth for every query key (see access rules below)
│   │   ├── validation/                 # Zod schemas
│   │   └── utils.ts
│   │
│   └── styles/
│       └── globals.css                 # design tokens as CSS root variables
│
├── tests/{unit,integration,e2e}
├── docs/design-system/{tokens.md,typography.md,spacing.md,components.md,patterns.md,accessibility.md}
```

> **Tailwind config:** Tailwind **v4 CSS-first** approach — no `tailwind.config.ts`. Theme tokens, `@theme` directives, and the `@import "tailwindcss"` entry live in `src/styles/globals.css`, which is also where the CSS root variables (§6) are defined.
> ├── vite.config.ts
> ├── tsconfig.json
> └── package.json

```

**Routing map:**

| Route | Page |
|---|---|
| `/` | Home |
| `/clients` | Clients list |
| `/clients/$clientId` | Client Page |
| `/plan-builder` | Plan Builder |
| `/check-ins` | Check-in quick-access page |
| `/notifications` | Notifications (full toast history) |
| `/settings` | Settings |

**Design rule:** `data/` is the single seam between UI and backend. Every feature hook calls `data/*.ts` functions — never fixtures directly — so swapping to real Supabase calls in v2 touches only this folder.

**Data-access access rules (enforced, see AGENTS.md §3):**
- `getDatabase()` is a module-level singleton, seeded once from `seed.ts` at load time, returned by reference (no cloning per call).
- Only functions inside `data/*.ts` may read or write `getDatabase()`'s contents. Nothing outside `data/` may import or call `getDatabase()` or `seedDatabase()`.
- Reads are consumed only via TanStack Query hooks in `features/*/hooks/` — never call a `data/*.ts` function directly from a component.
- Every mutation in `data/*.ts` is wrapped in a `useMutation` hook that invalidates **every** affected query key on success (e.g., `renewClientPackage` invalidates both `Client` and `ClientPackage` keys).
- **Query keys are never ad-hoc inline arrays.** Every `useQuery`/`useMutation` uses the factory in `src/lib/queryKeys.ts` (e.g., `clientKeys.list(filters)`, `planKeys.forClient(clientId)`, `planKeys.templates(coachId)`). `planKeys` keeps separate top-level namespaces — `templates(coachId)` for unassigned Plan Builder templates (`clientId: null`) and `forClient(clientId)` for assigned plans — so a template list is invalidatable independently of any client. A typo in a raw string becomes a type error, not a silent invalidation bug.

---

## 6. Design System (Summary — full detail in `docs/design-system/`)

- **Palette:** Minimal black-and-white base (shadcn/Vercel style), defined as **CSS root variables** (`--background`, `--foreground`, `--surface`, `--border`, `--muted`, `--accent`, `--accent-foreground`) so re-theming later requires editing variable values only, never component code. Semantic colors (success/warning/destructive) kept desaturated.
- **Dark mode:** In scope for v1, via a `.dark` class variable override — same variable names, different values. Native popups that cannot be themed (e.g., the OS-drawn date input calendar) are avoided in favor of themed shadcn/Radix components (Select, Popover-based DatePicker); scrollbars are themed via CSS tokens (`scrollbar-color`/`color-scheme`) so modal/select/menu scroll areas are dark-compatible.
- **Typography:** Montserrat (headings/branding), Cabin (body/UI text) — chosen as a tested geometric/humanist pairing. Scale: 12/14/16/20/24/32px. Weights: Regular/Medium/Semibold only.
- **Spacing:** 4px-based scale (4/8/12/16/24/32/48/64), matches Tailwind defaults.
- **Icons:** lucide-react, 1.5px stroke, 20px default.
- **Glassmorphism:** Applied *only* to modals, ToastHost, and sidebar-over-content — never on standard cards/tables (visual noise + performance cost otherwise).
- **Interaction states:**
  - Hover: 8-10% color shift + shadow bump (flat → `shadow-sm`), 150ms.
  - Active/pressed: deeper color shift + `scale(0.98)`, 100ms.
  - Focus (keyboard): 2px visible ring in accent color, 2px offset — mandatory for a11y.
  - Disabled: 40% opacity, `cursor: not-allowed`.
  - Loading (content): skeleton shimmer. Loading (button/action): spinner + auto-disable.
- **Contrast rule:** Every text/background pairing must hit WCAG AA (4.5:1 normal text, 3:1 large text/UI elements) before shipping.

---

## 7. Implementation Roadmap

Gitflow branch per milestone: `feature/<milestone-slug>`, merged to `develop` on completion.

**Milestone 0 — Project Setup**
Scaffold Vite+React+TS+pnpm project; Tailwind config with design tokens; install all core dependencies (§1 stack); set up `main`/`develop` branches; empty feature folders per §5; Vitest + Playwright skeleton configured (no real tests yet).

**Milestone 1 — Data Layer**
Write all TypeScript interfaces (`data/types.ts`); build fixture generators (`data/fixtures/`); implement every data-access function from §4.2 against fixtures.

**Milestone 2 — App Shell & Navigation**
Root layout (`__root.tsx`), sidebar, full routing tree, dark/light mode toggle, ToastHost mounted globally.

**Milestone 3 — Clients Module**
Clients list (table, search, pagination, tags), client creation form, archive/reactivate actions.

**Milestone 4 — Plan Builder & Plans**
Plan Builder page (template CRUD), assign-to-client flow (copy semantics), plan display + versioning UI on Client Page, plan rename/delete actions.

**Milestone 5 — Check-ins & Logs**
Check-in form with conditional workout/nutrition/cardio fields, check-in history view, cadence-aware review logic.

**Milestone 6 — Progress & Compliance**
Progress photos, body measurements + Recharts visualization, per-plan-type compliance rate cards.

**Milestone 7 — Subscriptions, Toasts & Notifications**
Mocked subscription tiers/packages, auto-archive/reactivate on expiry/renewal, toast computation (dynamic elapsed time, 5-toast cap), Notifications page.

**Milestone 8 — Settings & Coach Profile**
Coach profile (photo, bio), settings page (profile edit, toast preferences, mocked tier display).

**Milestone 9 — Refactor, Performance & Accessibility Pass**
Full WCAG 2.1 AA audit, empty/loading states verified everywhere, animation polish (Framer Motion `LazyMotion` review), bundle-size check on all dependencies, and a **code-health/refactor pass**: extract every inline `className` carrying more than ~20 Tailwind utility tokens into a named `@apply` component class in `src/styles/globals.css` (`@layer components`), then re-audit DRY (shared UI primitives like the interactive base shared by `Button`/`Badge`) and the AGENTS.md §3–4 performance rules (memoization only where a concrete re-render cost is proven).

Each milestone is broken into smaller tasks at implementation time, following the task template: **Objective → (lightweight) RADIO reference to relevant decisions above → Implementation Plan → Review checklist → Approval before code generation.**

---

## 8. Maintenance Protocol

- **Whenever implementing a feature, update this SPEC.md first (or in the same change) — never rely on chat memory alone.**
- If a decision recorded here needs to change during implementation, the change must be made **in this file**, with the old approach clearly superseded (not silently deleted) if it helps explain *why* — but the current, authoritative rule is always whatever this file says *now*.
- Any new AI session or tool (Cursor, Opencode, a fresh Claude chat) should be able to read this file alone and continue implementation with zero prior context required.

---

*End of SPEC.md — Release 1 (MVP) — Coach Dashboard, coach-only, mocked data, Supabase Auth.*
```
