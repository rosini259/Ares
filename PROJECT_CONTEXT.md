# PROJECT_CONTEXT.md — Ares (Coach SaaS)

> Handoff file. Updated 2026-12-31 for the 9.8 CI workflow; synced with `REPO_STATE.md` (latest tag read `claude-sync-2026-12-29` → `6193992`, the 9.5b docs follow-up; `REPO_STATE.md` and `SPEC.md` hold the current details), the owner's decisions, and the code.
> **Authority order:** (1) the actual repo state, (2) `SPEC.md` for features, data shapes and architecture (it was kept current during implementation, so it is newer than the first version of this file), (3) this file for roadmap status, the sync log and the "Deferred" list, (4) `AGENTS.md` for code rules. If two of them disagree, ask the owner. Do not pick silently.
> To avoid drift, this file now keeps **decisions and deltas only**. Field-level definitions live in `SPEC.md`.
> **Rule for gaps:** an item that is missing in the code is _not cancelled_. It is either built later (see section 4) or listed as deferred (section 3.12). Nothing is removed from the product without the owner saying so.

---

## 0. What changed in this sync

Archived 2026-12-27 in [docs/archive/project-context-history.md](docs/archive/project-context-history.md).

## Decision index

One line per major decision, oldest first. **PC-h** / **SPEC-h** / **EN-h** = `docs/archive/project-context-history.md` / `spec-roadmap-history.md` / `engineering-notes-history.md` (L = line). Kept docs are in the repo root.

- **Baseline (v1 scope)** — Vite SPA, strict React/TS, TanStack Router/Query, Zustand UI-only, mocked direct data layer, auth deferred to Release 2. Kept: `SPEC.md` §1, §3.1, §5.
- **2026-11-30** — Plan `isActive` rule (Option 2): editing never changes `isActive`; only assignment makes a plan live. Kept: `SPEC.md` §3.5, §4.2.
- **2026-12-08** — One `syncCoachNotifications` per app open; duplicate key `toastIssueKey`. Kept: `SPEC.md` §3.11, §4.2.
- **2026-12-08** — Manual check-in validation rules (T3) kept for the deferred task. Kept: `SPEC.md` §3.6.
- **2026-12-09** — Merged feature branches kept; A11y fixes task; 9.4 measures with Playwright on the production build. Kept: `AGENTS.md` §5; PC-h L86.
- **2026-12-09** — Toast X is session-only; "Don't show again" is the only dismiss; card dismiss also removes popup. Kept: `SPEC.md` §3.11; PC-h L88.
- **2026-12-11** — A11y contrast: text-only `--accent-text` / `--destructive-text`; darker dark `--destructive`. Kept: `SPEC.md` §6; PC-h L90.
- **2026-12-14** — Global failures use an error toast (`role="alert"`, 6 s), not a modal (T1c). Kept: `SPEC.md` §3.15; PC-h L92.
- **2026-12-14** — Only active assigned plans raise `plan_overdue`; archived clients still count (T1b). Kept: `SPEC.md` §3.11; PC-h L94.
- **2026-12-15** — T4: `updatePlan` stops touching `isActive` (Option 2 in code). Kept: `SPEC.md` §3.5, §4.2; PC-h L96.
- **2026-12-15** — Manual coach check-in entry deferred; Option A design kept (T3). Kept: `SPEC.md` §3.6; PC-h L98.
- **2026-12-15** — T5: page clamp, DST-safe streak, whole-number macros, deleted-plan check-ins stay visible. Kept: `SPEC.md` §3.2, §3.6, §4.1; PC-h L100.
- **2026-12-15** — Compliance C2: adherence + cadence per plan type; positive-change and rest-day rules deferred. Kept: `SPEC.md` §3.8; PC-h L102.
- **2026-12-16** — Milestone 8: coach-wide popup switch (popups only); tier is display-only. Kept: `SPEC.md` §3.11, §3.13; PC-h L106.
- **2026-12-16** — `readme-setup.md` deleted; one-off direct commit to `develop`. PC-h L104.
- **2026-12-17** — Profile photo controls (Add/Change/Delete + viewer); `getCurrentCoach` copy fix; Milestone 9 split/order. Kept: `SPEC.md` §3.13, §7; PC-h L108.
- **2026-12-19** — Activity log rules (9.1): expiry sweep logs `Client archived`; templates silent; fixtures unchanged. Kept: `SPEC.md` §3.14; PC-h L116.
- **2026-12-20** — `REPO_STATE.md` transfer file written last; docs-only commits on `develop`; priorities until `main`; 9.2 bell panel; renewal flow to Milestone 10 (now 9.11). Kept: `AGENTS.md` §5/§6, `SPEC.md` §7; PC-h L118.
- **2026-12-21** — 9.3: deep copies via `clone.ts`; one `getCurrentCoach` accessor; cycle script; DRY over KISS; no Promise helper in v1. Kept: `SPEC.md` §4.2, §7; PC-h L110.
- **2026-12-22** — Lost-handover rule; docs split (`CONTRIBUTING.md`); 9.4 measurement plan; URL list state + feature-sliced evaluation in Milestone 10. Kept: `AGENTS.md` §6.2, `SPEC.md` §7; PC-h L112.
- **2026-12-22** — 9.4: hint rule change; Vitest keeps static route imports; intent preload + pages prefetch; no budgets/scripts. Kept: `SPEC.md` §7; PC-h L114.
- **2026-12-26** — 9.5: cadence copy, delete dialog copy, Framer Motion only (≤50 KB), `globals.css` exception, React Bits rejected; R1–R8 and retry helper kept. Kept: `PROJECT_CONTEXT.md` §7; `SPEC.md` §7.
- **2026-12-26** — 9.5b best-practice audit agreed as a read-only audit. Kept: `SPEC.md` §7.
- **2026-12-27** — Stop annotating component return types (93 files). Kept: `AGENTS.md` §3/§10; `SPEC.md` §7.
- **2026-12-27** — Docs diet: history moved to `docs/archive` (212,252 B); live docs keep links and rules. Kept: `docs/archive/README.md`; `SPEC.md` §7.
- **2026-12-27** — 9.6: skip link, real lists, native photo button, `jsx-a11y`, axe E2E; screen-reader pass owed. Kept: `SPEC.md` §7; `ENGINEERING_NOTES.md` §15 row 42.
- **2026-12-28** — 9.7: v8 coverage scope/no thresholds, three Playwright projects, `Africa/Cairo`, `USER_JOURNEYS.md`, DST date-only fix, local renewal minimum. Kept: `SPEC.md` §7; `PROJECT_CONTEXT.md` §4.
- **2026-12-29** — Remaining Milestone 9 order: 9.5b → 9.8 → 9.9 → 9.10 Lighthouse 100 pass → 9.11 Client status and renewal flow → 9.12 release; screen-reader pass deferred to Milestone 10. Kept: `SPEC.md` §7, `PROJECT_CONTEXT.md` §4.
- **2026-12-29** — Web vitals not added to the app; optional dev-only perf dependency if INP is wanted; real-user monitoring with Sentry in v2. Kept: `SPEC.md` §7, `PROJECT_CONTEXT.md` §4.
- **2026-12-30** - 9.5c audit fixes: M1 UUID check before query, all M2 sync effects removed, L1 dialog reset effects removed, L2 stable meal-item keys + `react/no-array-index-key`, L3 remove ineffective memo, L4 remove non-null chain, L6 inline object props hoisted + carousel listener cleanup, L8 alt `Progress preview`; `AGENTS.md` §10 needs `XInput` only for multi-field mutations and §3 adds the rule against syncing props/server data into local state with `useEffect`; only L5 stays open. Kept: `SPEC.md` §7, `AGENTS.md` §3/§10, `ENGINEERING_NOTES.md` §22.
- **2026-12-31** — 9.8 CI: three-job workflow (checks, build, E2E matrix Chromium/Firefox/WebKit against production preview on 4173), coverage summary in the job summary (no thresholds), non-blocking `lint:tailwind`, `lint-staged` pre-commit plus the existing pre-push hook, README workflow badge (`?branch=develop`); **no branch protection** (options A–D recorded, owner chose merge flow unchanged); no Lighthouse in CI (9.10 decides); pipeline-duration measurement pending the first hosted run because of a GitHub Actions runner-start-delay incident; split `checks` into parallel jobs if duration needs improving. Kept: `SPEC.md` §7, `ENGINEERING_NOTES.md` §11/§12, `REPO_STATE.md`.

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
- **Home:** active clients count + link, monthly revenue (mocked: `$149 × active clients`, may later use offer prices) + coach tier badge, check-ins-to-review count + link, and the **global search box** (scheduled for **Milestone 10**; not built yet).
- **Clients:** table with search (currently also matches `intakeNotes`; narrowing to name, phone and email only is scheduled for **Milestone 10**), pagination, tag filter (AND), 3-state column sorting, archive/reactivate, create-client dialog. The Archive/Reactivate buttons work once the confirmation dialog is confirmed; the 9.2 header bell and collapsible toast panel no longer overlap the Actions column at 1280×720.
- **Client Page (anchor screen):** back link, info card (name, tags, start date, streak, Message button), 5 tabs: **Overview, Progress, Check-ins, Plans, Notes**.
  - Overview: weight change, assigned plans, and the **activity log** (done 2026-12-19 in 9.1): newest-first entries, latest 5 visible with **Show all (n)** / **Show latest 5** toggle, skeleton loading and `No activity yet.` empty state. A scroll box with infinite loading is deferred (§3.12).
  - Progress: photos carousel, measurements, charts, per-plan-type compliance.
  - Check-ins: that client's history and review modal. Manual "Log check-in" is deferred (owner, 2026-12-15).
  - Plans: assigned plan cards (with frequency badge and plain-words cadence meaning), edit in place, delete (shared `DeletePlanDialog` copy), preview.
  - Notes: intake (read-only), coach notes, check-in review notes.
