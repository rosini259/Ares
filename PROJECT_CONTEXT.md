# PROJECT_CONTEXT.md — Ares (Coach SaaS)

> Handoff file. Synced on 2026-12-09 with `REPO_STATE.md` (docs-sync task, baseline tag `claude-sync-2026-12-08-2` → `bd83ea1` dated 2026-12-08), the owner's decisions, and a full read of `SPEC.md`, `AGENTS.md` and the code.
> **Authority order:** (1) the actual repo state, (2) `SPEC.md` for features, data shapes and architecture (it was kept current during implementation, so it is newer than the first version of this file), (3) this file for roadmap status, the sync log and the "Deferred" list, (4) `AGENTS.md` for code rules. If two of them disagree, ask the owner. Do not pick silently.
> To avoid drift, this file now keeps **decisions and deltas only**. Field-level definitions live in `SPEC.md`.
> **Rule for gaps:** an item that is missing in the code is _not cancelled_. It is either built later (see section 4) or listed as deferred (section 3.12). Nothing is removed from the product without the owner saying so.

---

## 0. What changed in this sync

| Topic                                                       | Before                                                    | Now                                                                                                                                                                                                                 |
| ----------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Plan versioning, 3-version cap, `version_cap_reached` toast | In the first version of this file                         | **Deferred, not cancelled:** version history is a planned future feature, the version cap is deferred, nothing is built in v1.                                                                                      |
| Supabase Auth, login, protected routes                      | In v1                                                     | **Deferred to Release 2** (owner confirmed). v1 uses a mocked current coach.                                                                                                                                        |
| Custom client tags                                          | Zustand `tagStore`                                        | **Moved to the data layer in T2** (`customTags` on the fixture database, read through `clientKeys.tags`).                                                                                                           |
| `ClientPackage`                                             | no offer link                                             | `subscriptionOfferId?`, `subscriptionOfferTitle?` (keep, added to SPEC)                                                                                                                                             |
| `ProgressPhoto`, `BodyMeasurement`                          | no flag                                                   | `noteVisibleToClient?` (keep, dormant, added to SPEC)                                                                                                                                                               |
| Global search UI                                            | unspecified                                               | Home page. Milestone 9.                                                                                                                                                                                             |
| Activity log UI                                             | unspecified                                               | Client Page **Overview** tab. Milestone 9.                                                                                                                                                                          |
| Plan presets functions                                      | `getPlanSubTypePresets`, `getPlanTagPresets` in SPEC §4.2 | Removed. Static config in `lib/planPresets.ts`, used by `PlanMetaFields.tsx`.                                                                                                                                       |
| Manual "Log check-in"                                       | `SPEC.md` §3.6 said deferred; this file said v1 fallback  | **Wanted, not built; later deferred (owner, 2026-12-15 — see the manual check-in row below).**                                                                                                                      |
| Gap-closure tasks                                           | Milestone 7 (my first guess)                              | **Own tasks now** — rule breaks are fixed in the cleanup task, not Milestone 9.                                                                                                                                     |
| Playwright                                                  | configured                                                | Must be run before each task is called done. CI moves to Milestone 9.                                                                                                                                               |
| TanStack Query hooks                                        | explicit return types required                            | **Inferred return types allowed** for `useQuery`/`useMutation` wrappers.                                                                                                                                            |
| `docs/design-system/`                                       | planned six markdown files                                | **Dropped.** Tokens live in `src/styles/globals.css`; SPEC §6 is the reference.                                                                                                                                     |
| `README.md` / `ENGINEERING_NOTES.md`                        | not in the repo                                           | **Added** (2026-12-02) as living documents; both carry a "Document status" block and are synced by the `AGENTS.md` §6.1 impact check.                                                                               |
| `PROJECT_CONTEXT.md`                                        | never in the repo                                         | **Now lives in the repo root** as a living file.                                                                                                                                                                    |
| `SPEC.md` and `AGENTS.md`                                   | not reviewed in my first reply                            | Reviewed and edited. See section 6.                                                                                                                                                                                 |
| Milestone 9                                                 | one undifferentiated pass                                 | **Split into 9.1–9.9** (activity log → search → architecture → performance → UI polish → accessibility → test infra → CI → release), each with its own RADIO and approval.                                          |
| Order before Milestone 8                                    | T3 → T4                                                   | **T1d → T2b → A11y fixes → T1c → T1b → T4 → C2 → T3 → T5 → cleanup commit**, then Milestone 8.                                                                                                                      |
| T2 completeness                                             | "all unsafe casts removed"                                | **Not fully clean:** 1 `any` (`CardioContentForm`), 3 Recharts `as` casts (`MeasurementsSection`), 3 duplicated constants/helpers and `setup.test.tsx` remain. Fixed in the new **T2b**.                            |
| Template-edit notice                                        | listed as a T5 edge case                                  | **Already exists** in `EditPlanDialog` and `AssignPlanDialog`; removed from T5.                                                                                                                                     |
| Toast generation                                            | seeding only                                              | **T1b (done 2026-12-14):** `syncCoachNotifications(coachId)` in the app shell, once per app open; creates both toast types; duplicates matched by `toastIssueKey`; only active assigned plans raise `plan_overdue`. |
| Manual check-in (T3) questions                              | parked for T3 kickoff                                     | **Closed 2026-12-08:** one actual or a note; block future and pre-start dates, allow same-day repeats; a plan with no items stays selectable and disables submit.                                                   |
| Improvements                                                | measured loosely                                          | **Every improvement claim needs a measured before/after** in `ENGINEERING_NOTES.md` (what, number, tool, date, commit). Never estimate.                                                                             |
| Accessibility automation                                    | "automated checks in M9"                                  | **9.6:** semantic HTML audit first, then `@axe-core/playwright` on every route in light and dark mode; manual keyboard and screen-reader checks stay.                                                               |
| Accessibility fixes                                         | unscheduled                                               | **New task "A11y fixes" after T2b:** three contrast tokens, heading order on three pages, Notifications card label; Lighthouse before/after recorded. Real lists and the PhotoDropzone button go to 9.6.            |
| Accessibility contrast tokens                               | Three failing pairs; no text-only variants                | **Fixed 2026-12-11:** light `--success` darkened; new `--accent-text` and `--destructive-text` tokens; all 16 route/theme Lighthouse runs at 1.00.                                                                  |
| Merged feature branches                                     | delete after approval                                     | **Keep them.** No branch deletion step; tags also stay.                                                                                                                                                             |
| Measurement tool for 9.4                                    | `chrome-devtools-mcp` + Playwright                        | **Playwright now**, against the production build. `chrome-devtools-mcp` is installed later only if interactive traces are needed.                                                                                   |
| Compliance (C2)                                             | one adherence number                                      | **Done 2026-12-15:** two numbers per plan type (adherence and cadence) in `SPEC.md` §3.8; positive-change adherence and rest/free-day cadence rules deferred.                                                       |
| Positive changes in adherence                               | counted as `changed`                                      | **Deferred to a future version (owner, 2026-12-15):** an improvement over the plan should count as adherent, but "positive" depends on plan type/goal. Documented in `SPEC.md` §3.8 and the Deferred list.          |
| Rest/free days in cadence                                   | every due period expected                                 | **Deferred to a future version (owner, 2026-12-15):** workout rest days and optional cardio/nutrition free days must not count as missed cadence; documented in `SPEC.md` §3.8 and the Deferred list.               |
| Clients-list search                                         | name, phone, email, tags, plan titles, activity log text  | **Name, phone, email only**, plus tag chips. Intake/coach notes and plan/activity text move to global search. `SPEC.md` §3.2.                                                                                       |
| Global search                                               | clients, plans, activity text                             | **Clients, plans, offers, notifications, check-ins, activity, fixed pages list.** `SPEC.md` §3.9.                                                                                                                   |
| Manual check-in (T3)                                        | Next task after C2, wanted                                | **Deferred (owner, 2026-12-15).** It only helps a client who refuses the client app, which is a Release 2 concern. The Option A design and validation rules stay as reference.                                      |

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
  - Check-ins: that client's history and review modal. Manual "Log check-in" is deferred (owner, 2026-12-15).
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

