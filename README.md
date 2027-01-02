# Ares Coach App

[![CI](https://github.com/rosini259/Ares/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/rosini259/Ares/actions/workflows/ci.yml)

A coach-only workspace for independent fitness and gym coaches. Client records, training plans, check-ins, progress and subscriptions live in one place instead of a spreadsheet, a chat thread, and a notes app.

**Engineering assessment:** see [ENGINEERING_NOTES.md](ENGINEERING_NOTES.md) for the candid strengths, weaknesses and technical debt register.

**Release 1 (MVP) · Milestone 8 of 9 complete · 9.1–9.9, 9.5b and 9.5c done · coach dashboard only**

> **Document status** - verified against `ad4b1d4` (last code commit) on 2027-01-02 on `feature/9-9-arabic-rtl`.
> Gates: lint 0 (including the oxlint `jsx-a11y` plugin) · format clean · types 0 · unit 525/525 (63 files) · build ok · E2E 67/67 Chromium (201/201 across Chromium, Firefox and WebKit against the production preview).
> Update this block whenever the repository state changes.

---

## Why this exists

Independent fitness coaches run a real business out of scattered tools: client details in a spreadsheet, plans in WhatsApp messages, check-ins in a notes app, payments remembered by hand. Nothing links a client to the plan they were given, the check-ins they submitted, or the progress they made.

Ares Coach App replaces that with one workflow:

1. Add a client and tag them.
2. Build a reusable plan (workout, nutrition, or cardio) and assign a copy to the client.
3. Review their check-ins against the plan and leave private notes.
4. Track body weight, measurements, photos, and compliance per plan type.
5. Renew their package when it expires.

The product is deliberately **coach-only in Release 1**. A client companion app, authentication, and a real backend are Release 2.

---

## What it does

All features below are implemented and working against local fixture data.

| Area               | Capability                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Clients**        | Create, search (currently tags/notes/plan titles/activity text; narrowing to name, phone, email only is coming in Milestone 10), filter by status, filter by multiple tags with AND semantics, sort by name or creation date, paginate, archive, reactivate, edit tags                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **Client page**    | Anchor screen with an info card, check-in streak, package status, and five sections: Overview, Progress, Check-ins, Plans, Notes. The Overview tab ends with the newest-first **Activity log** (latest 5 visible, Show all / Show latest 5 toggle, empty state `No activity yet.`)                                                                                                                                                                                                                                                                                                                                                                                                      |
| **Plan Builder**   | Create and edit reusable templates for three plan types, with per-type presets (workout splits, nutrition goals and styles, cardio types), exercise/meal ordering by drag and drop, assign-to-client with a checkpoint date and check-in frequency, and delete-template confirmation stating that assigned plans are copies and are not affected                                                                                                                                                                                                                                                                                                                                        |
| **Assigned plans** | Copy-on-assign, in-place editing of title, plan type, sub-type, tags and content, delete (stating that existing check-ins are kept), overdue checkpoint indicator, cadence badge with plain-words daily/weekly/monthly meaning; one active plan per client and type — assignment activates the new plan and deactivates its siblings, editing never changes activation                                                                                                                                                                                                                                                                                                                  |
| **Check-ins**      | Review inbox with status filter and changed-item counts, review modal with a diff grouped by plan type, "vs plan / vs previous" comparison, per-change coach notes, and a single "mark as reviewed" action per client                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **Progress**       | Body weight and measurement line charts, change-per-check-in bars, signed first-to-latest weight summary, progress photo gallery, add/edit/delete photos and measurements                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **Compliance**     | One card per plan type (workout, nutrition, cardio) with week / month / 90-day windows; shows two labelled numbers: item adherence and check-in cadence, each rendering `—` when its denominator is zero                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Subscriptions**  | Reusable coach offers (title, duration, price), assign-to-client that renews the package and reactivates an archived client, package expiry display                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **Notifications**  | Runtime `package_expired` and `plan_overdue` toasts generated once per app open from expired packages and overdue active plans (duplicates skipped by issue key); a bell button in the top bar with an active-notification count badge opens a slide-in toast panel (portaled to `document.body`, starts open only on desktop with 3 or fewer active notifications, collapsed otherwise and `inert` when closed, five-visible cap with overflow counter, session-only X and persisted "Don't show again"), plus a Notifications page with the full history, type filtering, and navigation to the related client; the coach-wide Show toast popups switch hides the bell and panel only |
| **Settings**       | Coach profile editing (name, email, bio up to 500 characters with a live counter; Add photo / Change photo button opening the hidden file picker, click the photo to open a modal viewer, Delete photo; stored as a data URL), the coach-wide Show toast popups switch, a display-only subscription tier badge, and a Language switch (English / العربية) with a loading overlay, persisted per browser                                                                                                                                                                                                                                                                                 |
| **Home**           | Active client count, estimated monthly revenue, and pending check-in count                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

**Plan content.** Workout plans carry exercises with sets, reps, rest interval, optional intensity (RPE, RIR, % of 1RM, combinable), rep tempo and notes. Nutrition plans carry calorie, macro and water targets plus meals with per-meal macros; saving is blocked when the meals do not sum to the targets. Cardio plans carry exercises with sets and either reps or duration.

**Design.** Black-and-white, token-driven system (shadcn/ui + Tailwind v4 CSS variables), dark mode (follows the system preference until the coach toggles it), Montserrat/Cabin typography (Beiruti/Tajawal for Arabic), glassmorphism limited to modals, toasts and the mobile sidebar. Keyboard navigation, visible focus rings and ARIA attributes are treated as requirements rather than polish.

**Arabic and RTL (9.9, follow-up hardening 2027-01-01).** The whole UI is translated (Modern Standard Arabic, agent-drafted, pending owner review) and mirrors in RTL: sidebar, icons, dialogs and charts (reversed X axis, right-side Y axis). English boots synchronously with no Arabic resources or fonts requested and no saved preference written at boot; Arabic fonts and locales download only when Arabic is selected, the switch in Settings shows a loader, and the choice is remembered so a later visit boots Arabic directly. A pre-paint script applies the saved theme and language direction before first paint and shows a localized boot loader; the main stylesheet stays a separate cached file (both the Option B inline-CSS trial and the critical-CSS-only alternative were measured and reverted, see `ENGINEERING_NOTES.md` §12). Displayed numbers and dates use Arabic-Indic digits; stored data, form inputs and date pickers stay Western so nothing in the data layer changes.

---

## Engineering highlights

- **One data seam.** Every read and every domain write goes through `src/data/*.ts`; nothing outside that folder touches the in-memory store. Coach custom tags are part of that seam too (`getCustomTags` / `getAllTags`), not a separate client store. The seam is designed so replacing fixtures with a real backend is a contained change rather than a rewrite.
- **Typed business outcomes.** Expected failures return `Result`/`ActionResult` values instead of throwing. The UI maps a `reason` to a toast, so no business case is handled by an exception.
- **Centralised query keys.** Every cache key comes from one factory module in `src/lib/queryKeys.ts`; there are no ad-hoc inline keys, so a mistyped key reference fails to compile instead of producing a silently stale cache.
- **A real diff engine.** Check-in review is computed from plan and log data by a standalone, framework-free module with two comparison modes and three plan types.
- **Copy semantics by construction.** Assigning a template deep-copies its content, so editing a template can never mutate a client's plan.
- **Defensive reads.** Every data read and mutation result is a deep copy (`structuredClone`), so cached query data never aliases the in-memory store.
- **Acyclic feature graph.** Ten feature modules with no import cycles, checked by `pnpm cycles` (`scripts/check-feature-cycles.mjs`) in the pre-push hook.
- **Route-level code splitting with measured results.** All 8 routes are lazy chunks behind a pending skeleton, with intent preloading, next-page Clients prefetch and measured before/after numbers in `ENGINEERING_NOTES.md` §12 (route JS on Home −59% gzip).
- **Shared query error and retry UI.** One `QueryErrorState` (`role="alert"` + **Try again**) and `retryFailedQueries` helper render per-screen failure recovery at 21 sites across 21 files; the helper is kept behind an `isError` guard because TanStack Query `refetch()` always runs `queryFn`; the global error toast remains the safety net.
- **Measured polish pass (9.5).** Duplication (jscpd) fell from 346 duplicated lines (1.79%) to 174 (0.86%); nested ternaries fell from 22 directly nested to 19 (28 root chains to 24 after remeasurement; an earlier 31 → 25 root-chain figure came from a scanner that was not kept and could not be reproduced); no non-UI class string exceeds 20 tokens; all 9.5 JS changes added 27,583 gzip bytes of JS (within the ≤ 50 KB budget) with reduced motion honoured. Numbers and method in `ENGINEERING_NOTES.md` §12 and §15.
- **CI on every push and pull request (9.8).** `.github/workflows/ci.yml` runs a `checks` job (lint, arbitrary-value check, feature cycles, type-check, format check, non-blocking Tailwind lint, unit tests with a coverage summary in the job summary), a `build` job and a Chromium / Firefox / WebKit E2E matrix against the production preview build. A `lint-staged` pre-commit hook formats and lints only staged files; the full gate set stays in the pre-push hook. The first hosted run was queued behind a GitHub Actions incident on 2026-12-31; every workflow command passed locally, including all 201 preview E2E tests across the three browsers.
- **Safe, fast boot (9.9 follow-up).** A small inline script in `index.html` applies the stored theme and language direction before first paint and shows a localized boot loader. The main stylesheet remains a separate cached file; the Option B trial that inlined it (2027-01-01) and the critical-CSS-only alternative (2027-01-02) were measured and reverted (`ENGINEERING_NOTES.md` §12). English boots synchronously, localStorage access is guarded against blocked storage (`src/lib/storage.ts`), and the i18n resources are typed without casts (`TranslationTree`). Final follow-up build: `index.html` 1,124 gzip B, 57 JS files / 451,991 gzip B, 2 CSS files / 22,060 gzip B (main 11,207 + lazy Arabic 10,853).

---

## Tech stack

| Layer         | Choice                                                                                                    |
| ------------- | --------------------------------------------------------------------------------------------------------- |
| Build         | Vite 8 (client-side SPA, no SSR)                                                                          |
| UI            | React 19 + TypeScript 6 (strict)                                                                          |
| Styling       | Tailwind CSS v4 (CSS-first, no config file) + shadcn/ui (Radix)                                           |
| Routing       | TanStack Router (file-based, type-safe)                                                                   |
| Server state  | TanStack Query                                                                                            |
| Client state  | Zustand (UI only)                                                                                         |
| Forms         | React Hook Form + Zod                                                                                     |
| Charts        | Recharts                                                                                                  |
| Animation     | Framer Motion (`LazyMotion` + `domAnimation`, reduced motion)                                             |
| Drag and drop | dnd-kit (keyboard accessible)                                                                             |
| Icons         | lucide-react                                                                                              |
| i18n          | i18next + react-i18next (English eager, Arabic lazy)                                                      |
| Fonts         | Self-hosted Montserrat, Cabin (Latin), Beiruti and Tajawal (Arabic, lazy) via `@fontsource/*`             |
| Data (v1)     | In-memory fixture store behind typed data functions                                                       |
| Tests         | Vitest + React Testing Library, Playwright (3 browsers), v8 coverage                                      |
| Quality       | oxlint, Prettier (+ Tailwind class sorting), Husky pre-commit (lint-staged) + pre-push, GitHub Actions CI |

Runtime dependencies are deliberately few: one router, one server-state cache, one UI-state library (Zustand), one chart library, one drag-and-drop library, one animation library (Framer Motion) and one i18n library (i18next; 9.9). Fonts are served from the app's own origin — no Google Fonts request; the Arabic fonts (Beiruti, Tajawal) are lazy chunks requested only when Arabic is active. Every route is code-split into its own chunk (9.4): the initial route JS is 145 KB gzip on Home and 180 KB on Clients, down from one 355 KB bundle, with a pending skeleton while a chunk loads and hover/focus preloading through `IntentLink`. The 9.5 code changes added 27,583 gzip bytes across the production JS bundles (39 → 40 files, 377,535 → 405,118 gzip bytes); 9.9 added 46,873 gzip bytes by the final follow-up build (40 → 57 files, 405,118 → 451,991 gzip bytes) — the i18next runtime, the app's i18n module and the Arabic resources all sit in lazy chunks that load only when Arabic is switched on, so an English session pays only the entry-chunk share (95,503 gzip B). The main stylesheet stays a separate cached file (`index-*.css`, 11,207 gzip B) and the lazy Arabic font stylesheet (10,853 gzip B) loads only when Arabic is active; inlining the main CSS was measured and reverted (Option B, `ENGINEERING_NOTES.md` §12).

---

## Architecture

The app is a single-page application. Data access is strictly one-directional: a route renders a feature component, the component calls a feature hook, the hook calls a data function, and only the data layer touches the in-memory store. Components never read the fixture store directly.

That is a boundary around data, not full isolation between features, but the feature import graph is now **acyclic**. Client Page composition lives in `features/client-page/` and shared plan editing in `features/plan-editing/`, so a feature can be reasoned about in dependency order. `pnpm cycles` runs `scripts/check-feature-cycles.mjs` (a Tarjan SCC check over `src/features/*`) and fails on any new feature-to-feature cycle. The remaining cross-feature edges form a DAG and are listed in `ENGINEERING_NOTES.md` §3.2.

```mermaid
flowchart TB
    subgraph SPA["Browser — Vite SPA"]
        SHELL["App shell<br/>Sidebar · TopBar · ToastHost · ActionToastHost"]
        ROUTES["Route components<br/>8 screens · TanStack Router"]
        FEAT["Feature modules (10)<br/>components + TanStack Query hooks"]
        CACHE["TanStack Query cache<br/>server state"]
        ZUST["Zustand stores<br/>UI state only"]
        DATA["Data-access layer<br/>10 modules · 53 typed functions"]
        MEM[("In-memory database<br/>seeded fixtures")]
        LIB["Cross-cutting lib<br/>query keys · query retry · cadence · Zod schemas · presets · i18n · utils"]

        SHELL --> ROUTES
        ROUTES --> FEAT
        FEAT -->|"useQuery / useMutation"| CACHE
        CACHE -->|"queryFn / mutationFn"| DATA
        FEAT -->|"UI state"| ZUST
        DATA -->|"read / mutate"| MEM
        FEAT -.->|"imports constants and schemas"| LIB
    end
```

**Why the seam matters.** The v1 data functions are synchronous and fixture-backed, but they are written as if they were a backend: typed inputs, typed results, no UI knowledge. When the real backend arrives, the components, hooks and business rules stay where they are.

**The layering rules are enforced by convention, not by the compiler.** `getDatabase()` and `seedDatabase()` are imported only inside `src/data/`; no component imports a data function directly; every read goes through a query hook. Mutations declare the cache keys they invalidate, including the compliance key for plan edits, deletes and assignments.

---

## Modules

Ten feature modules, each owning its components, hooks and pure logic. The import graph is acyclic and checked by `pnpm cycles`.

```mermaid
flowchart LR
    r0["/"] --> f1["clients"] & f4["check-ins"] & f6["subscriptions"] & f8["settings"]
    r1["/clients"] --> f1
    r2["/clients/:clientId"] --> f1 & f9["client-page"] & f6
    r3["/plan-builder"] --> f2["plans"] & f3["plan-builder"]
    r4["/check-ins"] --> f4
    r5["/notifications"] --> f7["notifications"]
    r6["/subscriptions"] --> f6
    r7["/settings"] --> f8

    f9 --> f1 & f2 & f4 & f5["progress"]
    f3 --> f1 & f10["plan-editing"]
    f2 --> f10
    f5 --> f4
    f4 --> f1 & f2
    f6 --> f1

    f1 --> d1["data/clients"]
    f2 --> d2["data/plans"]
    f3 --> d2
    f4 --> d3["data/checkIns"]
    f5 --> d3 & d4["data/progress"]
    f6 --> d5["data/subscriptions"]
    f7 --> d5 & d6["data/toasts"]
    f8 --> d9["data/coach"]
```

| Module          | Responsibility                                                                                              |
| --------------- | ----------------------------------------------------------------------------------------------------------- |
| `clients`       | Client list, filters, sorting, tags, create/archive/reactivate, info card                                   |
| `client-page`   | Client Page composition: Overview, Progress, Check-ins, Plans and Notes sections                            |
| `plans`         | Assigned plan cards (cadence copy), edit dialog, shared `DeletePlanDialog`                                  |
| `plan-editing`  | Shared plan editing UI: meta fields, content forms, form models, summaries, submit and sortable list editor |
| `plan-builder`  | Template list, create/edit, assign-to-client                                                                |
| `check-ins`     | Inbox, review modal, diff engine, check-in groups, stats, inbox skeleton                                    |
| `progress`      | Charts, photos, measurements, compliance cards                                                              |
| `subscriptions` | Offers CRUD, assign offer, client package card                                                              |
| `notifications` | Top-bar bell, portaled toast panel, notification list, dismiss actions                                      |
| `settings`      | Coach profile editing, toast popup preference, tier badge                                                   |

The shared `useCoach` hook lives in `src/hooks/useCoach.ts` (outside the feature modules), so every route and dialog reads the current coach through one query. `src/lib/checkInCadence.ts` holds the cadence labels and meanings consumed by assigned plan cards, and `src/lib/presetLabels.ts` (9.9) maps the canonical stored preset/cadence strings to localized display labels. `src/lib/queryRetry.ts` and `src/components/shared/QueryErrorState.tsx` provide the shared per-screen error state and retry helper. Other shared primitives added in 9.5: `CardActions`, `FormSubmitButton`, `MotionGrid` and `formatCountDelta`. Long components were split into subcomponents (`AssignPlanForm`, `MeasurementsContent`, `ProgressPhotosContent`, plus same-file subcomponents), and `buildClientSummaries` lives in `features/check-ins/checkInSummaries.ts`. The feature-level invalidation/offer helpers and shared skeleton components were reverted on 2026-12-26, so loading skeletons stay inline.

**Internationalization (9.9).** `src/i18n/` owns the i18n runtime: `i18n.ts` initializes i18next with the English resources bundled eagerly, `switchLanguage`/`bootstrapI18n` lazily register the Arabic resources and fonts (separate build chunks) and set `<html lang dir>`, `format.ts` renders Arabic-Indic display digits, and `locales/{en,ar}/` hold 12 namespaces each. Radix `Direction.Provider` mirrors the Radix components, and `src/features/progress/chartStyles.ts` mirrors the Recharts geometry. Stored data (client names, plan titles, exercises, notes) is never translated — only UI chrome, validation messages, chart labels, aria-labels and toasts.

`activityLog` is surfaced on the Client Page Overview tab (9.1): every data-layer mutation that changes a client-facing record writes a readable entry, except Plan Builder templates and no-op or failed mutations. `search` exists in the data layer but has no UI yet (scheduled for Milestone 10). `logCheckIn` stays in the contract, but manual check-in entry is deferred (2026-12-15) and has no UI in Release 1.

---

## Data model

There is no database in Release 1. The diagram below is the **logical model** defined by `src/data/types.ts`. Relationships are maintained by the data functions, not by foreign-key constraints, so a reference such as `CheckIn.planId` can outlive the plan it points to.

```mermaid
erDiagram
    COACH ||--o{ CLIENT : owns
    COACH ||--o{ PLAN : authors
    COACH ||--o{ SUBSCRIPTION_OFFER : creates
    COACH ||--o{ TOAST : receives
    CLIENT ||--o{ PLAN : "assigned plans"
    CLIENT ||--o{ CHECK_IN : logs
    CLIENT ||--o{ PROGRESS_PHOTO : has
    CLIENT ||--o{ BODY_MEASUREMENT : has
    CLIENT ||--o{ ACTIVITY_LOG_ENTRY : records
    CLIENT ||--o| CLIENT_PACKAGE : subscribes
    PLAN ||--o{ CHECK_IN : "reviewed per plan"
    SUBSCRIPTION_OFFER |o--o{ CLIENT_PACKAGE : "renews (optional)"
```

| Entity              | Purpose                          | Key fields                                                                                     |
| ------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------- |
| `Coach`             | Single mocked coach              | `name`, `email`, `bio`, `photoUrl`, `subscriptionTier`, `toastPopupsEnabled`                   |
| `Client`            | Client record                    | `coachId`, `isActive`, `tags`, `coachNotes`                                                    |
| `Plan`              | Template or assigned plan        | `clientId` (`null` = template), `type`, `subType`, `subSubType`, `tags`, `isActive`, `content` |
| `CheckIn`           | Per-plan review record           | `planId`, `source`, `reviewed`, one embedded log                                               |
| `ClientPackage`     | Mocked paid package              | `expiryDate`, `isActive`, `subscriptionOfferId`                                                |
| `SubscriptionOffer` | Reusable package the coach sells | `durationDays`, `price`                                                                        |
| `ProgressPhoto`     | Photo entry                      | `imageUrl`, `date`                                                                             |
| `BodyMeasurement`   | Measurement entry                | `waist`, `chest`, `hips`, `arms`, `thighs`                                                     |
| `ActivityLogEntry`  | Per-client audit trail           | `description`, `timestamp`                                                                     |
| `Toast`             | Notification                     | `type`, `triggerDate`, `dismissed`                                                             |

Notes:

- A plan with `clientId: null` is a Plan Builder template; assigning it creates a new plan with copied content.
- `Plan.content` is a union: workout exercises, nutrition targets and meals, or cardio exercises.
- A check-in embeds at most one workout, nutrition, or cardio log, with per-item status (`as_planned` or `changed`) and optional coach notes.
- Check-ins are kept when their plan is deleted, so a check-in can reference a plan that no longer exists. Those check-ins stay visible, marked `(deleted)`, with no diff because the plan content is gone.
- Every id is a UUID. Fixture rows use deterministic UUIDs so tests are stable.
- Coach custom tags are stored on the fixture database (`customTags: { coachId, tag }[]`) and merged by `getAllTags(coachId)` in the order presets → coach custom tags → tags already in use by that coach's clients, deduped case-insensitively.

---

## Check-in review flow

The review modal is the most complex interaction in the app. It builds a diff at render time from the plan and the client's logs — nothing is stored.

```mermaid
sequenceDiagram
    autonumber
    actor Coach
    participant Inbox as Check-in inbox
    participant Modal as Review modal
    participant Diff as Diff engine
    participant Notes as Coach-note mutation
    participant Review as Mark-reviewed mutation

    Coach->>Inbox: open /check-ins
    Inbox-->>Coach: client cards + status filter + changed counts

    Coach->>Modal: open a client's review
    Modal->>Diff: build changes (plan, check-in, previous, mode)
    Diff-->>Modal: changes grouped by plan type
    Note over Diff,Modal: Computed per render — never persisted

    Coach->>Modal: switch "vs plan" / "vs previous"
    Modal->>Diff: rebuild with the other mode

    Coach->>Modal: write a note on a change
    Modal->>Notes: update per-item coach note
    Notes-->>Modal: invalidate check-in queries

    Coach->>Modal: mark as reviewed
    Modal->>Review: mark all of the client's unreviewed check-ins
    Review-->>Inbox: invalidate → card updates
```

The diff engine lives in `src/features/check-ins/checkInDiff/`: builders for each plan type, previous-session comparison, formatting helpers, and no runtime dependency on React or the data layer (it imports domain types only). That is why it has its own unit tests and why adding a fourth plan type would be contained.

---

## Implementation notes

**Copy-on-assign.** `assignPlanToClient` creates a new plan and deep-copies the template's content with `structuredClone`. Editing the template afterwards leaves assigned plans untouched — intentional snapshot semantics.

**Computed diff.** A check-in stores what happened, not what differed, so changing how differences are presented never requires a data migration.

**Per-plan-type compliance.** Compliance is never blended into one client-level number. Each plan type has its own card and period selector, which shows two labelled numbers: **adherence** (items done as planned ÷ items logged) and **cadence** (due periods with at least one check-in ÷ periods due). Due periods come from the plan's check-in frequency and start date — local calendar days, Monday-start weeks or calendar months — and the window counts local calendar days including today (7 / 30 / 90). Two rules are deferred to a future version: counting a **positive change** as adherence, and excluding **rest/free days** from missed cadence periods (workout rest days; optional cardio/nutrition free days).

**Notifications.** A toast stores a static message and a `triggerDate`; elapsed time ("expired 3 days ago") is computed at render, so it does not become a new message every day. At most five are visible; dismissing stops the popup but keeps the item on the Notifications page. Toasts are generated at runtime by `syncCoachNotifications(coachId)`, which runs in the app shell once per app open: it archives expired packages and creates one `package_expired` toast per newly archived client, plus one `plan_overdue` toast per active assigned plan past its checkpoint date. A pure `toastIssueKey` (type + client + plan type + trigger date) prevents duplicates, so reloading the app never repeats a notification. A replaced (inactive) plan never raises a toast. The **Show toast popups** setting on `/settings` is a coach-wide boolean (`Coach.toastPopupsEnabled`): turning it off stops popups from rendering, while toasts are still generated and the Notifications page still lists every one.

**Settings.** Profile fields are validated at the boundary with Zod (`src/lib/validation/coach.ts`); the bio is trimmed and capped at 500 characters with a live counter, and a cleared bio or photo removes the field. The native file input stays hidden behind an **Add photo** (when empty) or **Change photo** (when a photo exists) button, and clicking the existing avatar opens a modal viewer. The photo is read through the shared `src/lib/imageFile.ts` helper (image type and 8 MB checks, the same helper used by `PhotoDropzone`) and stored as a data URL in v1. The subscription tier is shown as a badge only — changing it is deferred until the business model is final. The coach query uses its own `settingsKeys.coach()` key. `getCurrentCoach()` returns a deep copy (`structuredClone`) of the stored coach, so cached query data never aliases the fixture store. With React Query's default `structuralSharing: true`, an invalidation with unchanged values keeps the previous cached object, while a real change gives every mounted `useCoach` consumer new data and re-renders it — the intended trade-off for real-time updates.

**Client route safety.** The `:clientId` parameter is validated as a UUID before any query runs. An invalid id, an unknown client, and a client owned by another coach all render the same not-found state, so the UI never reveals whether an id exists. In Release 1 this is defence in depth, not access control.

**Cadence copy.** Each assigned plan card shows its check-in frequency badge (`Daily` / `Weekly` / `Monthly check-ins`) with the plain-words meaning underneath, sourced from `src/lib/checkInCadence.ts` (`CADENCE_LABELS`, `CADENCE_DESCRIPTIONS`). The module lives in `src/lib/` so the `plans` feature can import it without creating a feature cycle.

**Delete plan dialog.** One shared `DeletePlanDialog` handles both cases. For a template it reads `Delete template "{title}"?`, explains that only the template is deleted and assigned plans are copies that are not affected, and the action is `Delete template`. For an assigned plan it reads `Delete "{title}"?`, explains that existing check-ins are kept, and the action is `Delete plan`.

**Motion and reduced motion.** Framer Motion enters through `LazyMotion features={domAnimation} strict` and `MotionConfig reducedMotion="user"` in the root route. Route changes fade and slide 6 px over 180 ms, and the four card grids (Plan Builder, assigned plans, Check-ins inbox, Subscriptions) use `MotionGrid` / `MotionGridItem` with a 35 ms stagger and 8 px rise. CSS adds `--scale-press` (0.98) press feedback on `interactive-base` and collapses animation/transition durations and smooth scrolling under `prefers-reduced-motion: reduce`. No Lottie, no audio cues and no React Bits component were added; React Bits' `AnimatedList` needed extra `@hugeicons/*` icon packages, which were not justified. Vitest sets `MotionGlobalConfig.skipAnimations = true`.

---

## Error handling

Expected failures are values, not exceptions:

```ts
updatePlan(...)
// → { success: false, reason: 'plan_not_found' }
```

Components translate a `reason` into an action toast. Validation errors are handled at the form boundary with Zod and rendered per field with `role="alert"` and `aria-invalid`.

Unexpected failures are covered too:

- a top-level `ErrorBoundary` wraps the shell and resets when the route changes;
- every route has an error screen (`RouteError`) with a **Try again** action and a **Go to Home** link, and the sidebar stays usable when only the page fails;
- unknown URLs render a **Page not found** screen;
- the global Query and Mutation caches surface unexpected failures as one non-blocking error toast, deduplicated by message. A failed background refresh keeps the cached data on screen and does not toast; a mutation always does.

Per-screen query error states are now shared across the app (9.5): `QueryErrorState` renders a `role="alert"` message with a **Try again** action, and `retryFailedQueries` refetches only the queries in an error state (10 call sites use the helper; the rest call `refetch()` directly). It is used at 21 sites across 21 files covering Home, Clients, Client Page, Plan Builder, Check-ins, Notifications, Subscriptions and Settings. A few secondary lookups (for example the tag options) still rely on the global error toast.

---

## Testing

| Level                | Tool                                   | Current state                                                                                                                                                                                                  |
| -------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit and integration | Vitest + React Testing Library + v8    | **525 of 525 tests passing** in 63 files (501 after 9.8). Coverage (measured 2027-01-01): **86.16% statements, 75.85% branches, 85.72% functions, 87.33% lines**                                               |
| End-to-end           | Playwright (Chromium, Firefox, WebKit) | **67 of 67 tests passing in each browser (201/201 total)**; includes axe accessibility checks on all 8 routes in English and Arabic, light and dark; CI runs all three browsers against the production preview |

The user journeys and the list of which journey has an E2E test live in **[docs/USER_JOURNEYS.md](docs/USER_JOURNEYS.md)**.

The unit suite covers the data layer, the diff engine, stats, filters, sorting, validation schemas, and the stores. Integration tests render the real router with `createMemoryHistory`, a fresh `QueryClient`, and a reseeded database, so they exercise the same wiring as the app. The 9.1 activity-log change added data tests for every logged event and its no-op guards, hook invalidation tests, and Client Page Overview integration tests for the latest-5 toggle and empty state. The 9.2 toast-panel change added tests for the default-open rule, bell labels and badge, portal mounting, Escape focus return, session-only X, persisted dismissal, the five-visible queue, empty state, live region and popups-off behaviour at unit, integration and E2E levels. The 9.3 architecture change added 20 copy-isolation tests (`tests/unit/data/copyIsolation.test.ts`) and two plan-deletion invalidation cases in `tests/unit/features/plans/planMutationInvalidation.test.tsx`. The 9.4 performance change added `IntentLink` and `RoutePending` unit tests, `useClients` unit tests for the shared query options and next-page prefetch, Clients prefetch integration cases, and an E2E spec that proves the pending skeleton shows while a delayed client-page chunk loads. The 9.5 UI polish change added `QueryErrorState` unit tests (2), integration tests for Home retry recovery and progress-photo retry reload (`tests/integration/queryErrorStates.test.tsx`), direct cadence-copy tests for `PlanCard` (3-row `it.each` plus the null-frequency case), `checkInSummaries.test.ts` (4), an inert closed-panel tab-order test in `ToastHost.test.tsx`, and a template delete-copy test in `planBuilder.test.tsx`; the assigned-plan delete assertion was updated to the new copy. No E2E spec was added in 9.5; the existing 21 specs stay green (the pending-fallback regex in `clientsPage.spec.ts` was corrected to match the Vite dev query string, a test-only fix).

The 9.7 test-infrastructure change added the coverage tool and the cross-browser projects (13 new unit/integration tests, plus 6 new E2E tests across 4 specs). Coverage (`pnpm test:coverage`) uses `@vitest/coverage-v8` with `src/**/*.{ts,tsx}` included and `src/routeTree.gen.ts`, `src/main.tsx`, `src/data/types.ts` and `src/data/fixtures/**` excluded; `src/components/ui/**` stays included. Vitest pins `TZ=Africa/Cairo` so the DST tests do not depend on the machine's timezone. New tests cover the cadence copy, check-in grouping and comparison deltas, the carbs and fat whole-number validation messages, the 90-day compliance window, non-image and oversized profile-photo rejection, both daylight-saving changes (April 23-hour day, October 25-hour day) in the streak and compliance calendars, and a `window.scrollTo` stub in `tests/setup.ts` (called by TanStack Router's scroll restoration during integration navigation; no app code calls it). Progress photo and measurement dates now display through `formatDateOnly`, which reads the stored calendar date directly so it does not shift a day in timezones west of UTC; the renewal date picker's minimum also uses the local date. The loading-fallback E2E test now holds the delayed chunk with an explicit promise gate instead of a fixed timer, and Playwright points at `http://127.0.0.1:5173` so Firefox cannot hit an IPv6-only dev server. The new E2E specs cover Home metrics, the Check-ins review flow and deleted-plan retention, progress measurements/photos, the 90-day compliance switch, tag filtering and name sorting. Cross-browser result: **44/44 passed in Chromium, Firefox and WebKit (132 total)**.

The 9.5c audit fixes added a query-cache assertion that a non-UUID Client Page id creates no client query, a food-item add/remove test for the nutrition plan form, a check-in body-weight test for a nutrition log without a weight, DatePicker typing/clearing/external-update tests (3), and dialog reopen-reset tests for client tags and progress photos (2); the check-ins integration test also asserts the saved-note label after refresh, and the progress preview `alt` locators in unit and E2E specs were updated to `Progress preview`. No E2E spec was added; the 44 existing specs pass.

The 9.8 CI change added no application tests. It added `.github/workflows/ci.yml` (`checks`, `build`, and a three-browser E2E matrix against the production preview), `scripts/coverage-summary.mjs` (writes the coverage table into the GitHub job summary), a `lint-staged` pre-commit hook (Prettier, oxlint and the arbitrary-value check on staged files) and a CI switch in `playwright.config.ts` (preview server on port 4173, `Africa/Cairo` timezone, two retries). The first hosted run was held in the queue by a GitHub Actions incident on 2026-12-31; the workflow commands were verified locally (`pnpm test:coverage` 501/501, 132/132 cross-browser E2E against the preview build, build ok). On the 2027-01-01 follow-up tree the same CI steps passed locally (`pnpm test:coverage` 525/525, 201/201 cross-browser E2E against the preview build, after the test-only `clientsPage.spec.ts` chunk-gate fix described below).

The 9.9 Arabic/RTL change added 16 unit/integration tests (i18n init/switch/persistence, Arabic-Indic digit formatting, dynamic validation messages, the `LanguageSection` switch component, an Arabic check-in-delta case and a Settings language-switch integration case) and 21 E2E tests: `tests/e2e/arabicRtl.spec.ts` (5 — loader overlay, persistence across reload, zero Arabic font requests before the switch, RTL sidebar and Arabic screens, mirrored charts with Western date inputs) and 16 more axe cases in `tests/e2e/a11y.spec.ts` (English/Arabic × light/dark × 8 routes, still 0 serious/critical). Existing English assertions were kept verbatim, so the whole prior suite passes unchanged in English. The 2027-01-01 follow-up hardening added 8 unit tests (`src/lib/storage.ts` safe reads/writes, `uiStore` system-dark default, saved overrides, invalid stored value, toggle and blocked storage, and typed i18n resource boot), 2 E2E tests in `appShell.spec.ts` (system-dark default, saved-light override) and stronger Arabic asset tracking in `arabicRtl.spec.ts` (all Arabic chunks, stylesheets and fonts, not only woff2, must stay unrequested until the switch). Running the suite in CI mode against the production preview also surfaced a test-only issue in `clientsPage.spec.ts`: its chunk-delay regex blocked the preloaded route-definition chunk too, which stalls the app at the boot loader; the test now reads the preloaded chunk from `/` and delays only the lazy page chunk, so it passes on both the dev server and the preview. To reproduce the CI browser run locally, run `pnpm build` and then `$env:CI='1'; pnpm exec playwright test` (Playwright serves `pnpm preview` on port 4173).

The unit suite is green. Checkpoint dates in the plan tests are computed relative to today, so the suite no longer breaks when a hardcoded date expires. E2E navigation is scoped to the sidebar landmark. The 9.2 toast panel replaced the always-visible stack with a header bell and a panel that starts collapsed when there are more than 3 active notifications, so the previous two E2E failures (`planBuilder.spec.ts` and the client activity test in `clientsPage.spec.ts`, both caused by the stack overlapping the Client Page tabs at 1280×720) are now green without dismissing toasts in the tests. The E2E specs cover the app shell, the 404 screen, clients, plan building, subscriptions, notifications (including the bell panel, a reload check that the runtime sync creates no duplicate notification), settings (profile photo add and viewer, profile editing, and turning popups off and on while notifications remain on the Notifications page), the toast panel itself (Escape focus return, mobile collapsed default, no horizontal overflow, popups-off removes the bell), and since 9.6 accessibility: axe on every route in both themes plus the skip-to-content flow.

Automated accessibility testing arrived in 9.6 (2026-12-27) and was extended to Arabic in 9.9: `tests/e2e/a11y.spec.ts` runs axe (`@axe-core/playwright`) on all 8 routes in English and Arabic, light and dark mode, and fails on serious/critical violations (currently 0 in all 32 combinations), plus a skip-to-content test (on WebKit the test focuses the link directly because Safari's default Tab traversal skips links); the oxlint `jsx-a11y` plugin is part of `pnpm lint`. A manual screen-reader walkthrough is deferred to Milestone 10 (2026-12-29; tracked in the engineering notes debt register). The failures the 2026-12-08 Lighthouse check measured were fixed in the A11y fixes task: all 16 route and theme runs scored 1.00 on 2026-12-11.

---

## Getting started

### Prerequisites

- Node.js 20.19 or newer (developed on Node 24)
- pnpm (developed with pnpm 11)

### Install and run

```bash
pnpm install
pnpm dev
```

Open <http://localhost:5173>. The app starts with seed data: one mocked coach, several clients with plans, check-ins, progress records, packages and notifications.

There are **no environment variables** in Release 1 and no external services to configure. Data lives in memory; reloading the page resets everything to the fixtures.

### Live demo

- **URL:** <https://ares-coaching-dashboard.vercel.app/>
- **Hosting:** Vercel, as a static site.
- **Branch:** deployed from `develop` for now, until the merge into `main` (this will change).
- **Data:** still the in-memory fixtures; reloading resets everything. There is no backend, no login and no real payment processing.

### Scripts

| Command                 | What it does                                                             |
| ----------------------- | ------------------------------------------------------------------------ |
| `pnpm dev`              | Start the Vite dev server                                                |
| `pnpm build`            | Type-check the project and build for production                          |
| `pnpm preview`          | Serve the production build locally                                       |
| `pnpm lint`             | Run oxlint                                                               |
| `pnpm lint:tailwind`    | Lint Tailwind classes against the design tokens                          |
| `pnpm lint:arbitrary`   | Block arbitrary Tailwind values outside `src/components/ui`              |
| `pnpm format`           | Format with Prettier                                                     |
| `pnpm format:check`     | Verify formatting                                                        |
| `pnpm typecheck`        | Run the project-references type check                                    |
| `pnpm test`             | Run unit and integration tests                                           |
| `pnpm test:coverage`    | Run unit tests with v8 coverage (text, HTML and JSON summary)            |
| `pnpm coverage:summary` | Print the coverage table and append it to `GITHUB_STEP_SUMMARY` when set |
| `pnpm test:e2e`         | Run Playwright in Chromium (starts the dev server)                       |
| `pnpm test:e2e:all`     | Run Playwright in Chromium, Firefox and WebKit                           |
| `pnpm cycles`           | Check `src/features/*` for import cycles                                 |

A Husky `pre-commit` hook runs `lint-staged`: Prettier, oxlint and the arbitrary-value check on staged files only. The `pre-push` hook runs lint, Tailwind lint, the arbitrary-value check, the feature-cycle check, type-check, format check, the unit suite and the Chromium E2E suite. GitHub Actions (`.github/workflows/ci.yml`) runs lint, the arbitrary-value check, the feature-cycle check, type-check, format check, non-blocking Tailwind lint, unit tests with coverage, a production build and the three-browser E2E suite against the preview build on every push and pull request.

---

## Development workflow

**Gitflow.** `main` ← `release/*` ← `develop` ← `feature/*`; `hotfix/*` branches from `main`. Work never goes directly onto `develop`.

**Conventional Commits.** `feat:`, `fix:`, `chore:`, `refactor:`, `test:`, `docs:` — one logical change per commit, single-line subjects.

**Quality gates.** Every task runs lint, format check, type-check, unit tests, and E2E, and reports all five with counts. A task is not complete while a gate is failing.

**Spec first.** `SPEC.md` is the source of truth for features, data shapes and the data-access contract. `AGENTS.md` governs code and process. `PROJECT_CONTEXT.md` holds roadmap status and decisions. If the code and the spec disagree, the spec wins and the difference is resolved explicitly.

**Documentation sync.** `README.md` and `ENGINEERING_NOTES.md` are updated in the same change as the code they describe. Each opens with a document-status block, and the impact check is defined in `AGENTS.md` §6.1.

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the workflow, feature checklist, data-access conventions, tests, dependency direction and accessibility guidance.

---

## Limitations and roadmap

### Current limitations

- **No authentication.** Release 1 runs as a single mocked coach. Every route is accessible; the client-page ownership check is defence in depth, not access control.
- **Mocked data.** Everything resets on reload. There is no persistence and no backend.
- **Coach-only.** There is no client app, no client login, and no self-submitted check-ins.
- **CI without branch protection.** GitHub Actions verifies every push and pull request, but the repository does not block merges on a red run (owner decision in 9.8); the pre-push hook remains the local gate. A live demo is deployed from `develop` (see [Live demo](#live-demo)).
- **Open issues (recorded 2026-12-20; fixes are in Milestone 9.11 unless noted).**
  - The Client Page has **no client status badge**, so an archived client looks fully active on their own page.
  - Manual Reactivate restores only the client: a client whose package expired becomes Active while the package card still shows Expired / Renew package.
  - **Renew package** only opens a single date picker: it does not use subscription offers and does not change the start date or the copied offer title.
  - Archive and Reactivate refresh only the client lists, client details and the activity log — not the package or toast data. This is harmless today.
  - A **Client renewal flow** (confirmation with the last offer, an offer-list modal with a manual date option, and one shared Reactivate/Archive modal) plus a client status badge on the Client Page are scheduled for **Milestone 9.11** (moved from Milestone 10 on 2026-12-29).
- **Settings limitations.** The coach's own subscription tier is a display-only badge; changing it and billing are deferred until the business model is final. Toast/notification audio cues are not scheduled. The profile photo is stored as a data URL in v1, like progress photos.
- **Data functions without UI.** Global search is implemented in the data layer but not surfaced yet; the Home search box is still a v1 scope item and is **coming in Milestone 10** (together with narrowing the Clients-list search to name, phone and email only). **Manual check-in entry is deferred** (2026-12-15): it only matters for a client who refuses the client app. `logCheckIn` stays in the contract for the future task. The activity log shows its latest 5 entries with a Show all / Show latest 5 toggle; a scrollable box with infinite loading is deferred, and the seeded fixture activity text keeps its original wording until a later docs/cleanup task normalises it to the runtime style.
- **Compliance rules deferred.** Adherence counts only `as_planned` items today; a future version will also count a changed item whose change is an improvement. Cadence expects every due period today; a future version will exclude workout rest days and optional cardio/nutrition free days. Both rules are documented in `SPEC.md` §3.8. A known compliance cadence issue is under review after Milestone 9; no code change is approved. In-progress periods count as due; weekly/monthly windows widen the first period outward and the timestamp filter drops check-ins before period matching (a weekly plan in the 7-day window can show 0 of 2 even with a check-in six days ago); the card appears for inactive plans while the rates use only the active plan.
- **Route-splitting trade-offs.** All 8 routes are code-split (9.4), so a fast unthrottled desktop load pays roughly 250 ms extra for the chunk round trips compared with the old single bundle (CDP-measured LCP 136–184 ms → 392–408 ms), and Lighthouse's _simulated_ mobile LCP is not comparable across the two builds (0.75 s single-bundle vs 2.5 s split, while the real throttled CDP run improved 2.56 s → 2.06 s on Home). The heaviest chunk is the Client Page at 357 KB gzip (Recharts + date picker); byte and metric budgets are not defined for routes.
- **Motion trade-offs (9.5).** Framer Motion is included through `LazyMotion` + `domAnimation` only, and all 9.5 JS changes added 27,583 gzip bytes to the production bundles (39 → 40 files; 377,535 → 405,118 gzip bytes), within the ≤ 50 KB animation budget. The animation budget is a task budget, not a continuous CI check. `MotionConfig reducedMotion="user"` and the CSS media query handle reduced motion; Vitest skips animations so tests stay stable.
- **Arabic trade-offs (9.9).** The Arabic copy was drafted by the coding agent and is pending a native review pass. Only English and Arabic exist; other languages wait for v2/v3. Stored data (client names, plan titles, exercises, notes, fixture content) is never translated, and inputs stay Western (`YYYY-MM-DD`, Western digits) — only displayed chrome localizes, so the data layer and all stored strings are unchanged. The i18n runtime and follow-up add 46,873 gzip bytes of JS (40 → 57 files, 405,118 → 451,991 gzip B), but the i18next runtime, the Arabic resources and the Arabic fonts are lazy chunks that load only when Arabic is active. Option B (inlining the main stylesheet) was measured and reverted on 2027-01-01: it removed one render-blocking CSS request but grew `index.html` to 12,346 gzip B (+11,570 B) for a near-neutral Lighthouse result (mobile Home 91 → 92, mobile Clients 88 → 88, tablet/desktop unchanged), so the main CSS stays a separate cached file; the pre-paint theme/language script and boot loader are kept. A critical-CSS-only alternative (1,315 B inline block + async main stylesheet) was measured on 2027-01-02 and reverted too: mobile Performance 92 → 91 (Home) and 88 → 87 (Clients), worse TBT and Speed Index despite ~310 ms faster FCP, HTML +528 gzip B (§12 in `ENGINEERING_NOTES.md`).

### Roadmap

| Milestone    | Scope                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T1           | Restore both test suites (including the date-dependent tests), fix the toast overlay, complete compliance invalidation, add missing tests — **done**                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| T2           | Custom tags in the data layer, self-hosted fonts, arbitrary values, file splits, dead code and unused dependencies — **done**; the remaining type leftovers finish in T2b                                                                                                                                                                                                                                                                                                                                                                                                                 |
| T1d          | Toast dismiss semantics, the empty expiry-sweep invalidation, component tests for the tag, progress and plan dialogs, and E2E plus the arbitrary-value check in the pre-push hook — **done**                                                                                                                                                                                                                                                                                                                                                                                              |
| T2b          | Finish the T2 leftovers: the last `any`, the three Recharts casts, the duplicated constants/helpers and `setup.test.tsx` — **done**                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| A11y fixes   | Fix the measured contrast failures, the heading order on three pages and the Notifications card label; Lighthouse before and after — **done**                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| T1c          | Top-level Error Boundary, 404 page and route error component, global query/mutation `onError` action toast — **done**                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| T1b          | Runtime `package_expired` and `plan_overdue` toasts, one per issue, no duplicates — **done**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| T4           | Enforce one active plan per client and plan type: editing a plan never changes `isActive`; only assignment makes a plan live — **done**                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| C2           | Compliance shows two numbers per plan type: adherence and cadence — **done** (positive-change and rest-day rules deferred)                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| T3           | Manual check-in entry — **deferred 2026-12-15**; only needed when a client refuses the client app (Release 2)                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| T5           | Edge cases: DST streak, whole-number nutrition targets, deleted-plan check-ins, pagination clamp — **done**                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Cleanup      | Delete `readme-setup.md` once its findings are covered — **done** (2026-12-16; the checklist lives in `PROJECT_CONTEXT.md` §9)                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Milestone 8  | Coach profile editing, toast popup switch, display-only tier badge — **done** (2026-12-16; tier change + audio cues deferred)                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Milestone 9  | **9.1 activity log done** → **9.2 toast panel with a bell icon done** → **9.3 architecture done** → **9.4 performance done (2026-12-22)** → **9.5 UI polish done (2026-12-26)** → **9.6 accessibility done (2026-12-27)** → **9.7 test infrastructure done (2026-12-28)** → **9.5b best-practice audit done (2026-12-29)** → **9.5c audit fixes done (2026-12-30)** → **9.8 CI done (2026-12-31)** → **9.9 Arabic and RTL done (2026-12-31) + follow-up hardening done (2027-01-01)** → 9.10 Lighthouse 100 pass → 9.11 Client status and renewal flow → 9.12 release and merge to `main` |
| Milestone 10 | Deferred features and small fixes (after 9.12; order to be set): global search on Home (v1 scope, coming later), Home page widgets, manual check-in entry, the manual screen-reader pass (deferred from 9.6 on 2026-12-29), compliance "current period" rule, plan version history, template-count cap, client ordering, changing the coach tier, audio cues, Release 2 work                                                                                                                                                                                                              |
| Release 2    | Supabase backend, authentication, client companion app, external notifications                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

**Priorities until the merge to `main` (2026-12-20):** polish, refactoring and optimization, and evidence for CV keywords — CI, Lighthouse, coverage, cross-browser tests, code splitting, accessibility, and Arabic/RTL support. New features and small fixes wait for **Milestone 10**.

---

## License

MIT © 2026 mohamed sami. See [LICENSE](./LICENSE).