- **Subscriptions:** the coach defines subscription offers (CRUD) and assigns an offer to a client. Assigning renews the package and reactivates the client.
- **Settings (Milestone 8, done 2026-12-16, refined 2026-12-17):** coach profile (name, email, bio up to 500 characters with a live counter, Add photo / Change photo button over a hidden file input, clicking an existing photo opens a modal viewer, Delete photo), one coach-wide **Show toast popups** switch, and a display-only subscription tier badge. Changing the coach's own tier is deferred; audio cues remain unscheduled.

### 3.2 Clients

- Created manually in v1. Archive, never delete. `isActive: boolean` only.
- Archived by the coach, or automatically when the package expires (`checkAndArchiveExpiredPackages`). Renewing reactivates.
- **Reactivation edge case (verified 2026-12-19):** manual Reactivate sets only `Client.isActive = true`; the package stays inactive/expired, so the client is Active while the package card still shows Expired / Renew package. Owner's **Client renewal flow** (not built; moved to Milestone 10 on 2026-12-20 and **scheduled in Milestone 9.11 on 2026-12-29**; §3.12b and `SPEC.md` §3.12b): expired-package Reactivate confirmation with the last offer, hand-archived Reactivate without renewal, and a Renew package modal listing offers plus a Renew manually option; a new data-access function is not needed: `assignSubscriptionOfferToClient` covers offer-based renewal, `renewClientPackage` covers a manual expiry date, and the last offer is read through `ClientPackage.subscriptionOfferId` from `getSubscriptionOffers(coachId)` (a deleted offer falls back to the offer list). `renewClientPackage` leaves `startDate` and the copied offer link unchanged.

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
- **Runtime generation (T1b, done 2026-12-14):** `syncCoachNotifications(coachId)` runs in the app shell once per app open (not only on Home), through `useSyncCoachNotifications` in the root layout. It calls the unchanged `checkAndArchiveExpiredPackages`, then creates `package_expired` for each newly archived client and `plan_overdue` for each **active** assigned plan (`isActive: true`, `clientId: null` excluded) past its checkpoint date. An inactive/replaced plan never raises a toast (owner decision, 2026-12-14). Home no longer runs the sweep. **Overdue-plan toasts still fire for archived clients** (earlier decision, confirmed 2026-12-19); revisit with the Client renewal flow.
  - **Temporary risk closed (T4, 2026-12-15):** `updatePlan` no longer touches `isActive`, so editing a replaced plan can no longer leave two live plans of one type. Only `assignPlanToClient` makes a plan live, deactivating siblings of the same client and type; templates stay inactive; deleting the active plan promotes nothing. A regression test proves that editing an overdue inactive plan raises no `plan_overdue` toast.
- **Duplicates:** match on type + client + plan type + trigger date through the `toastIssueKey` helper. No schema change; v2 maps the tuple to a unique constraint.
- **Popup preference (Milestone 8, 2026-12-16, refined 2026-12-17):** the coach-wide `Coach.toastPopupsEnabled` switch on `/settings` hides the bell, toast panel and live region only (`ToastHost` returns `null`) and updates immediately. `syncCoachNotifications` still creates them and the Notifications page still lists every one of them.
- **Toast panel with a bell icon (9.2, done 2026-12-20):** `ToastHost` is mounted in `TopBar` and owns the bell, the `document.body` portaled panel, local open state, Escape/focus return and the always-mounted `sr-only` live region. The bell shows the active (undismissed) toast count and is labelled `Notifications, N active` (or `Notifications` at 0) with `aria-expanded` and `aria-controls="toast-panel"`. The panel (`section#toast-panel`, label `Toast notifications`, list `Active notifications`) slides off-screen and back, is `inert` + `invisible` when closed, and shows `No active notifications.` when empty. `shouldOpenToastPanel(activeCount, isDesktop)` in `src/features/notifications/toastPanel.ts` sets the one-time default: open only on desktop (`min-width: 1024px`) with ≤3 active toasts; mobile always starts collapsed; >3 starts collapsed; no auto-collapse later. `MAX_VISIBLE_TOASTS = 5` and the overflow queue counter stay; X hides a popup for the session only (`hiddenIds`), "Don't show again" persists dismissal. No schema, data-access, query-key or dependency change.
- Separate from these, `actionToastStore` handles short action feedback (non-dismissible, auto-dismiss). Do not mix the two.

### 3.7 Check-in architecture