Computed, never stored. Per plan type (never blended) for week, month, 90 days. **Two numbers per type (C2, done 2026-12-15):** **adherence** (`as_planned` items ÷ logged items in the window) and **cadence** (distinct due periods with at least one check-in ÷ periods due, where due periods come from the plan's frequency and `createdAt` start date — local calendar days / Monday-start ISO weeks / calendar months, clipped to the window and plan start). Windows are local calendar days including today (7 / 30 / 90). A window with no logged items or no due periods renders `—`, never a misleading 0% or 100%.

- **Deferred rules (owner, 2026-12-15):**
  - **Positive changes count as adherence:** a changed item that improves on the plan should count as adherent, and a non-positive change stays non-adherent. Deferred because "positive" depends on plan type/goal (more protein is good, more calories is bad on a deficit) and workout logs have no target weight. C2 counts only `as_planned`.
  - **Rest days and free days do not break cadence:** workout rest days, and cardio/nutrition free days (zero, one or two as a plan may allow later), must not count as missed periods. Deferred; v1 expects every due period.

### 3.5 Subscriptions (mocked, no real payments)

- The coach's own tier (starter, pro, elite).
- The client's package with an expiry date, optionally linked to an offer (`subscriptionOfferId`, `subscriptionOfferTitle`).
- Offer title is copied onto the package as an audit trail.

### 3.6 Toasts and Notifications page

- Types in v1: `plan_overdue`, `package_expired`. (`version_cap_reached` is deferred with plan versioning.)
- One message per issue, with a dynamically computed elapsed time ("expired 3 days ago"). Every toast also appears on the Notifications page immediately. Dismissing only stops the popup. Max 5 visible, overflow queues. Coach-facing only.
- Notifications page has OR filter chips.
- **Runtime generation (T1b, done 2026-12-14):** `syncCoachNotifications(coachId)` runs in the app shell once per app open (not only on Home), through `useSyncCoachNotifications` in the root layout. It calls the unchanged `checkAndArchiveExpiredPackages`, then creates `package_expired` for each newly archived client and `plan_overdue` for each **active** assigned plan (`isActive: true`, `clientId: null` excluded) past its checkpoint date. An inactive/replaced plan never raises a toast (owner decision, 2026-12-14). Home no longer runs the sweep.
  - **Temporary risk closed (T4, 2026-12-15):** `updatePlan` no longer touches `isActive`, so editing a replaced plan can no longer leave two live plans of one type. Only `assignPlanToClient` makes a plan live, deactivating siblings of the same client and type; templates stay inactive; deleting the active plan promotes nothing. A regression test proves that editing an overdue inactive plan raises no `plan_overdue` toast.
- **Duplicates:** match on type + client + plan type + trigger date through the `toastIssueKey` helper. No schema change; v2 maps the tuple to a unique constraint.
- Separate from these, `actionToastStore` handles short action feedback (non-dismissible, auto-dismiss). Do not mix the two.

### 3.7 Check-in architecture

- v1 mocks fixture data **as if a client app exists**. The coach reviews what the client did against what was assigned. Coach manual entry is the fallback path.
- Each plan defines named items (exercises or meals). A check-in reports per item `as_planned` or `changed`, with actuals and a timestamp for changed items.
- `CheckIn` has `source: 'client_submitted' | 'coach_manual'`, `reviewed`, `reviewedAt?`.
- Daily = verify the client logged correctly and fix problems. Weekly = confirm the last 7 days were on plan and the client is ready for next week. Monthly = confirm the progress goal was hit.
- **`/check-ins` page:** review inbox of **client cards**, with status filter (All / Submitted / Reviewed), changed-item count, review modal, bulk "mark client check-ins reviewed". Manual "Log check-in" is deferred (owner, 2026-12-15).
- **Review modal:** diff view grouped by plan type, collapsed/expanded, with a "vs plan / vs previous" toggle and a coach note per item. The diff is computed, not stored.
- **Client Page Check-ins tab:** that client's history grouped per plan. The "Log check-in" action and plan picker are deferred with the manual entry design.
- **Owner decision (2026-12-15): manual entry is deferred.** It only helps a client who refuses the client app, which is a Release 2 concern. No code is built in v1. The Option A design (one plan-driven shared form in a modal, one shared component for both entry points), the `coach_manual` `reviewed: true` + `reviewedAt: now` rule, and the three validation rules stay here as the reference for the future task. `logCheckIn` stays in the contract and has no UI.
- **T3 validation rules (closed 2026-12-08, kept for the future task):** (1) a `changed` item is valid with at least one actual value **or** a non-empty note; (2) block future dates and dates before the client's start date, and allow a second check-in for the same plan on the same date; (3) a plan with no items stays selectable, shows a message and disables submit.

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

| Item                                                                                       | Planned for                                                                                                          |
| ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| Plan version history (`PlanVersion`, version UI)                                           | After v1 (deferred, not cancelled)                                                                                   |
| Version cap (3 per type per client) + `version_cap_reached` toast                          | After v1 (deferred)                                                                                                  |
| Per-type template-count cap in Plan Builder (tier gating)                                  | After v1, with real tiers                                                                                            |
| Manual drag-and-drop client ordering (`sortOrder`, `reorderClients`)                       | After v1                                                                                                             |
| Supabase Auth, login/signup, protected routes                                              | Release 2, with the Supabase backend (owner confirmed)                                                               |
| Client-visible notes (`noteVisibleToClient` in use)                                        | Release 2                                                                                                            |
| CI pipeline (lint, types, unit, E2E on every push)                                         | Last milestone, with performance work                                                                                |
| Automated accessibility tests (axe on every route, light + dark)                           | Milestone 9.6                                                                                                        |
| Positive changes counted as adherence (workout/cardio/nutrition rules)                     | After v1; documented in `SPEC.md` §3.8                                                                               |
| Rest/free days excluded from cadence (workout rest days; cardio/nutrition free days)       | After v1; documented in `SPEC.md` §3.8                                                                               |
| Manual coach check-in entry (`logCheckIn` UI)                                              | Deferred 2026-12-15; only needed when a client refuses the client app (Release 2). Design in §3.7 and `SPEC.md` §3.6 |
| Web API feedback (toast/notification audio cues, maybe vibration or browser notifications) | Not scheduled. If built: a Settings preference, never the only feedback, no surprise sound, user can turn it off.    |

**Nothing version-related is built in v1:** v1 edits plans in place, and the toast type stays limited to `plan_overdue` and `package_expired`.

Because v1 has no login, `getCurrentCoach()` returns the mocked coach. Tradeoff: the portfolio demo shows no auth flow, and the E2E practice on auth moves to v2.

### 3.13 Design system

Black-and-white minimal (shadcn/Vercel style) through CSS variables (`--background`, `--foreground`, `--surface`, `--border`, `--muted`, `--accent`, `--accent-foreground`), dark mode through `.dark`, Montserrat headings, Cabin body, scale 12/14/16/20/24/32, weights regular/medium/semibold, 4px spacing, lucide icons 1.5px stroke 20px, flat elevation (`shadow-sm` hover, `shadow-md` modals), glassmorphism only on modals, toast host and sidebar, full interaction states, desaturated semantic colors. If an orange (#FF7A00) filled button is ever used, it needs dark text. `SegmentedControl` is the shared pattern for filters and pickers (client status, check-in status, plan type, compliance period, time unit, Client Page tabs).

## 4. Roadmap

| #   | Milestone                              | Status                                      |
| --- | -------------------------------------- | ------------------------------------------- |
| 0   | Setup                                  | Done                                        |
| 1   | Data layer                             | Done                                        |
| 2   | App shell and navigation               | Done (auth deferred)                        |
| 3   | Clients module                         | Done                                        |
| 4   | Plan Builder and plans                 | Done (in-place edit)                        |
| 5   | Check-ins inbox and logs               | Done; manual entry is deferred (2026-12-15) |
| 6   | Progress and compliance                | Done                                        |
| 7   | Subscriptions, toasts, notifications   | **Done** (T1 closed 2026-12-04)             |
| 8   | Settings and coach profile             | Not started                                 |
| 9   | Polish, accessibility, performance, CI | Not started                                 |

**Current order (2026-12-09):**

1. **T1 - Finish Milestone 7** - **Done 2026-12-04.** E2E 8/8, compliance invalidation in the three plan mutations, relative checkpoint dates, subscriptions and notifications covered at the browser level.
2. **T2 - Rule-compliance cleanup** - **Done 2026-12-05, not fully clean.** Custom tags moved into the data layer (`tagStore` deleted), self-hosted Montserrat/Cabin, arbitrary values replaced with tokens and component classes, most unsafe casts removed, the fixture seed and eight oversized files split, dead files and unused dependencies removed. One `any` and three Recharts casts remain — fixed in T2b.
3. **T1d — T1 leftovers** — toast close calls `dismissToast`, delete the unused `useToastStore`; Home skips the sweep invalidation when nothing was archived; component tests for the tag dialog, the progress add dialogs and the plan content forms; E2E moves into the pre-push Husky hook. The `/settings` E2E waits for Milestone 8.
4. **T2b — Finish the T2 leftovers** — `unknown` instead of the remaining `any` in `CardioContentForm`, remove the 3 Recharts `as` casts in `MeasurementsSection`, move `PLAN_TYPE_LABELS` (×3), `formatSigned` (×2) and `startOfToday` (×2) into shared modules, delete `tests/unit/setup.test.tsx`.
5. **A11y fixes — Measured accessibility failures** — fix the three contrast tokens (light success badge 3.7:1, dark accent links 3.31–3.64:1, dark destructive buttons 3.72:1), add an `h2` section heading to Plan Builder, Check-ins and Subscriptions (`h1 → h2 → h3`), and make the Notifications card `aria-label` contain the visible text (WCAG 2.5.3). Lighthouse runs before and after on every route in both themes, and both numbers are recorded in `ENGINEERING_NOTES.md`. **Done 2026-12-11:** light `--success` `145 35% 40%` → `145 45% 32%`; new text-only tokens `--accent-text` and `--destructive-text` (background tokens unchanged); all 16 runs score 1.00; unit 316/316, E2E 10/10.
6. **T1c - Technical errors** - **Done 2026-12-14.** Top-level `ErrorBoundary` around the shell (resets on pathname change), `RouteError` as the router's `defaultErrorComponent` for failing pages, `NotFound` on the root route, and a global Query/Mutation `onError` that pushes one deduplicated error action toast. A failed query toasts only when it has no cached data; a mutation always does. Business outcomes stay typed results.
7. **T1b — Runtime toasts** — **Done 2026-12-14.** `syncCoachNotifications` runs in the app shell once per app open; creates `package_expired` when the sweep archives a client and `plan_overdue` from the checkpoint date of an active assigned plan, one per issue, duplicates skipped by `toastIssueKey`. Home no longer runs the sweep.
8. **T4 — One active plan per client and type** — **Done 2026-12-15.** `updatePlan` no longer sets `isActive = true`; editing never changes activation, only assignment makes a plan live (deactivating same-type siblings), templates stay inactive, and deleting the active plan promotes nothing. The T1b temporary risk (one `plan_overdue` toast per live plan after editing a replaced plan) is closed. 2 commits `225494a` + `769570a` on `feature/t4-one-active-plan-per-type`.
9. **C2 — Compliance, two numbers** — **Done 2026-12-15.** `getComplianceRate` returns `{ adherence, cadence }`; one compliance card per plan type shows both labelled numbers with the shared period selector; zero denominators render `—`; local calendar-day windows and period keys derived from the plan frequency and `createdAt`. Strict TDD. Positive-change adherence and rest/free-day cadence rules deferred and recorded in §3.4, §3.12 and `SPEC.md` §3.8.
10. **T3 — Manual check-in entry** — **deferred 2026-12-15 (owner).** It only helps a client who refuses the client app, which is a Release 2 concern. The Option A design and validation rules stay in §3.7 as reference.
11. **T5 — Edge cases** — **Done 2026-12-15.** The clients list clamps to the last existing page after archiving; the check-in streak compares local calendar days, so a daylight-saving day no longer breaks it (strict TDD: the test failed first); nutrition calories and macros are whole numbers, so the meal-sum check is exact; a deleted plan no longer hides its check-ins — they stay in the inbox and the Client Page tab, marked `(deleted)`, with the changed count read from the log entries. The template-edit notice already existed and was not part of T5.
12. **Cleanup commit** — **done 2026-12-16.** `readme-setup.md` deleted; every finding was fixed or carried a roadmap pointer, and the findings checklist lives in section 9 of this file. (`REPO_STATE_FOLLOWUP.md` never existed.) By owner decision, the commit went **directly to `develop`** as a one-off exception to the feature-branch rule (AGENTS.md §5) — the owner explicitly requested it; the feature-branch rule itself is unchanged.
13. **Milestone 8** — Settings and coach profile. **Next task.**
14. **Milestone 9** — split into 9.1–9.9 (activity log → search → architecture → performance → UI polish → accessibility → test infra → CI → release).

**Milestone 8 is unblocked.** T5 is done and T3 is deferred (T1d, T2b, A11y fixes, T1c, T1b, T4 and C2 are done). Sync docs stay in the working tree and the whole batch is committed and pushed together.

**Measurement rule (owner-confirmed 2026-12-08).** Every task that claims an improvement records a measured before/after in `ENGINEERING_NOTES.md`: what, number, tool, date, commit. Never estimate. Per task: A11y fixes runs Lighthouse on all 8 routes in light and dark mode before and after; 9.3 import cycles (target 0); 9.4 JS/CSS/font bytes per route and LCP/CLS/INP on Home and Clients; 9.5 class strings over 20 tokens; 9.6 axe violations per route and theme, contrast failures, keyboard pass/fail; 9.7 coverage percentages and test counts; 9.8 pipeline duration.

Milestone 9 also holds: CI (lint, types, unit, E2E on every push), performance work (route code-splitting, **resource hints** — `preload` scoped to the two Latin woff2 files with `crossorigin`, `modulepreload` for critical route chunks, no third-party `preconnect`; measured budgets for initial JS/CSS/font bytes and LCP/CLS/INP on Home and Clients, measured with **Playwright + CDP** against the **production build**; `chrome-devtools-mcp` is installed later only if interactive traces are needed), the **9.6 accessibility plan** (semantic HTML audit first, then `@axe-core/playwright` running axe on every route in light and dark mode and failing on serious/critical violations; real `ul`/`li` lists for the three card grids; a native `<button>`/`<label>` instead of the `PhotoDropzone` `role="button"` `div`; manual keyboard and screen-reader checks stay), consistent empty states (text only), **a styling/animation/UX-practices improvement pass** (Framer Motion `LazyMotion` entrances, hover/press/focus polish, glassmorphism only where specified, spacing and typography consistency, plus a documented checklist of the UX practices applied), WebAssembly or strict-TDD experiments if a task has a real case.

## 5. Quality gate (every task)

Run `oxlint`, `prettier --check .`, `tsc -b --noEmit`, `vitest run` and `playwright test`, and **always report all five in a table with counts**, even when everything passes. If an E2E test fails: stop, report the test name and cause, say whether the current changes caused it, propose a fix, and do not commit or start new work until the owner decides. Never call a task done with a failing E2E test. E2E locators must be unambiguous — scope them to a landmark such as the sidebar nav.

Baseline on 2026-12-08 (after T2, before T1d): oxlint 0 warnings; Prettier clean; `tsc -b --noEmit` 0 errors; Vitest **295 passed in 35 files**; Playwright **8 passed** (`appShell`, `clientsPage`, `planBuilder`, `subscriptions`, `notifications`). Build: one 1,201.49 kB chunk (353.22 kB gzip) plus a 60.07 kB stylesheet (10.17 kB gzip); fonts are emitted as self-hosted woff2 files and only the Latin subset is fetched. `pnpm-lock.yaml` is excluded from Prettier via a new `.prettierignore`.

**Documentation sync (added 2026-12-02).** Every task also runs the impact check in `AGENTS.md` §6.1 and updates `README.md` / `ENGINEERING_NOTES.md` when the change is listed there, including the "Document status" block in both files. If nothing documented changed, the report says "no docs impact". A task is not complete while either document contains a claim that is no longer true. This exists because the first documentation audit went stale: Phase 5 findings were never written to the working file, and the status table kept saying "in progress" after the phase closed.

**Sync-doc commit timing (added 2026-12-04).** `README.md`, `ENGINEERING_NOTES.md` and `REPO_STATE.md` are refreshed in place but stay **uncommitted in the working tree** across tasks; they are committed once, with the batch they belong to, right before that batch is pushed. No separate `docs:` commit after each task.

**Tailwind arbitrary-value check (owner-confirmed 2026-12-08).** Add a small targeted script (no new dependency) to the pre-push hook that fails when a `className` contains an arbitrary value (`[...]`). `src/components/ui/` is exempt because shadcn keeps its upstream classes. `pnpm lint:tailwind` stays as a supplementary check. This is **not** a sixth gate. The 2 `cssConflict` warnings at `src/styles/globals.css:256` are false positives; proposal: document them and give the script a small allow-list rather than disabling the rule.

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

Closed since the last sync: plan version history (deferred, not cancelled), manual check-in form (Option A, `reviewed: true` — design closed, the task itself was later deferred on 2026-12-15), fonts (self-hosted fontsource variable packages, Latin subset — no Google Fonts CDN request), activity-log events (listed in section 3.8), toast stack (`max-h-96 overflow-y-auto`, 5 visible), `isActive` sibling rule (Option 2).

T2 decisions (2026-12-05): custom tags live in the fixture database and are read through `clientKeys.tags(coachId)` (no separate store or key); `tw-animate-css` is kept because the shadcn dialog/alert-dialog/popover/select primitives depend on its animation classes; `framer-motion` stays declared for the Milestone 9 animation pass; the fixture seed is split into per-entity modules behind the unchanged `seedDatabase()` entry point; `src/routeTree.gen.ts` is excluded from lint instead of being edited; `.prettierignore` excludes the lockfile.

Decisions (2026-12-08): Milestone 9 is split into 9.1–9.9 in the order activity log → global search → architecture → performance → UI polish → accessibility → test infrastructure → CI → release, each needing its own RADIO and approval. The order before Milestone 8 is T1d → T2b → T1c → T1b → T4 → C2 → T3 → T5 → cleanup commit. C2 and the T5 DST-streak fix are strict-TDD candidates (flag at kickoff, never default). Compliance gets two numbers (adherence + cadence). Clients-list search narrows to name/phone/email; intake notes move to global search. Global search covers clients, plans, offers, notifications, check-ins, activity and a fixed pages list. `framer-motion` stays; `@supabase/supabase-js` returns in v2.

Decisions (2026-12-08, second batch): **T2 was not fully clean**, so **T2b** was added after T1d. **Toast sync:** one `syncCoachNotifications(coachId)` in the app shell, once per app open, creating both toast types. **Toast duplicates:** match on type + client + plan type + trigger date through `toastIssueKey`; no schema change. **Template-edit notice:** already in `EditPlanDialog` and `AssignPlanDialog`, so it leaves T5; no extra notice is planned. **T3 validation:** closed as recorded in section 3.7. **Tailwind arbitrary values:** a targeted script in pre-push, `src/components/ui/` exempt, `lint:tailwind` supplementary, not a sixth gate. **Cleanup commit:** a finding is covered when fixed or given a roadmap pointer; the findings checklist moves here first; `readme-setup.md` is deleted at the cleanup commit; partial query error states go to 9.5. **Improvements:** every claim needs a measured before/after in `ENGINEERING_NOTES.md`. **Accessibility:** 9.6 runs axe on every route in light and dark mode after a semantic HTML audit, and keeps manual keyboard and screen-reader checks.

Decisions (2026-12-09, third batch — the owner's answers to Q6–Q8): **Merged feature branches are kept.** The earlier deletion decision is withdrawn; there is no branch-deletion step. **A11y fixes is a new task**, placed right after T2b and before T1c. It fixes the three contrast tokens (light success badge, dark accent links, dark destructive buttons), the heading order on Plan Builder, Check-ins and Subscriptions, and the Notifications card label; Lighthouse runs before and after and both numbers are recorded in `ENGINEERING_NOTES.md`. **9.6 keeps the structural work:** real `ul`/`li` lists for the three card grids and a native button or label for `PhotoDropzone`. **9.4 measures with Playwright now**, against the production build; `chrome-devtools-mcp` is installed later only if 9.4 needs interactive traces. **Order:** T1d → T2b → A11y fixes → T1c → T1b → T4 → C2 → T3 → T5 → cleanup commit → Milestone 8.

Decisions (2026-12-09, fourth batch — T1d review): **The toast X stays visual-only.** Closing a popup hides it for the session (`hiddenIds`) and must not persist `dismissed`; the first T1d build that persisted it was rejected and reverted. **"Don't show again" is the only dismissing control on a popup**; the Notifications card keeps its own dismiss control. Both persist `dismissed: true`, and the card always stays on the Notifications page. **`MAX_VISIBLE_TOASTS` is not a separate module** — it lives in `ToastHost.tsx`. **A popup dismissal must update an open Notifications page immediately**, without navigating away and back; because the fixture layer shares object references with the query cache, the Notifications query sets `structuralSharing: false` (one extra render of a six-item list), and returning copies in 9.3 will replace that workaround. **The asymmetry is intended:** dismissing from a card also removes its popup (dismissed means "never pop up again"), while closing a popup changes nothing.

Decisions (2026-12-11 — A11y fixes): **Two new text-only tokens.** `--accent-text` and `--destructive-text` were added because lightening the background tokens in dark mode would have broken white text on `bg-accent` and `bg-destructive` (about 3.5:1 and 2.6:1). The background token `--accent` stays unchanged. **Dark `--destructive` moved from `4 60% 55%` to `4 60% 50%`**, because the sidebar notification badge and filled destructive buttons render white on it and 55% lightness only reaches 4.22:1; the darker value reaches 4.90:1 and affects only filled destructive surfaces. **`--destructive-foreground` now exists** (`0 0% 100%` in both themes); before it was referenced by `Sidebar.tsx` and `ConfirmDeleteDialog.tsx` but never defined, so the badge inherited the muted grey (1.07:1). **Measurement method:** Lighthouse 13.8.0 driving the Playwright Chromium through CDP against the Vite dev server at a 1350×940 desktop viewport (the earlier 2026-12-08 run used a narrow viewport and never rendered the sidebar), theme set through `localStorage['ares-theme']`, before and after on all 8 routes in both themes; all 16 runs score 1.00 after the fix. The Lighthouse packages live in a temp folder and are not dependencies of the app.

Decisions (2026-12-14 — T1c): **Global failures use a distinct error toast, not a modal.** The action toast gained `variant: 'success' | 'error'` (default `success`, so existing call sites are unchanged); error toasts use destructive styling, `role="alert"`, 6 seconds, and are deduplicated by message. A failed query toasts only when it has no cached data to keep showing; a failed mutation always toasts. **Two error layers:** the router's `defaultErrorComponent` (`RouteError`) keeps the sidebar usable when only a page fails, while a custom `ErrorBoundary` wraps the shell, catches shell crashes, and resets when the pathname changes. Unknown URLs render `NotFound` from the root route. **Focus:** `PageContainer` gained an optional `focusOnMount` so the error and not-found headings receive focus; the page itself is not `role="alert"`, because a full error screen is not a transient announcement.

Decisions (2026-12-14 — T1b): **Only active assigned plans raise a `plan_overdue` toast** (`isActive: true`, `clientId !== null`). A replaced/inactive plan never raises a toast, so the coach can always clear the issue by acting on the plan; plans of archived clients still count. **One invalidation set:** `useSyncCoachNotifications` invalidates `toastKeys`, `clientKeys` and `subscriptionKeys` (the sweep mutates packages and clients, never plans); `searchKeys` waits for 9.2, like the existing toast hooks. **No empty-result early return:** the old `if (archivedClients.length === 0) return` guard is deliberately not carried over, because `syncCoachNotifications` returns `void` and, more importantly, a `plan_overdue` toast can be created when the sweep archived nothing — an early return would skip the invalidation exactly then. **The Home sweep is removed:** the old `useCheckAndArchiveExpiredPackages` hook is deleted and the T1d empty-result optimisation is superseded. **Accepted side effect:** on the first load of any route, the seeded expired package of Karim Nour (client-4) is archived, so the seeded "package expired" toast now matches reality and the active client count drops from 6 to 5. The fixtures are unchanged. **Known temporary risk (closed 2026-12-15):** until T4 fixed `updatePlan` (`isActive = true`), editing a replaced plan could leave two live plans of one type, and T1b would then create one `plan_overdue` toast per overdue plan. Accepted because T4 was the next task; T4 has now landed and the risk is closed.

Decisions (2026-12-15 — T4): **The rule is enforced exactly as decided on 2026-11-30 (Option 2), with no contract change.** `updatePlan` simply stopped assigning `isActive = true`; the signature and result type are unchanged, and `SPEC.md` §3.5/§4.2 already described the correct behaviour, so only the roadmap entries needed updating. `assignPlanToClient` already deactivated same-type siblings and `deletePlan` already promoted nothing, so no other data function changed. **No UI or hook changes were needed** — the dialog copy, plan-card badges and `useUpdatePlan` invalidations were already correct once the rule holds. **Tests replaced the assertion that locked in the bug:** three tests (active plan stays active, inactive plan stays inactive, template stays inactive) plus one `toasts.test.ts` regression test proving that editing an overdue inactive plan creates no `plan_overdue` toast; all three were verified red against the pre-fix code before the fix was restored. **No new E2E** — T4 changes no route or flow; the visible badge is data-driven and the existing 13 specs stayed green. **Owner flow note:** the T4 branch was created and both commits were made locally; the owner explicitly asked for no merge and no push until he says so.

Decisions (2026-12-15 — T3 deferred): **Manual check-in entry is deferred to a future version.** The owner judged it a waste of coach time when the client refuses the app, and because the app ships to clients in Release 2, the fallback can wait. **No code was built.** The Option A design, the shared-form decision, the `coach_manual` `reviewed: true` rule and the three validation rules stay recorded in §3.7 and `SPEC.md` §3.6 as the reference for the future task. The order becomes T5 → cleanup commit → Milestone 8. The 2026-12-15 C2 decisions below are unchanged.

Decisions (2026-12-15 — T5): **Four small fixes, no schema change.** (1) The clients list clamps to the last existing page after archiving instead of showing an empty page. (2) The check-in streak compares local calendar day numbers, so a 23- or 25-hour daylight-saving day neither breaks nor extends it; strict TDD was used and the new test failed before the fix. (3) Nutrition calories and macros are **whole numbers**, the owner's choice over a floating-point tolerance: rejecting decimals keeps the existing strict meal-sum check exact and stops an error message from showing `0.30000000000000004`. `targetWater` stays decimal. (4) Deleting a plan no longer hides its check-ins: `getAllCheckIns` is scoped by the coach's clients instead of plan ids, and orphan check-ins render inside their plan-type group with the type taken from the log, marked `(deleted)` as the owner asked, with no deltas and a changed count read from the entries marked `changed`. **Four commits, one per edge case.** No new E2E: T5 adds no route or flow, and the existing 13 specs stay green.

Decisions (2026-12-15 — C2): **Build C2 per SPEC with two metrics.** `getComplianceRate` now returns `{ adherence, cadence }`; adherence stays `as_planned` items ÷ logged items and cadence is distinct due periods with at least one check-in ÷ due periods. Due periods use the plan's `checkInFrequency` and `createdAt` as the assignment/start date, local calendar keys (day / Monday-start week / month), clipped to the window and plan start; the current in-progress period counts as due. Windows are local calendar days including today (7 / 30 / 90), not exact rolling timestamps. **Two rules deferred to a future version at the owner's request (2026-12-15):** (1) a changed item that is an improvement should count as adherence, not just `as_planned`; deferred because "positive" depends on the plan type/goal and workout logs have no target weight. (2) Rest days (workout) and optional free days (cardio/nutrition, future) must not count as missed cadence periods; deferred, v1 expects every due period. Both are recorded in `SPEC.md` §3.8, the Deferred list, this file's §3.12, `README.md` and `ENGINEERING_NOTES.md`. **Strict TDD:** period helper tests, data tests and card tests were written first and seen failing before the implementation. No schema change; no new dependency.

Decisions (2026-12-16 — cleanup commit): **`readme-setup.md` deleted.** Every finding was fixed or carried a roadmap pointer (section 9), so the cleanup commit ran. **One-off exception, owner-instructed:** the owner explicitly directed the commit to go straight to `develop` with a direct push, without a feature branch and without the usual merge-approval pause. This is recorded here as a one-off, not a rule change — the feature-branch, push-before-merge and review-before-push gates in `AGENTS.md` §5 stay in force for every later task. The six living docs were updated in the same change.

One scope note from T1: `ENGINEERING_NOTES.md` had listed the missing Error Boundary under T1, but the approved T1 plan did not include it. It was carried under T1c and shipped on 2026-12-14.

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

## 9. `readme-setup.md` findings checklist (moved 2026-12-08)

Copied here so `readme-setup.md` can be deleted at the cleanup commit. A finding counts as covered when it is fixed or has a roadmap pointer.

| ID     | Finding                                                                                      | Status / pointer                                                                                    |
| ------ | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| C1     | `updatePlan` sets `isActive = true`                                                          | **T4**                                                                                              |
| C2     | Compliance has adherence only, no cadence                                                    | Fixed in **C2** (2026-12-15); positive-change and rest-day rules deferred                           |
| C3     | Plan mutations do not invalidate compliance                                                  | Fixed in **T1**                                                                                     |
| C4     | `tagStore` holds domain data                                                                 | Fixed in **T2**                                                                                     |
| C5     | No Error Boundary or route `errorComponent`                                                  | Fixed in **T1c**                                                                                    |
| C6     | Live store objects cross the query seam                                                      | **9.3** (return copies)                                                                             |
| C7     | `coaches[0]` hardcoded instead of `getCurrentCoach()`                                        | **9.3** (centralise identity)                                                                       |
| C8     | No runtime `plan_overdue` / `package_expired` toasts                                         | **T1b**                                                                                             |
| E2E-1  | `appShell` strict-mode navigation                                                            | Fixed in **T1**                                                                                     |
| E2E-2  | `clientsPage` toast overlay blocked actions                                                  | Fixed in **T1**                                                                                     |
| E2E-3  | `planBuilder` toast overlay blocked actions                                                  | Fixed in **T1**                                                                                     |
| A1     | Feature dependency cycles                                                                    | **9.3**                                                                                             |
| A2     | `settings` is the app-wide coach provider                                                    | **9.3** (centralise the coach lookup)                                                               |
| A3     | `Plan` is not a discriminated union                                                          | **v2 schema**                                                                                       |
| A4     | `noUncheckedIndexedAccess` off                                                               | **9.3**                                                                                             |
| A5     | `checkInDiff` barrel file                                                                    | Fixed in **T2**                                                                                     |
| A6     | `resetDatabase()` mutates the same object                                                    | Keep (test-only); documented in `ENGINEERING_NOTES.md` §3.4                                         |
| P1     | One 1.20 MB bundle, all routes eager                                                         | **9.4**                                                                                             |
| P2     | Home invalidates three namespaces on every mount                                             | **T1d**                                                                                             |
| P3     | Client list fetches every row                                                                | **v2** real backend (documented trade-off at fixture scale)                                         |
| P4     | No premature memoisation                                                                     | Keep as-is                                                                                          |
| P5     | Lazy-load five routes                                                                        | **9.4**                                                                                             |
| S1     | No auth in v1                                                                                | **Release 2** (documented limitation)                                                               |
| S2     | No mutation `onError`                                                                        | Fixed in **T1c** (global Query/Mutation error toast)                                                |
| S3     | Partial `isError` coverage (16 sites / 10 files)                                             | **9.5**                                                                                             |
| S4     | Clean security baseline                                                                      | Verified, no action                                                                                 |
| S5     | Client route hardening (UUID + ownership)                                                    | Already implemented                                                                                 |
| S6     | Unused dependencies                                                                          | Fixed in **T2**                                                                                     |
| Q1     | Four files over 150–200 lines                                                                | Fixed in **T2**                                                                                     |
| Q2     | `PLAN_TYPE_LABELS`, `formatSigned`, `startOfToday` duplicated                                | **T2b**                                                                                             |
| Q3     | `any` in form generics                                                                       | **T2b** (1 remaining: `CardioContentForm`)                                                          |
| Q4     | Recharts `as` casts                                                                          | **T2b** (3 remaining: `MeasurementsSection`)                                                        |
| Q5     | Two toast visibility mechanisms                                                              | **T1d**                                                                                             |
| Q6     | Dead files                                                                                   | Fixed in **T2**                                                                                     |
| Q7     | Console/debug leftovers                                                                      | Verified clean                                                                                      |
| T-1    | 255 of 258 tests passing (2026-12-02)                                                        | Superseded: **295 of 295** on 2026-12-08                                                            |
| T-2    | Strong integration harness                                                                   | Verified, keep                                                                                      |
| T-3    | Untested UI areas                                                                            | Subscriptions and Notifications done in **T1**; tag dialog, progress dialogs, plan forms in **T1d** |
| T-4    | No E2E for M7 routes                                                                         | Subscriptions and Notifications done in **T1**; `/settings` waits for **Milestone 8**               |
| T-5    | Test locks in the `updatePlan` bug                                                           | **T4**                                                                                              |
| T-6    | No coverage tool                                                                             | **9.7**                                                                                             |
| T-7    | No automated a11y tests                                                                      | **9.6** (axe spec); the measured failures it would catch are fixed earlier in **A11y fixes**        |
| T-8    | `tests/unit/setup.test.tsx` tests the harness                                                | **T2b** (delete)                                                                                    |
| T-9    | Three tests hardcode `2026-12-01`                                                            | Fixed in **T1**                                                                                     |
| E1     | Pagination does not clamp after archiving                                                    | Fixed in **T5** (2026-12-15): the list clamps to the last existing page                             |
| E2     | DST streak break                                                                             | Fixed in **T5** (2026-12-15): the streak compares local calendar days; strict TDD                   |
| E3     | Decimal macro sums use strict `!==`                                                          | Fixed in **T5** (2026-12-15): calories and macros are whole numbers, so sums are exact              |
| E4     | Deleted-plan check-ins are skipped in the inbox                                              | Fixed in **T5** (2026-12-15): scoped by client, shown as `(deleted)` with no deltas                 |
| E5     | Compliance with zero check-ins renders "—"                                                   | Intentional, matches SPEC §3.8                                                                      |
| E6     | Streak counts back from the latest check-in                                                  | Matches SPEC §3.3                                                                                   |
| E7     | Empty states exist for clients and check-ins                                                 | Consistency pass **9.5**                                                                            |
| E8     | Client-list search also matches `intakeNotes`                                                | **9.2** (narrows to name/phone/email)                                                               |
| A11y-1 | Three contrast failures (light badge 3.7:1, dark links 3.31–3.64:1, dark destructive 3.72:1) | **A11y fixes** (Lighthouse before/after)                                                            |
| A11y-2 | `h1 → h3` heading skips on Plan Builder, Check-ins, Subscriptions                            | **A11y fixes** (add an `h2` section heading)                                                        |
| A11y-3 | Notifications card label-in-name mismatch (WCAG 2.5.3)                                       | **A11y fixes** (aria-label contains the visible text)                                               |
| A11y-4 | Card grids are `div` stacks; `PhotoDropzone` uses `role="button"` on a `div`                 | **9.6** (real lists, native button/label)                                                           |