- v1 mocks fixture data **as if a client app exists**. The coach reviews what the client did against what was assigned. Coach manual entry is the fallback path.
- Each plan defines named items (exercises or meals). A check-in reports per item `as_planned` or `changed`, with actuals and a timestamp for changed items.
- `CheckIn` has `source: 'client_submitted' | 'coach_manual'`, `reviewed`, `reviewedAt?`.
- Daily = verify the client logged correctly and fix problems. Weekly = confirm the last 7 days were on plan and the client is ready for next week. Monthly = confirm the progress goal was hit.
- **`/check-ins` page:** review inbox of **client cards**, with status filter (All / Submitted / Reviewed), changed-item count, review modal, bulk "mark client check-ins reviewed". Manual "Log check-in" is deferred (owner, 2026-12-15).
- **Review modal:** diff view grouped by plan type, collapsed/expanded, with a "vs plan / vs previous" toggle and a coach note per item. The diff is computed, not stored.
- **Client Page Check-ins tab:** that client's history grouped per plan; deleted-plan check-ins use one **`Deleted plan`** heading with `(deleted)` on each card. Only the `/check-ins` inbox and the modal group deleted-plan check-ins by plan type (owner accepted 2026-12-19; `SPEC.md` §3.6). The "Log check-in" action and plan picker are deferred with the manual entry design.
- **Cadence copy (built in 9.5, 2026-12-26):** each assigned plan card now shows the frequency badge (`Daily` / `Weekly` / `Monthly check-ins`) and the plain-words meaning underneath, from `CADENCE_LABELS` and `CADENCE_DESCRIPTIONS` in `src/lib/checkInCadence.ts` (moved out of `features/check-ins/` so `plans` can import it without a feature cycle); covered by `tests/unit/features/plans/PlanCard.test.tsx` (3-row `it.each` plus the null-frequency case).
- **Owner decision (2026-12-15): manual entry is deferred.** It only helps a client who refuses the client app, which is a Release 2 concern. No code is built in v1. The Option A design (one plan-driven shared form in a modal, one shared component for both entry points), the `coach_manual` `reviewed: true` + `reviewedAt: now` rule, and the three validation rules stay here as the reference for the future task. `logCheckIn` stays in the contract and has no UI.
- **T3 validation rules (closed 2026-12-08, kept for the future task):** (1) a `changed` item is valid with at least one actual value **or** a non-empty note; (2) block future dates and dates before the client's start date, and allow a second check-in for the same plan on the same date; (3) a plan with no items stays selectable, shows a message and disables submit.

### 3.8 Global search and activity log

- `searchAll` exists in code (clients, plans, activity text) but has **no screen yet**, and its shape is narrower than the agreed scope. **Milestone 10** adds the Home search UI and widens `searchAll` to the agreed `SearchResults` shape. The search box on the Clients list is separate; narrowing it to **name, phone and email only** is scheduled for **Milestone 10** (today it also matches `intakeNotes`); tag matching is through the chips (§3.2).
- Global search goes on the **Home page** over the coach's whole workspace: **clients** (name, phone, email, tags, intake notes, coach notes), **plans** (title, sub-type, tags — assigned plans link to the client's Plans tab, templates to the Plan Builder), **subscription offers** (title, description), **notifications** (message), **check-ins** (coach notes and per-item `coachNote`), **activity log** (description), and a **fixed pages/settings list** (Home, Clients, Plan Builder, Check-ins, Notifications, Subscriptions, Settings). Results are grouped; empty/whitespace queries and empty groups render nothing. `SPEC.md` §3.9 and §4.1 define the shape.
- Per-client activity log (`getActivityLog`) is shown on the Client Page **Overview** tab (9.1, done 2026-12-19): newest-first entries, latest 5 with Show all / Show latest 5, `No activity yet.` when empty, skeletons while loading. A scroll box with infinite loading is deferred (§3.12). Written inside `src/data/*.ts` mutations via the internal `recordActivity` helper; failed or no-change mutations and Plan Builder template operations write nothing. Exact event wording is in `SPEC.md` §3.14.
- **Owner decisions for 9.1 (2026-12-19):** the expiry sweep `checkAndArchiveExpiredPackages` logs `Client archived`; template create/edit/delete are **not logged** (no client); `updateCheckInItemCoachNote` **is logged** (`Coach note added|updated|cleared for "<item>" in <Type> plan "<title>"`, with `on a check-in` when the plan was deleted and `a check-in item` when the item is missing); seeded fixture activity text stays unchanged for now (follow-up in §3.12); `getEntryItemName` uses bare `return` instead of `return undefined`; `getActivityLog` reverses the filtered list before a stable timestamp sort so same-timestamp entries keep later-inserted entries first.
- **E2E failures accepted for 9.1, fixed by 9.2 (2026-12-20):** the always-visible toast stack used to overlap the right-hand Client Page tabs at 1280×720, so `tests/e2e/planBuilder.spec.ts` (pre-existing on `dd77fe6`) and the activity-log test in `tests/e2e/clientsPage.spec.ts` failed. The 9.2 toast panel replaced the stack; both specs now pass untouched (no toast dismissal in the tests), and the suite is 20/20.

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
- **Coach-level custom tags** live in the fixture database (`customTags`) and are merged into `getAllTags(coachId)`; read through `clientKeys.tags(coachId)` (no separate store or key). Registration order: presets, then coach custom tags, then tags in use by clients not already listed; case-insensitive dedupe, first spelling wins. Shipped in T2.

### 3.10 Data-access layer and state

- Direct in-memory functions. No simulated HTTP, no MSW. Signatures are designed to be replaced by Supabase calls in v2 with the same names and shapes.
- `getDatabase()` singleton in `src/data/fixtures/index.ts`, seeded once from `seed.ts`, returned by reference, `resetDatabase()` for test isolation. **Verified:** only `src/data/` touches it.
- TanStack Query hooks in `features/*/hooks/` wrap every read and mutation. **Verified:** no component calls `data/*.ts` directly. Hook return types are inferred (one of the AGENTS.md exceptions; component return types are inferred too).
- Query keys: factories in `lib/queryKeys.ts` (`clientKeys`, `planKeys`, `checkInKeys`, `progressKeys`, `subscriptionKeys`, `toastKeys`, `activityLogKeys`, `searchKeys`, `settingsKeys`). No inline key arrays found. Every mutation invalidates every affected key, including cross-entity ones; `progressKeys.compliance` is invalidated by plan update, delete and assignment (fixed in T1).
- Errors: expected outcomes return discriminated unions (`Result`). Throw only for programmer errors. Top-level Error Boundary for render errors.
- Zustand is for **UI-only state**. Only `src/stores/uiStore.ts` (theme, sidebar, filters) and `src/stores/actionToastStore.ts` (short action feedback) remain; the old `tagStore` and `toastStore` were deleted. Domain data (clients, plans, tags, offers) belongs in the data layer and TanStack Query.
- Extra functions that exist and are now documented: `getPlansForCoach`, `updateBodyMeasurement`, `updateProgressPhoto`, `deleteProgressPhoto`, `deleteBodyMeasurement`, `updateCoachProfile`, `setToastPopupsEnabled`, with matching hooks. `getClientPackage` returns `ClientPackage | null`.
- Coach profile and popup preference (Milestone 8, refined 2026-12-17): `updateCoachProfile(coachId, profile)` and `setToastPopupsEnabled` live in `src/data/coach.ts`; both return `Result<Coach, 'coach_not_found'>`, mutate the stored coach through one internal `findCoach` helper and use `coach` as the callback name. `getCurrentCoach()` returns a deep copy (`structuredClone`, upgraded from a shallow copy in 9.3), so `useCoach` (keyed by `settingsKeys.coach()`, moved to `src/hooks/useCoach.ts` in 9.3) needs no `structuralSharing: false` workaround and invalidating after the switch flip updates `ToastHost` immediately; `ToastHost` checks `coach?.toastPopupsEnabled === false`. With `structuralSharing` at its default `true`, an invalidation whose values are unchanged reuses the previous cached reference, while a real coach change produces a new top-level object and re-renders every mounted `useCoach` consumer (currently 16 files import `@/hooks/useCoach`) — the intended trade-off for real-time updates. Boundary validation is `src/lib/validation/coach.ts` (`coachProfileSchema`, `BIO_MAX_LENGTH = 500`). The native file input is hidden behind an Add photo / Change photo button; clicking an existing photo opens a modal viewer. The photo is read through the shared `src/lib/imageFile.ts` helper (same image-type and 8 MB checks as progress photos) and stored as a data URL in v1; clearing the bio or photo removes the field.
- **9.3 architecture (done 2026-12-21):** every data read and mutation result returns a deep copy through the internal `src/data/clone.ts` helper (`structuredClone`); `getCurrentCoach()` and `logCheckIn` inputs are cloned too; mutations keep raw internal store lookups. `useNotifications` uses default structural sharing again. The single mocked coach is behind `getCurrentCoach()` and a private `requireCurrentCoach()` that throws if the fixture coach is missing; `clients.ts` and `subscriptions.ts` use `getCurrentCoach()`. `useCoach` moved to `src/hooks/useCoach.ts`. `useDeletePlan` invalidates `checkInKeys.forClient(clientId)` and `checkInKeys.inbox(coachId)` for assigned plans (templates skip check-in keys). `noUncheckedIndexedAccess` is enabled in `tsconfig.app.json` and `tsconfig.test.json` with 48 errors fixed and helpers `firstItem`/`requireValue` in `tests/helpers/collections.ts`. Feature cycles are 0 across 10 feature folders (`src/features/client-page/` and `src/features/plan-editing/` extracted; `scripts/check-feature-cycles.mjs`, `pnpm cycles`, wired into `.husky/pre-push`). No shared `Promise.resolve`/`AbortSignal` helper in v1 (v2 candidate). The `searchKeys.all` invalidation gap stays for Milestone 10.
- **9.5 UI polish (done 2026-12-26):** shared `QueryErrorState` (`role="alert"` + `Try again`) and `retryFailedQueries(...queries)` (`src/lib/queryRetry.ts`) are rendered at 21 sites across 21 files (14 feature components + 7 route files; Clients is covered through `ClientTable`); 10 call sites use the helper, which calls `refetch()` only for queries with `isError` (keep rule adopted 2026-12-26 because `refetch()` always runs `queryFn`), and the rest call `refetch()` directly; a few secondary lookups (for example tag options) still rely on the global error toast. `DeletePlanDialog` (approved copy), `CardActions`, `FormSubmitButton` (replaced `PlanContentSubmit`), `MotionGrid`, `formatCountDelta` and validation helpers in `src/lib/validation/plan.ts` and `progress.ts` remain shared. Long components were split into subcomponents (`AssignPlanForm.tsx`, `MeasurementsContent.tsx`, `ProgressPhotosContent.tsx`, plus same-file subcomponents in client-page, progress and subscription dialogs) instead of render helpers; `buildClientSummaries` moved to `features/check-ins/checkInSummaries.ts` with a 4-case unit test. The 2026-12-26 cleanups reverted the earlier invalidation/offer helper extraction (`clientInvalidation.ts`, `progressInvalidation.ts`, `packageInvalidation.ts`, `offerInput.ts`, `useOfferForm.ts`) and shared skeleton components (`CardGridSkeleton`, `CheckInInboxSkeleton`); skeletons stay inline. `src/styles/globals.css` is 288 lines and stays over the 200-line guideline by explicit owner exception; `src/data/progress.ts` is 216 lines and was reviewed as cohesive; `AssignPlanDialog.tsx` is 97 lines after the split.

### 3.11 Stack (locked)

pnpm, Vite, React, TypeScript (strict), Tailwind v4 (CSS-first, tokens in `globals.css`), shadcn/ui and Radix, TanStack Router, TanStack Query, React Hook Form with Zod, Zustand, Framer Motion (`LazyMotion`), @dnd-kit (accessible drag-and-drop ordering), lucide-react, Recharts, Vitest with React Testing Library, Playwright, oxlint, Prettier with `prettier-plugin-tailwindcss`, DOMPurify in reserve. WCAG 2.1 AA. Every library small and tree-shakable. **Do not use:** Next.js or SSR, Redux, Chakra, GraphQL, MSW, barrel files.

- Supabase is **not in the v1 stack**: `@supabase/supabase-js` was removed in T2 and there is no backend call in v1. Supabase (Auth, Postgres, Storage) is added in Release 2 (see 3.12).
- Gitflow: `main`, `develop`, `feature/*`, `release/*`, `hotfix/*`, Conventional Commits.

### 3.12 Deferred, not cancelled

| Item                                                                                                     | Planned for                                                                                                                        |
| -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Plan version history (`PlanVersion`, version UI)                                                         | After v1 (deferred, not cancelled)                                                                                                 |
| Version cap (3 per type per client) + `version_cap_reached` toast                                        | After v1 (deferred)                                                                                                                |
| Per-type template-count cap in Plan Builder (tier gating)                                                | After v1, with real tiers                                                                                                          |
| Manual drag-and-drop client ordering (`sortOrder`, `reorderClients`)                                     | After v1                                                                                                                           |
| Supabase Auth, login/signup, protected routes                                                            | Release 2, with the Supabase backend (owner confirmed)                                                                             |
| Client-visible notes (`noteVisibleToClient` in use)                                                      | Release 2                                                                                                                          |
| CI pipeline (lint, types, unit, E2E on every push)                                                       | **Done 2026-12-31 in 9.8**: GitHub Actions workflow `.github/workflows/ci.yml`; first hosted run pending a GitHub incident         |
| Automated accessibility tests (axe on every route, light + dark)                                         | **Done 2026-12-27 in 9.6**: `tests/e2e/a11y.spec.ts`, 0 serious/critical on all 8 routes × both themes; oxlint `jsx-a11y` 19 → 0   |
| Positive changes counted as adherence (workout/cardio/nutrition rules)                                   | After v1; documented in `SPEC.md` §3.8                                                                                             |
| Rest/free days excluded from cadence (workout rest days; cardio/nutrition free days)                     | After v1; documented in `SPEC.md` §3.8                                                                                             |
| Manual coach check-in entry (`logCheckIn` UI)                                                            | Deferred 2026-12-15; only needed when a client refuses the client app (Release 2). Design in §3.7 and `SPEC.md` §3.6               |
| Web API feedback (toast/notification audio cues, maybe vibration or browser notifications)               | Not scheduled. If built: a Settings preference, never the only feedback, no surprise sound, user can turn it off.                  |
| Changing the coach's own subscription tier (control + billing)                                           | Deferred 2026-12-16 until the business model is final; the Settings page shows the tier as a badge only.                           |
| Client renewal flow (expired-package Reactivate with last offer, offer-list Renew package + manual date) | **Milestone 9.11** (owner decision 2026-12-29; moved from Milestone 10); not built. `SPEC.md` §3.12b                               |
| Client status badge on the Client Page                                                                   | **Milestone 9.11** (owner decision 2026-12-29; moved from Milestone 10; known issue recorded 2026-12-20)                           |
| Manual screen-reader pass (VoiceOver/NVDA walkthrough, debt row 42)                                      | **Milestone 10** (deferred 2026-12-29 from 9.6; `ENGINEERING_NOTES.md` §15 row 42)                                                 |
| Scrollable activity panel with infinite loading                                                          | Deferred after 9.1; Overview Activity list shows latest 5 with Show all / Show latest 5 toggle (`SPEC.md` §3.14)                   |
| URL-based list state (Clients filters, page, sort in the URL)                                            | **Milestone 10** (owner decision 2026-12-22): TanStack Router `validateSearch` + Zod, loaders/`beforeLoad`; survives reload/Back   |
| Feature-sliced structure evaluation                                                                      | Future task after Milestone 10; needs the no-barrel rule reviewed first because a public `index.ts` conflicts with it              |
| Fixture activity wording normalisation                                                                   | Later docs/cleanup task: seeded fixture descriptions keep old wording in v1; normalise to runtime `Plan type "Title" action` style |

**Nothing version-related is built in v1:** v1 edits plans in place, and the toast type stays limited to `plan_overdue` and `package_expired`.

Because v1 has no login, `getCurrentCoach()` returns the mocked coach. Tradeoff: the portfolio demo shows no auth flow, and the E2E practice on auth moves to v2.

### 3.13 Design system

Black-and-white minimal (shadcn/Vercel style) through CSS variables (`--background`, `--foreground`, `--surface`, `--border`, `--muted`, `--accent`, `--accent-foreground`), dark mode through `.dark`, Montserrat headings, Cabin body, scale 12/14/16/20/24/32, weights regular/medium/semibold, 4px spacing, lucide icons 1.5px stroke 20px, flat elevation (`shadow-sm` hover, `shadow-md` modals), glassmorphism only on modals, toast host and sidebar, full interaction states, desaturated semantic colors. If an orange (#FF7A00) filled button is ever used, it needs dark text. `SegmentedControl` is the shared pattern for filters and pickers (client status, check-in status, plan type, compliance period, time unit, Client Page tabs). **Motion (9.5, 2026-12-26):** Framer Motion `LazyMotion` (`domAnimation`, `strict`) + `MotionConfig reducedMotion="user"`, 180 ms route fade/slide 6 px, `MotionGrid` 35 ms stagger / 8 px rise on card grids, `--scale-press` (0.98) press feedback on `interactive-base`, and `prefers-reduced-motion: reduce` CSS handling; no Lottie, no audio cues, no React Bits component.

## 4. Roadmap

| #   | Milestone                              | Status                                                                                                                                                                                                                                                                                                         |
| --- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0   | Setup                                  | Done                                                                                                                                                                                                                                                                                                           |
| 1   | Data layer                             | Done                                                                                                                                                                                                                                                                                                           |
| 2   | App shell and navigation               | Done (auth deferred)                                                                                                                                                                                                                                                                                           |
| 3   | Clients module                         | Done                                                                                                                                                                                                                                                                                                           |
| 4   | Plan Builder and plans                 | Done (in-place edit)                                                                                                                                                                                                                                                                                           |
| 5   | Check-ins inbox and logs               | Done; manual entry is deferred (2026-12-15)                                                                                                                                                                                                                                                                    |
| 6   | Progress and compliance                | Done                                                                                                                                                                                                                                                                                                           |
| 7   | Subscriptions, toasts, notifications   | **Done** (T1 closed 2026-12-04)                                                                                                                                                                                                                                                                                |
| 8   | Settings and coach profile             | Done (2026-12-16, refined 2026-12-17; tier change + audio cues deferred)                                                                                                                                                                                                                                       |
| 9   | Polish, accessibility, performance, CI | In progress - 9.1 done 2026-12-19; 9.2 done 2026-12-20; 9.3 done 2026-12-21; 9.4 done 2026-12-22; **9.5 done 2026-12-26; 9.6 done 2026-12-27; 9.7 done 2026-12-28; 9.5b audit done 2026-12-29; 9.5c audit fixes done 2026-12-30; 9.8 CI done 2026-12-31 (first hosted run pending GitHub incident)**; 9.9 next |

**Current order (2026-12-31):**

Completed items 1–13 (T1 through Milestone 8) are archived in [docs/archive/project-context-history.md](docs/archive/project-context-history.md) (moved 2026-12-27).

14. **Milestone 9** — **done:** 9.1 activity log (2026-12-19), 9.2 toast panel with a bell icon (2026-12-20), 9.3 architecture (2026-12-21), 9.4 performance (2026-12-22), 9.5 UI polish (2026-12-26), 9.6 accessibility (2026-12-27), 9.7 test infrastructure (2026-12-28), 9.5b read-only best-practice audit and the `ENGINEERING_NOTES.md` §22 "Code style and quality principles" section (2026-12-29), 9.5c audit fixes (2026-12-30), 9.8 CI (2026-12-31; first hosted run pending a GitHub Actions incident). **Remaining order (2026-12-31):** **9.9 Arabic and RTL support → 9.10 Lighthouse 100 pass → 9.11 Client status and renewal flow (last development task) → 9.12 release and merge to `main`**. Global search and other new features stay in **Milestone 10**. Priorities until the merge to `main`: polish, refactoring and optimization, and evidence for CV keywords (CI, Lighthouse, coverage, cross-browser tests, code splitting, accessibility, Arabic/RTL).
    - Completed 9.1–9.5 detail is archived in [docs/archive/project-context-history.md](docs/archive/project-context-history.md) (moved 2026-12-27).
    - **9.6 Accessibility — done 2026-12-27:** oxlint `jsx-a11y` enabled (19 warnings → 0, excluding `src/components/ui/`); skip-to-content link in `__root.tsx` targeting `<main id="main-content" tabIndex={-1}>` with one Playwright test; `MotionGrid` grids are real `ul`/`li` lists; `PhotoDropzone` is a native button; `@axe-core/playwright` spec runs on all 8 routes in light and dark (0 serious/critical) plus the skip-link test. Details in `SPEC.md` §7 and `ENGINEERING_NOTES.md` §12.
    - **9.7 Test infrastructure — done 2026-12-28:** `@vitest/coverage-v8` coverage tool (`pnpm test:coverage`: 85.75% statements / 75.69% branches / 86.38% functions / 86.97% lines; scope include `src/**/*.{ts,tsx}`, exclude `routeTree.gen.ts`, `main.tsx`, `data/types.ts`, `data/fixtures/**`; no thresholds yet); `docs/USER_JOURNEYS.md` with the journey coverage matrix linked from README and CONTRIBUTING; Playwright Chromium/Firefox/WebKit projects (`test:e2e` Chromium only, `test:e2e:all` all three: 44 tests per browser, 132/132 passed); new E2E specs for Home, Check-ins review/deleted-plan retention, progress & 90-day compliance, tag filter/sort; direct `checkInCadence` tests and extended `checkInGroups` tests; pinned `Africa/Cairo` timezone; carbs/fat whole-number messages, 90-day compliance, non-image/oversized profile photo rejection; `window.scrollTo` stub (TanStack Router scroll restoration calls it); deterministic chunk-gate loading test; Playwright dev server on `127.0.0.1:5173` for reliable Firefox connections; WebKit skip-link test focuses the link directly. DST follow-up: spring-forward and compliance DST tests; progress photo and measurement dates use `formatDateOnly` so they do not shift in UTC-negative timezones, and the renewal picker minimum uses the local date. Unit/integration 494/494 in 57 files. CI workflow and coverage thresholds stay in 9.8.
    - **9.5c Audit fixes - done 2026-12-30:** M1 validates the client route UUID before `useClient` (no client query for a non-UUID id; integration test asserts no cache entry); M2 removes all synced copies/effects (`ClientNotesSection`, `AddProgressPhotoDialog`, `CoachProfileSection`, `CheckInChangesList`, `DatePicker`, Clients page clamp, `ClientCheckInModal`/`CheckInInbox`); L2 stable row IDs in `MealItemsField` plus `react/no-array-index-key` enabled (date-picker placeholder keys fixed); L3 ineffective `useMemo` removed from `ClientCheckInModal`; L4 `getBodyWeightPoints` narrowed with `flatMap`; L8 preview alt `Progress preview` (unit and E2E locators updated); L1 dialog reset-on-open effects removed by mounting inner forms while open and keying by entity id; L6 inline object props hoisted and `carousel.tsx` removes its `reInit` listener; `AGENTS.md` §10 `XInput` rule relaxed to multi-field mutations and §3 State Management adds the rule against syncing props/server data via `useEffect`. Open: only L5 (nested ternaries). Details in `SPEC.md` §7 and `ENGINEERING_NOTES.md` §22.
    - **9.8 CI — done 2026-12-31:** `.github/workflows/ci.yml` on push and pull request — `checks` (`pnpm install --frozen-lockfile` clean-clone check, lint, `lint:arbitrary`, cycles, typecheck, format check, non-blocking `lint:tailwind`, `test:coverage` + `coverage:summary` into the job summary), `build` (`dist` artifact) and an E2E matrix for Chromium/Firefox/WebKit against the production preview on `127.0.0.1:4173` (`CI=true`, `retries: 2`, `forbidOnly`, trace on first retry); Node 24 and pnpm 11.18.0 (`packageManager` added), pnpm-store and Playwright-browser caches, `TZ: Africa/Cairo`, concurrency cancellation; no coverage thresholds (report only), no Lighthouse in CI (9.10 decides). README workflow badge `?branch=develop`. Husky `pre-commit` runs `lint-staged` (Prettier, oxlint, arbitrary-value check on staged files); the pre-push hook keeps the full local gate set. Branch protection: **none** — owner reviewed options A–D and chose the existing manual merge flow. First hosted run `#1` stayed queued behind a GitHub Actions runner-start-delay incident (2026-12-31); every workflow command passed locally. Pipeline duration pending the first completed run; timing improvement notes (including splitting `checks` into parallel jobs) are recorded in `REPO_STATE.md`.
    - **9.9 Arabic and RTL support:** add an i18n library, an Arabic font, mirrored layouts and icons, chart behaviour and tests. New code uses logical Tailwind utilities (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `text-end`) from now on; 9.9 migrates existing physical utilities.
    - **9.10 Lighthouse 100 pass:** fix every audit flagged by the read-only Lighthouse audit on all 8 routes (mobile and desktop) in 9.10 and re-measure: aim for 100 on Accessibility, Best Practices and SEO and 90+ on Performance; document anything unfixable. The 2026-12-29 read-only audit (production build, Lighthouse 13.8.0, reports under the temporary folder and not committed; full failed-audit list in `REPO_STATE.md`) scored Accessibility 100 and Best Practices 100 on all 16 runs, SEO 82 on every route and Performance 87–100 on mobile (Client Page 81 on repeat) and 99–100 on desktop. Flagged: missing meta description, invalid `robots.txt` served as HTML (21 errors), missing `public/favicon.svg`; LCP on 15 of 16 runs (mobile 2.7–3.6 s, Client Page 4.6 s; desktop 0.6–1.0 s, score 0.94–0.99); mobile TBT 70–190 ms, TTI and max potential FID; one render-blocking CSS request (`index-*.css`, est. 140–174 ms mobile); unused JavaScript (entry chunk ~46–47 KB, `zod` 23–26 KB, `date-picker` 30 KB, Client Page route chunk 109 KB); and informational network-dependency-tree / LCP-breakdown insights.
    - **9.11 Client status and renewal flow (last development task):** client status badge on the Client Page plus the Client renewal flow (expired-package Reactivate confirmation with the last offer, hand-archived Reactivate without renewal, a Renew package modal listing offers plus manual date, one shared Reactivate/Archive modal) — moved from Milestone 10 on 2026-12-29; scope to be decided when it is planned. This is the final development task before Milestone 9 merges to `main` and the release branch is cut.
    - **9.12 Release and merge to `main`:** re-audit `README.md` and `ENGINEERING_NOTES.md`, cut a `release/*` branch, tag the version and merge to `main`. Always the last task.

**Web-vitals decision (2026-12-29).** `web-vitals` is **not** added to the app bundle now. If INP numbers are wanted for the local performance harness, it may be added later as a **dev-only** dependency; real-user monitoring arrives with Sentry in Release 2.

**Manual screen-reader pass (2026-12-29).** Deferred from 9.6 to **Milestone 10** (owner decision); tracked in `ENGINEERING_NOTES.md` §15 row 42.

At the end of each task, commit the docs that task changed in one `docs:` commit on the task branch before the merge (owner-confirmed 2026-12-17). The handover `REPO_STATE.md` is cumulative (see §8): only the Task log is kept across tasks; all other sections are regenerated from `git` every time.

**Measurement rule (owner-confirmed 2026-12-08).** Every task that claims an improvement records a measured before/after in `ENGINEERING_NOTES.md`: what, number, tool, date, commit. Never estimate. Per task: A11y fixes runs Lighthouse on all 8 routes in light and dark mode before and after; 9.3 import cycles **done 2026-12-21: 1 SCC of 5 features → 0 cycles** (`pnpm cycles`, `ENGINEERING_NOTES.md` §3.2); 9.4 **done 2026-12-22** (JS/CSS/font bytes per route and LCP/CLS/INP, `ENGINEERING_NOTES.md` §12); 9.5 **done 2026-12-26** (class strings >20 tokens 0 → 0 outside UI primitives; jscpd 346 → 174 duplicated lines, `ENGINEERING_NOTES.md` §12/§15); 9.6 axe violations per route and theme, contrast failures, keyboard pass/fail; **9.7 done 2026-12-28** (coverage 85.75% statements / 86.97% lines, 494/494 unit tests, 44/44 E2E per browser / 132 total across Chromium, Firefox, WebKit, `ENGINEERING_NOTES.md` §11/§12); **9.8 pending** — pipeline duration will be recorded once the first hosted run completes (currently queued by the GitHub Actions incident); local rerun of every workflow command passed (coverage 86.00% statements / 87.26% lines, 501/501 unit, 132/132 cross-browser).

Milestone 9 also holds: CI (lint, types, unit, E2E on every push), performance work (route code-splitting, **resource hints** — `preload` scoped to the two Latin woff2 files with `crossorigin`, `modulepreload` for critical route chunks, no third-party `preconnect`; measured budgets for initial JS/CSS/font bytes and LCP/CLS/INP on Home and Clients, measured with **Playwright + CDP** against the **production build**; `chrome-devtools-mcp` is installed later only if interactive traces are needed), the **9.6 accessibility plan** (semantic HTML audit first, then `@axe-core/playwright` running axe on every route in light and dark mode and failing on serious/critical violations; real `ul`/`li` lists for the three card grids; a native `<button>`/`<label>` instead of the `PhotoDropzone` `role="button"` `div`; manual keyboard checks stay; the manual screen-reader pass is deferred to Milestone 10 (2026-12-29)), consistent empty states (text only), **a styling/animation/UX-practices improvement pass** (Framer Motion `LazyMotion` entrances, hover/press/focus polish, glassmorphism only where specified, spacing and typography consistency, plus a documented checklist of the UX practices applied), WebAssembly or strict-TDD experiments if a task has a real case.

**After Milestone 9 (backlog, owner-confirmed 2026-12-17):**

- **Home page widgets** — a "needs attention" list, a check-ins per week chart, a client growth chart, compliance per plan type, and an activity feed. Deferred until after Milestone 9 and the merge to `main`.
- **Known issue under review after Milestone 9** - the compliance cadence may count the current in-progress period as due. The 2026-12-17 review records the behaviour and numeric examples in `REPO_STATE.md`; no code change is approved. Current status: today, this week and this month all count as due as soon as they start; weekly and monthly plans also widen the first period in a window outward to the whole week or month. The window drops check-ins by timestamp before matching them to periods, so a weekly plan in the 7-day window shows 0 of 2 even with a check-in six days ago; the first week or month counts in full. The card also appears for inactive plans while the rates use only the active plan. Example on 2026-12-17: Aya Mansour's weekly workout plan shows cadence 0/2 (0%) in the 7-day window and 3/5 (60%) in the 30-day window. No code change before the Milestone 9 review.
- **README evidence section** after 9.4 and 9.7 — Lighthouse (mobile and desktop on the live URL), the coverage percentage and cross-browser results, with screenshots.
- **Small docs tasks** — update the README deployment section (live demo link, "deployed from `develop` for now, until the merge to `main`"). The "Code style and quality principles" section in `ENGINEERING_NOTES.md` §22 was added 2026-12-29 from the 9.5b audit.
- **Chores to propose, not do** — replace the demo photos once the owner has the placeholder files. (`e2e-run.log` is not tracked and `*.log` is already in `.gitignore`, checked 2026-12-17 — nothing to do there.)
- **Later or deferred** — error monitoring and real-user web-vitals monitoring (Sentry) in Release 2 (`web-vitals` is not added to the app bundle now; optional dev-only dependency for the perf harness if INP numbers are wanted); Docker is not needed in v1, revisit when Supabase local development needs it; try Modern Web Guidance in 9.5 and 9.6 as advisory only (`AGENTS.md` wins when they disagree); in v2, expiry archiving and toast creation move to a scheduled server job and "expired" is derived from the date when the UI reads; **v2 optimistic updates** use TanStack Query `onMutate` rollback plus React 19 `useOptimistic` for local transitions (nothing is faster in v1 because every data function is synchronous); request cancellation stays as recorded in `SPEC.md` §4.2.
- **Milestone 10 additions (owner decisions 2026-12-22 and 2026-12-29):** URL-based list state with TanStack Router (`validateSearch` + Zod for Clients filters/page/sort; loaders/`beforeLoad`), keeping filters on Reload/Back and making URLs shareable; the manual screen-reader pass (deferred from 9.6 on 2026-12-29). **Future task (after Milestone 10):** evaluate a feature-sliced structure; a feature-sliced public `index.ts` conflicts with the no-barrel rule, so that rule needs review first.

## 5. Quality gate (every task)

Run `oxlint`, `prettier --check .`, `tsc -b --noEmit`, `vitest run` and `playwright test`, and **always report all five in a table with counts**, even when everything passes. If an E2E test fails: stop, report the test name and cause, say whether the current changes caused it, propose a fix, and do not commit or start new work until the owner decides. Never call a task done with a failing E2E test. E2E locators must be unambiguous — scope them to a landmark such as the sidebar nav.

Baseline on 2026-12-08 (after T2, before T1d): oxlint 0 warnings; Prettier clean; `tsc -b --noEmit` 0 errors; Vitest **295 passed in 35 files**; Playwright **8 passed** (`appShell`, `clientsPage`, `planBuilder`, `subscriptions`, `notifications`). Build: one 1,201.49 kB chunk (353.22 kB gzip) plus a 60.07 kB stylesheet (10.17 kB gzip); fonts are emitted as self-hosted woff2 files and only the Latin subset is fetched. `pnpm-lock.yaml` is excluded from Prettier via a new `.prettierignore`.

After 9.3 (2026-12-21, commit `d32a282`): oxlint 0 warnings/errors; Prettier clean; `tsc -b --noEmit` 0 errors; Vitest **461 passed in 49 files**; build ok; Playwright **20 passed**.

After 9.4 (2026-12-22, feature branch `feature/performance-optimization`): oxlint 0 warnings/errors; Prettier clean; `tsc -b --noEmit` 0 errors; Vitest **467 passed in 52 files**; build ok (route chunks; no chunk exceeds Vite's 500 kB warning threshold); Playwright **21 passed**.

After 9.5 (2026-12-26, feature branch `feature/ui-polish`): oxlint 0 warnings/errors; Prettier clean; `tsc -b --noEmit` 0 errors; Vitest **481 passed in 56 files**; build ok (40 JS files / 405,118 gzip B); Playwright **21 passed**; `pnpm cycles` 0 cycles across 10 feature folders; `pnpm lint:arbitrary` clean; `pnpm lint:tailwind` 4 pre-existing warnings (supplementary, not a gate).

After 9.7 (2026-12-28, feature branch `feature/9-7-test-infrastructure`): oxlint 0 warnings/errors; Prettier clean; `tsc -b --noEmit` 0 errors; Vitest **494 passed in 57 files** (coverage 85.75% statements / 75.69% branches / 86.38% functions / 86.97% lines); build ok; Playwright **44 passed in Chromium** and **132 passed across Chromium, Firefox and WebKit**; `pnpm cycles` 0 cycles across 10 feature folders; `pnpm lint:arbitrary` clean.
After 9.5c (2026-12-30, feature branch `feature/9-5c-audit-fixes`): oxlint 0 warnings/errors (`react/no-array-index-key` enabled); Prettier clean; `tsc -b --noEmit` 0 errors; Vitest **501 passed in 58 files**; build ok; Playwright **44 passed in Chromium** (cross-browser suite not rerun); `pnpm cycles` 0 cycles; `pnpm lint:arbitrary` clean; `lint:tailwind` 7 known warnings; coverage not rerun.

**Documentation sync (added 2026-12-02).** Every task also runs the impact check in `AGENTS.md` §6.1 and updates `README.md` / `ENGINEERING_NOTES.md` when the change is listed there, including the "Document status" block in both files. If nothing documented changed, the report says "no docs impact". A task is not complete while either document contains a claim that is no longer true. This exists because the first documentation audit went stale: Phase 5 findings were never written to the working file, and the status table kept saying "in progress" after the phase closed.

**Docs are committed per task (owner-confirmed 2026-12-17).** At the end of each task, commit the docs the task changed in **one** `docs:` commit on the same task branch, **before** the merge. Never commit on `develop`; the owner still approves commits, merges and pushes. This replaces the earlier rule that kept sync docs uncommitted until a batch closed, so `git log -p` shows how every document changed task by task.

**Tailwind arbitrary-value check (owner-confirmed 2026-12-08).** Add a small targeted script (no new dependency) to the pre-push hook that fails when a `className` contains an arbitrary value (`[...]`). `src/components/ui/` is exempt because shadcn keeps its upstream classes. `pnpm lint:tailwind` stays as a supplementary check. This is **not** a sixth gate. The 2 `cssConflict` warnings at `src/styles/globals.css:256` are false positives; proposal: document them and give the script a small allow-list rather than disabling the rule.

Test gaps from the audit: Auth (deferred), Home page (now covered by `home.spec.ts`), Client Page Overview and Notes (partial), Check-ins history (covered by `checkIns.spec.ts`), automated accessibility suite (added in 9.6: axe on all routes in light and dark). Remaining test gaps now: global search E2E waits for the search UI (Milestone 10), client renewal flow (9.11) and manual check-in entry (deferred), and no manual screen-reader pass yet (debt row 42; deferred to Milestone 10).

## 6. Working files

- `SPEC.md`, `AGENTS.md` and `PROJECT_CONTEXT.md` (this file) live in the **repo root**. They are the three living documents; update them in the same change as the code.
- `README.md` and `ENGINEERING_NOTES.md` live in the **repo root** too. They describe the current repository state and are kept in sync by `AGENTS.md` §6.1; both open with a "Document status" block.
- `REPO_STATE.md`: the **transfer file**, updated cumulatively by every task and audit report, following the handover template in section 8; earlier Task-log blocks are never overwritten or deleted. It is **not committed**: it is listed in `.gitignore`, removed from the Git index, and written last so every hash in it is real (owner decision 2026-12-20).
- `OPENCODE_FOLLOWUP.md`: **obsolete**, do not use.
- Six skills under `.opencode/skill/` (singular).
- `docs/design-system/`: **dropped**. Design tokens live in `src/styles/globals.css`; `SPEC.md` §6 is the design reference.
- `CHECKIN_REVISION.md`: merged into this file and `SPEC.md`.
- Figma/AI-design prompt: not delivered, regenerate if wanted.

## 7. Remaining questions

None open. (9.1 note: the two E2E failures caused by the toast overlay were fixed by the 9.2 toast panel on 2026-12-20; the suite is 20/20. 9.3 closed the architecture questions Q1–Q5 on 2026-12-21; no open questions.) The `updatePlan` / `isActive` rule was decided on 2026-11-30 (Option 2: editing never changes `isActive`; only assignment makes a plan live).

Closed since the last sync: plan version history (deferred, not cancelled), manual check-in form (Option A, `reviewed: true` — design closed, the task itself was later deferred on 2026-12-15), fonts (self-hosted fontsource variable packages, Latin subset — no Google Fonts CDN request), activity-log events (listed in section 3.8), toast stack (`max-h-96 overflow-y-auto`, 5 visible), `isActive` sibling rule (Option 2).

Dated decisions from 2026-12-05 to 2026-12-22 are archived in [docs/archive/project-context-history.md](docs/archive/project-context-history.md) (moved 2026-12-27). The 2026-12-26 decisions stay below.

Decisions (2026-12-26 — 9.5 UI polish): **Owner answers:** (1) cadence copy is visible under the frequency badge on each assigned `PlanCard` (not the modal header); (2) delete dialog copy — template: title `Delete template "{title}"?`, description `This deletes the template only. Plans already assigned to clients are copies and are not affected.`, action `Delete template`; assigned: title `Delete "{title}"?`, description `This deletes the plan assigned to this client. Its existing check-ins are kept.`, action `Delete plan`; (3) animations use Framer Motion route + card-list entrances only; no Lottie, no audio cues; animation budget ≤ 50 KB gzip added JS and any React Bits component needs a candidate + dependency diff first. **Owner exception:** `src/styles/globals.css` is exempt from the 200-line file rule. **Implementation choices:** `LazyMotion` + `domAnimation` (`strict`) and `MotionConfig reducedMotion="user"`; `MotionGrid`/`MotionGridItem` on the four card grids; `MotionGlobalConfig.skipAnimations = true` in Vitest setup; shared `QueryErrorState` + `retryFailedQueries` at 21 sites; shared `DeletePlanDialog`, `CardActions`, `FormSubmitButton`, `MotionGrid`, validation helpers; `checkInCadence.ts` moved to `src/lib/` and wired into `PlanCard`; 16 `.gitkeep` files deleted. **React Bits rejected:** its `AnimatedList.jsx` imports `@hugeicons/react` + `@hugeicons/core-free-icons` and its own CSS, so no component was added. **Measured animation budget:** production JS 39 files / 377,535 gzip B → 40 files / 405,118 gzip B after the 2026-12-26 cleanups (+27,583 gzip B, ~26.9 KB, within ≤50 KB); CSS 10,498 → 10,596 gzip B (+98). **Deviation:** the 2026-12-22 audit's jscpd count (19 clones / 192 lines) was not reproduced with `pnpm dlx jscpd@4 src` on a clean `cbc1a63`; the numbers recorded are the re-measured 24 clones / 346 lines (1.79%) / 310 files → 12 clones / 174 lines (0.86%) / 327 files. **Tests:** 467 → 481 in 52 → 56 files; E2E 21/21.

Decisions (2026-12-26 — 9.5 follow-up cleanups): **Reverts R1–R7 approved by the owner.** R1–R4 (invalidation helpers, offer helpers) reverted to the original inline hook bodies; R5–R6 (shared card-grid and check-in inbox skeletons) reverted, skeletons stay inline; R7 render helpers replaced with components (same-file subcomponents where possible plus extracted `AssignPlanForm.tsx`, `MeasurementsContent.tsx` and `ProgressPhotosContent.tsx`). **`buildClientSummaries` moved** from `CheckInInbox.tsx` into `features/check-ins/checkInSummaries.ts` with `tests/unit/features/check-ins/checkInSummaries.test.ts` (4 cases). **R8 — retry helper kept:** TanStack Query v5 `refetch()` calls `fetch()` and always runs `queryFn` when idle (and can restart an in-flight fetch), so it never serves a healthy query from cache; `retryFailedQueries(...queries)` stays as the single `isError`-guarded helper instead of unguarded refetches. **E2E test fix:** `tests/e2e/clientsPage.spec.ts` pending-fallback route regex now matches the Vite dev query string before `tsr-split=component` (old regex never matched; repeat 15/15 and full suite 21/21 after the fix). **Docs** refreshed to 2026-12-26 with final measurements: 481 tests in 56 files; jscpd 12 clones / 174 lines (0.86%) / 327 files; nested ternaries 22→19 directly nested, roots 28→24 (remeasured; the earlier 31→25 was not reproducible), contained 52→37 (26→22 files); JS 39 files / 377,535 → 40 files / 405,118 gzip B (+27,583); CSS +98.

One scope note from T1: `ENGINEERING_NOTES.md` had listed the missing Error Boundary under T1, but the approved T1 plan did not include it. It was carried under T1c and shipped on 2026-12-14.

## 8. Handover protocol

1. **Baseline.** The newest annotated tag `claude-sync-YYYY-MM-DD` marks the last state Claude has read. Never move or delete old tags. If a tag with that date already exists, add `-2`, `-3` and so on.
2. **Handover file (cumulative).** `REPO_STATE.md` is the handover. It is a **transfer file, not a committed document**: `.gitignore` lists it, it is removed from the Git index (`git rm --cached REPO_STATE.md`), and the file stays on disk. Write it **last**, after every code and docs commit of the task exists, so every hash in it is real; its header names the last commit it describes. The "Document status" block in `README.md` and `ENGINEERING_NOTES.md` names the last **code** commit, never the docs commit that contains it. Update the handover for every audit or task, but **never overwrite or delete an earlier Task-log block**. It must contain these sections, in this order:
   1. **Header:** generated date, HEAD hash and subject, branch, baseline tag with its hash and date.
   2. **Working tree:** `git status --short`, grouped, with a one-line reason per group.
   3. **Task log:** one block per finished task since the newest `claude-sync-*` tag. Each block holds: the task name in plain words, its commits, files changed, doc changes by section (old → new), decisions, tests added, deviations from the plan, the five-gate table with counts, and open questions. Mark a block **reconstructed** when it was rebuilt from commits instead of a first-hand record, and say what is missing.
   4. **Commits since baseline:** `git log --oneline <tag>..HEAD`, or "none".
   5. **Files changed since baseline:** `git diff --stat <tag>..HEAD`, plus the uncommitted stat.
   6. **Doc changes since baseline:** `SPEC.md`, `AGENTS.md`, `PROJECT_CONTEXT.md`, `README.md` and `ENGINEERING_NOTES.md`, by section, old → new, one sentence each.
   7. **Decisions recorded since baseline** (the owner's answers).
   8. **Quality gate table:** `oxlint`, `prettier --check .`, `tsc -b --noEmit`, `vitest run`, `playwright test`, each with counts, even when all pass.
   9. **Project copies to refresh:** the docs that changed since baseline, or "none".
   10. **Open questions.**
3. **Owner flow.** The owner sends Claude only `REPO_STATE.md`. Claude patches its picture from the Task log and the sections after it, and asks about the open questions.
4. **Marker flow (changed 2026-12-17, extended 2026-12-20).** A Task-log block stays until the owner says Claude has read it. Claude normally creates the annotated tag `claude-sync-<date>` on the commit it read, after reading the catch-up report. When the owner's prompt explicitly asks for it, OpenCode creates that tag in the task (as happened for `claude-sync-2026-12-20` on the 9.1 docs commit). Once the tag exists, the blocks it covers may be removed. The tag does not contain uncommitted files, so the Working tree section must list them.

## 9. `readme-setup.md` findings checklist

Archived 2026-12-27 in [docs/archive/project-context-history.md](docs/archive/project-context-history.md).
