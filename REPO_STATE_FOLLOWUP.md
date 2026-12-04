# REPO_STATE_FOLLOWUP.md — Ares follow-up audit

> Read-only audit of the repo as it stands on 2026-11-27.
> Branch: `feature/milestone-7-subscriptions-notifications`, HEAD `f92b27d` (same commit as `develop`).
> Milestone 7 work is **uncommitted** (see §15). Part A of this task edited `SPEC.md` and `AGENTS.md` only.
> Every statement below was checked in the code. Anything I could not verify is marked **Unknown** and repeated in **Questions**.

**Status 2026-12-04:** kept unchanged as historical evidence (the audit below describes 2026-11-27). The repository has moved to `cd6c1eb` plus the Milestone 7 working tree; current state lives in `REPO_STATE.md`. Delete this file when T2 finishes (`PROJECT_CONTEXT.md` §6).

---

## 1. Folder structure

### Real tree

```
F:\coding\Ares\
├── .gitattributes
├── .gitignore
├── .oxlintrc.json
├── .prettierrc
├── AGENTS.md
├── components.json
├── index.html
├── LICENSE
├── opencode.json
├── package.json
├── playwright.config.ts
├── pnpm-lock.yaml
├── README.md
├── REPO_STATE.md
├── SPEC.md
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
├── tsconfig.test.json
├── vite.config.ts
├── .github/                     ← MISSING (no CI files anywhere)
├── docs/
│   └── design-system/.gitkeep   ← only a placeholder; no .md files
├── .opencode/
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   └── skill/                   ← singular, six SKILL.md files
│       ├── accessibility-security-review/SKILL.md
│       ├── component-generator/SKILL.md
│       ├── data-access-function/SKILL.md
│       ├── gitflow-release/SKILL.md
│       ├── tailwind-design-system/SKILL.md
│       └── test-writer/SKILL.md
├── src/
│   ├── App.css                  ← not imported anywhere (dead file)
│   ├── App.tsx
│   ├── index.css                ← not imported anywhere (dead file)
│   ├── main.tsx
│   ├── routeTree.gen.ts         ← generated
│   ├── components/
│   │   ├── layout/  PageContainer, Sidebar, SidebarDrawer, TopBar
│   │   ├── shared/  FilterChip, FormField, FormSubmitButton, SortableItem, TimeUnitInput
│   │   └── ui/      ActionToastHost, alert-dialog, badge, button, carousel, date-picker,
│   │                dialog, input, label, pagination, popover, segmented, select,
│   │                skeleton, table, tabs, textarea
│   ├── data/
│   │   ├── activityLog.ts, checkIns.ts, clients.ts, coach.ts, plans.ts,
│   │   │   progress.ts, search.ts, subscriptions.ts, toasts.ts, types.ts
│   │   └── fixtures/  ids.ts, index.ts, seed.ts
│   ├── features/
│   │   ├── check-ins/
│   │   │   ├── checkInCadence.ts, checkInStats.ts
│   │   │   ├── checkInDiff/  builders, cardio, formatting, index, lastSession,
│   │   │   │                nutrition, types, utils, workout
│   │   │   ├── components/  CheckInCard, CheckInChangesList, CheckInInbox,
│   │   │   │                CheckInsSection, ClientCheckInModal
│   │   │   └── hooks/  useAllCheckIns, useCheckIns, useMarkCheckInReviewed,
│   │   │                useMarkClientCheckInsReviewed, useUpdateCheckInItemCoachNote
│   │   ├── clients/
│   │   │   ├── clientFilters.ts, clientSort.ts
│   │   │   ├── components/  ArchiveClientDialog, ClientInfoCard, ClientNotesSection,
│   │   │   │                ClientOverviewSection, ClientPagination, ClientTable,
│   │   │   │                EditClientTagsDialog, NewClientDialog, NewClientForm,
│   │   │   │                ReactivateClientDialog, TagPicker
│   │   │   └── hooks/  useAllTags, useArchiveClient, useClient, useClients,
│   │   │                useCreateClient, useReactivateClient, useUpdateClientNotes,
│   │   │                useUpdateClientTags
│   │   ├── notifications/
│   │   │   ├── components/  NotificationItem, ToastHost
│   │   │   └── hooks/  useActiveToasts, useDismissToast, useNotifications
│   │   ├── plan-builder/
│   │   │   ├── components/  AssignPlanDialog, NewPlanDialog, PlanMetaFields,
│   │   │   │                PlanTemplateCard, PlanTypePicker
│   │   │   └── hooks/  useAssignPlanToClient, useCreatePlanTemplate, usePlanTemplates
│   │   ├── plans/
│   │   │   ├── components/  CardioContentForm, ClientPlansSection, EditPlanDialog,
│   │   │   │                MealItemsField, NutritionContentForm, PlanCard,
│   │   │   │                PlanContentForm, PlanContentSubmit, PlanContentSummary,
│   │   │   │                SortableListEditor, WorkoutContentForm
│   │   │   └── hooks/  useDeletePlan, usePlansForClient, usePlansForCoach, useUpdatePlan
│   │   ├── progress/
│   │   │   ├── components/  AddBodyMeasurementDialog, AddProgressPhotoDialog,
│   │   │   │                BodyWeightSection, ClientProgressSection, ComplianceCard,
│   │   │   │                MeasurementFields, MeasurementsSection, PhotoDropzone,
│   │   │   │                ProgressPhotosSection
│   │   │   └── hooks/  useAddBodyMeasurement, useAddProgressPhoto, useBodyMeasurements,
│   │   │                useComplianceRate, useDeleteBodyMeasurement, useDeleteProgressPhoto,
│   │   │                useProgressPhotos, useUpdateBodyMeasurement, useUpdateProgressPhoto
│   │   ├── settings/
│   │   │   ├── components/.gitkeep
│   │   │   └── hooks/useCoach.ts
│   │   └── subscriptions/
│   │       ├── components/  AssignOfferDialog, ClientPackageCard, CreateOfferDialog,
│   │       │                EditOfferDialog, OfferFormFields, RenewPackageDialog,
│   │       │                SubscriptionOfferCard
│   │       └── hooks/  useAssignSubscriptionOffer, useCheckAndArchiveExpiredPackages,
│   │                    useClientPackage, useCoachSubscription, useCreateSubscriptionOffer,
│   │                    useDeleteSubscriptionOffer, useRenewClientPackage,
│   │                    useSubscriptionOffers, useUpdateSubscriptionOffer
│   ├── hooks/useHasChanges.ts
│   ├── lib/
│   │   ├── pages.ts, planPresets.ts, queryClient.ts, queryKeys.ts, utils.ts
│   │   └── validation/  client.ts, plan.ts, progress.ts
│   ├── routes/
│   │   ├── __root.tsx, index.tsx, routeTree.gen.ts
│   │   ├── check-ins/index.tsx
│   │   ├── clients/index.tsx, clients/$clientId.tsx
│   │   ├── notifications/index.tsx
│   │   ├── plan-builder/index.tsx
│   │   ├── settings/index.tsx
│   │   └── subscriptions/index.tsx
│   ├── stores/  actionToastStore, tagStore, toastStore, uiStore
│   └── styles/globals.css
└── tests/
    ├── setup.ts
    ├── e2e/  appShell.spec.ts, clientsPage.spec.ts, planBuilder.spec.ts
    ├── integration/  app, checkIns, clientPage, clientPlans, clientsList, planBuilder (.test.tsx)
    └── unit/
        ├── components/segmented.test.tsx
        ├── data/  activityLog, checkIns, clients, coach, plans, progress, search,
        │          subscriptions, toasts (.test.ts)
        ├── features/  check-ins, clients, notifications, plans, progress
        ├── lib/formatElapsed.test.ts
        ├── setup.test.tsx
        └── stores/  actionToastStore, toastStore, uiStore (.test.ts)
```

### Comparison with SPEC §5

**Match**

- `src/main.tsx`, `src/App.tsx`, `src/routes/*` layout and URLs, `src/styles/globals.css`.
- `src/data/*` file list is exactly what SPEC §5 lists, plus `fixtures/{ids,index,seed}.ts`.
- `getCurrentCoach` lives in `src/data/coach.ts` (Match).
- `searchAll` lives in `src/data/search.ts` (Match).
- `src/lib/{pages,planPresets,queryClient,queryKeys,utils}.ts` and `src/lib/validation/` (Match).
- `tests/{unit,integration,e2e}` (Match).
- `components/layout/` and `components/shared/` exist (Match).

**Differs**

- `features/*/types.ts` — SPEC lists a `types.ts` per feature (`clients`, `plans`, `plan-builder`, `check-ins`). The only feature-level `types.ts` is `src/features/check-ins/checkInDiff/types.ts`. All domain types live in `src/data/types.ts`; hook input types live inside hook files.
- `features/subscriptions/` exists (components + hooks) but is **not in SPEC §5**.
- `features/check-ins/checkInDiff/` (9 files), `checkInCadence.ts`, `checkInStats.ts` are not in SPEC §5.
- `features/clients/clientFilters.ts` and `clientSort.ts` are not in SPEC §5.
- `components/shared/` also has `FilterChip`, `FormField`, `FormSubmitButton` (SPEC lists only `SortableItem`, `TimeUnitInput`).
- `components/ui/` has no `card.tsx` and no `toast.tsx`; it does have `ActionToastHost.tsx`, `alert-dialog`, `carousel`, `popover`, `segmented`, `tabs`, `textarea`, `pagination`. SPEC's primitive list is illustrative and does not match one-to-one.
- `stores/` has `actionToastStore.ts` and `tagStore.ts` in addition to `uiStore`/`toastStore`.
- `src/hooks/useHasChanges.ts` is not in SPEC §5.
- `src/App.css` and `src/index.css` exist but are never imported (`src/main.tsx` imports only `./styles/globals.css`).
- `docs/design-system/` contains only `.gitkeep`; the six `.md` files SPEC §5 expects are **Missing**.
- `.opencode/skill/` is singular; `PROJECT_CONTEXT.md` §6 says `.opencode/skills/`.
- Root has no `.github/` and no CI config (expected until the last milestone).
- Root has extra `REPO_STATE.md`, `opencode.json`, `components.json`, `pnpm-lock.yaml`, `tsconfig.test.json` (not listed in SPEC §5).

**Verdict: Differs** (intended-vs-actual gap; SPEC now carries an "intended structure" note pointing here).

---

## 2. Types in `src/data/types.ts`

Real definitions (`F:\coding\Ares\src\data\types.ts`):

```ts
export interface Client {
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

export interface Plan {
  id: string
  coachId: string
  clientId: string | null
  type: PlanType
  title: string
  subType: string | null
  subSubType: string | null
  tags: string[]
  checkpointDate: string | null
  checkInFrequency: CheckInFrequency | null
  isActive: boolean
  content: WorkoutPlanContent | NutritionPlanContent | CardioPlanContent
  createdAt: string
}

export interface CheckIn {
  id: string
  clientId: string
  planId: string
  date: string
  source: CheckInSource // 'client_submitted' | 'coach_manual'
  reviewed: boolean
  reviewedAt?: string
  workoutLog?: WorkoutLogEntry
  nutritionLog?: NutritionLogEntry
  cardioLog?: CardioLogEntry
  coachNotes?: string
}

export interface WorkoutLogEntry {
  exercises: ExerciseLogEntry[]
}

export interface NutritionLogEntry {
  meals: MealLogEntry[]
  water: number
  bodyWeight?: number
  notes?: string
}

export interface CardioLogEntry {
  exercises: CardioExerciseLogEntry[]
}

export interface ClientPackage {
  id: string
  clientId: string
  startDate: string
  expiryDate: string
  isActive: boolean
  subscriptionOfferId?: string | null
  subscriptionOfferTitle?: string | null
}

export type ToastType = 'plan_overdue' | 'package_expired'

export interface Toast {
  id: string
  coachId: string
  type: ToastType
  clientId: string
  planType?: PlanType
  message: string
  triggerDate: string
  dismissed: boolean
  createdAt: string
}

export interface SubscriptionOffer {
  id: string
  coachId: string
  title: string
  durationDays: number
  price: number
  description?: string
  createdAt: string
}
```

| Check                    | Result                                                             |
| ------------------------ | ------------------------------------------------------------------ |
| `CheckIn.source`         | **Match** — `CheckInSource = 'client_submitted' \| 'coach_manual'` |
| `CheckIn.reviewed`       | **Match** — `boolean`                                              |
| `CheckIn.reviewedAt`     | **Match** — optional `string`                                      |
| `Client.isActive`        | **Match** — `boolean`                                              |
| `ClientPackage.isActive` | **Match** — `boolean`                                              |
| `Toast.planType`         | **Match** — optional `PlanType`                                    |

**Differs — plan content shapes** (SPEC §4.1 vs code):

- `WorkoutExercise` has `id: string` (SPEC's exercise object has no `id`).
- `CardioExercise` has `id: string` (SPEC has no `id`).
- `NutritionMeal` has `id: string`, `targetCalories: number`, `targetMacros: {protein,carbs,fat}` and optional `time?: string`. SPEC uses `calories` and `macros` and has no `id`/`time`.

These are real shape differences that SPEC §4.1 does not yet record.

---

## 3. Signature differences vs SPEC §4.2

### Differs

| Function           | SPEC §4.2                                            | Real code                                                                                    |
| ------------------ | ---------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `getClientPackage` | `getClientPackage(clientId: string): ClientPackage`  | `getClientPackage(clientId: string): ClientPackage \| null` (`src/data/subscriptions.ts:14`) |
| `searchAll`        | returns an inline object `{ clients; plans; notes }` | returns exported `SearchResults` interface with the same shape (`src/data/search.ts:4-8`)    |

### Extra functions (not in SPEC §4.2)

| Function                                                           | File                         | Notes                                                    |
| ------------------------------------------------------------------ | ---------------------------- | -------------------------------------------------------- |
| `getPlansForCoach(coachId): Plan[]`                                | `src/data/plans.ts:110`      | Used by the check-in inbox and plan-builder invalidation |
| `getDatabase()`, `seedDatabase()`, `resetDatabase()`, `createId()` | `src/data/fixtures/index.ts` | Internal store API; only `data/` uses it                 |
| `SearchResults` (type)                                             | `src/data/search.ts:4`       | Return type of `searchAll`                               |

### Match (signature-wise)

`getCurrentCoach`, `getClients`, `getClientById`, `createClient`, `archiveClient`, `reactivateClient`, `updateClientTags`, `updateClientNotes`, `getPresetTags`, `getAllTags`, `getPlanTemplates`, `createPlanTemplate`, `updatePlan`, `assignPlanToClient`, `getPlansForClient`, `deletePlan`, `getCheckIns`, `getAllCheckIns`, `markCheckInReviewed`, `markClientCheckInsReviewed`, `updateCheckInItemCoachNote`, `logCheckIn`, `getProgressPhotos`, `addProgressPhoto`, `updateProgressPhoto`, `deleteProgressPhoto`, `getBodyMeasurements`, `addBodyMeasurement`, `updateBodyMeasurement`, `deleteBodyMeasurement`, `getComplianceRate`, `getCoachSubscription`, `renewClientPackage`, `checkAndArchiveExpiredPackages`, `getSubscriptionOffers`, `createSubscriptionOffer`, `updateSubscriptionOffer`, `deleteSubscriptionOffer`, `assignSubscriptionOfferToClient`, `getActiveToasts`, `dismissToast`, `getNotifications`, `getActivityLog`.

### Removed / relocated

- `getPlanSubTypePresets` and `getPlanTagPresets` are **not** data functions. They exist in `src/lib/planPresets.ts:34` and `:42` and are imported directly by `src/features/plan-builder/components/PlanMetaFields.tsx`. This matches the new SPEC §4.2 note.

### Behaviour note (not a signature)

`getClients` and `getClientById` do not take a coach id; they hardcode `getDatabase().coaches[0].id` (`src/data/clients.ts:47`, `:61`). That matches the single-mocked-coach design but is not true per-coach scoping.

---

## 4. Mutation hooks (complete)

All live under `src/features/*/hooks/`. 25 hooks total.

| Hook                                | File                                                       | Invalidates on success                                                                                            | Affected key not invalidated                                                |
| ----------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `useMarkCheckInReviewed`            | `check-ins/hooks/useMarkCheckInReviewed.ts`                | `checkInKeys.forClient(clientId)`, `checkInKeys.all`                                                              | —                                                                           |
| `useMarkClientCheckInsReviewed`     | `check-ins/hooks/useMarkClientCheckInsReviewed.ts`         | `checkInKeys.forClient`, `checkInKeys.all`                                                                        | —                                                                           |
| `useUpdateCheckInItemCoachNote`     | `check-ins/hooks/useUpdateCheckInItemCoachNote.ts`         | `checkInKeys.all`                                                                                                 | —                                                                           |
| `useArchiveClient`                  | `clients/hooks/useArchiveClient.ts`                        | `clientKeys.lists()`, `clientKeys.details()`                                                                      | —                                                                           |
| `useCreateClient`                   | `clients/hooks/useCreateClient.ts`                         | `clientKeys.all`                                                                                                  | —                                                                           |
| `useReactivateClient`               | `clients/hooks/useReactivateClient.ts`                     | `clientKeys.lists()`, `clientKeys.details()`                                                                      | —                                                                           |
| `useUpdateClientNotes`              | `clients/hooks/useUpdateClientNotes.ts`                    | `clientKeys.details()`, `clientKeys.detail(clientId)`                                                             | —                                                                           |
| `useUpdateClientTags`               | `clients/hooks/useUpdateClientTags.ts`                     | `clientKeys.detail`, `clientKeys.lists()`, `clientKeys.tags(coachId)`                                             | —                                                                           |
| `useDismissToast`                   | `notifications/hooks/useDismissToast.ts`                   | `toastKeys.all`                                                                                                   | —                                                                           |
| `useAssignPlanToClient`             | `plan-builder/hooks/useAssignPlanToClient.ts`              | `planKeys.forClient`, `planKeys.forCoach`, `clientKeys.all`                                                       | `progressKeys.compliance(...)`                                              |
| `useCreatePlanTemplate`             | `plan-builder/hooks/useCreatePlanTemplate.ts`              | `planKeys.templates`, `planKeys.forCoach`                                                                         | —                                                                           |
| `useDeletePlan`                     | `plans/hooks/useDeletePlan.ts`                             | `planKeys.templates`, `planKeys.forClient`, `planKeys.forCoach`, `planKeys.detail`                                | `progressKeys.compliance(...)`                                              |
| `useUpdatePlan`                     | `plans/hooks/useUpdatePlan.ts`                             | `planKeys.detail`, `planKeys.templates`, `planKeys.forClient`, `planKeys.forCoach`                                | —                                                                           |
| `useAddBodyMeasurement`             | `progress/hooks/useAddBodyMeasurement.ts`                  | `progressKeys.measurements`                                                                                       | —                                                                           |
| `useAddProgressPhoto`               | `progress/hooks/useAddProgressPhoto.ts`                    | `progressKeys.photos`                                                                                             | —                                                                           |
| `useDeleteBodyMeasurement`          | `progress/hooks/useDeleteBodyMeasurement.ts`               | `progressKeys.measurements`                                                                                       | —                                                                           |
| `useDeleteProgressPhoto`            | `progress/hooks/useDeleteProgressPhoto.ts`                 | `progressKeys.photos`                                                                                             | —                                                                           |
| `useUpdateBodyMeasurement`          | `progress/hooks/useUpdateBodyMeasurement.ts`               | `progressKeys.measurements`                                                                                       | —                                                                           |
| `useUpdateProgressPhoto`            | `progress/hooks/useUpdateProgressPhoto.ts`                 | `progressKeys.photos`                                                                                             | —                                                                           |
| `useAssignSubscriptionOffer`        | `subscriptions/hooks/useAssignSubscriptionOffer.ts`        | `subscriptionKeys.offers`, `subscriptionKeys.package`, `clientKeys.detail`, `clientKeys.lists()`, `toastKeys.all` | —                                                                           |
| `useCheckAndArchiveExpiredPackages` | `subscriptions/hooks/useCheckAndArchiveExpiredPackages.ts` | `clientKeys.all`, `subscriptionKeys.all`, `toastKeys.all`                                                         | —                                                                           |
| `useCreateSubscriptionOffer`        | `subscriptions/hooks/useCreateSubscriptionOffer.ts`        | `subscriptionKeys.offers`                                                                                         | —                                                                           |
| `useDeleteSubscriptionOffer`        | `subscriptions/hooks/useDeleteSubscriptionOffer.ts`        | `subscriptionKeys.offers`                                                                                         | `subscriptionKeys.package` (intentional: package keeps the copied title)    |
| `useRenewClientPackage`             | `subscriptions/hooks/useRenewClientPackage.ts`             | `subscriptionKeys.package`, `clientKeys.detail`, `clientKeys.lists()`, `toastKeys.all`                            | —                                                                           |
| `useUpdateSubscriptionOffer`        | `subscriptions/hooks/useUpdateSubscriptionOffer.ts`        | `subscriptionKeys.offers`                                                                                         | `subscriptionKeys.package` (intentional: copied title is an audit snapshot) |

### Gaps found

1. **`progressKeys.compliance` is never invalidated.** `getComplianceRate` returns zeros when there is no active plan for that type (`src/data/progress.ts:120-125`). `useDeletePlan` and `useAssignPlanToClient` change which plan is active, so the compliance cards can show stale data until a refetch.
2. **`activityLogKeys` and `searchKeys` are never invalidated.** No mutation writes activity-log entries today, so this is not a live bug — but it is a gap for the planned activity-log UI.
3. `useAssignPlanToClient` invalidates `clientKeys.all` although the client record does not change (harmless over-invalidation, not a correctness gap).

---

## 5. Code quality scan

| Item                                | Count                      | Detail                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ----------------------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Arbitrary Tailwind values           | **35 lines / 20 files**    | 24 in `src/components/ui/*` (shadcn primitives: `data-[state=…]`, `max-w-[calc(100%-2rem)]`, `top-[50%]`, `h-9`, `has-[>svg]:…`, `transition-[color,box-shadow]`). 11 outside `ui/`: `CheckInCard.tsx:106` (`scale-[0.98]`), `ClientCheckInModal.tsx:120` (`max-h-[90vh]`), `NewPlanDialog.tsx:100`, `EditPlanDialog.tsx:119`, `AddBodyMeasurementDialog.tsx:160`, `AssignOfferDialog.tsx:96`, `CreateOfferDialog.tsx:80`, `EditOfferDialog.tsx:93` (all `max-h-[85vh]`), `ProgressPhotosSection.tsx:58/60/87/100/124/135` (`blur-[2px]`, `backdrop-blur-[1px]`, `text-[11px]`, `max-w-[95vw]`, `max-h-[85vh]`). |
| Hardcoded colors (hex/rgb)          | **0**                      | No `#rrggbb` or `rgb()/rgba()` in `src/**/*.ts(x)`. `ProgressPhotosSection.tsx:60` uses `bg-black/30` — a hardcoded palette color, not a token.                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Code comments                       | **6 lines / 3 files**      | `data/fixtures/ids.ts:1-6` (JSDoc block), `features/check-ins/checkInStats.ts:5-7` (decision comment), `features/clients/components/EditClientTagsDialog.tsx:42`. Generated `routeTree.gen.ts` has its own header (excluded).                                                                                                                                                                                                                                                                                                                                                                                    |
| `any`                               | **0 in hand-written code** | `routeTree.gen.ts` has 8 `as any` and `// @ts-nocheck` (generated).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `as` casts                          | **17 real casts**          | `TimeUnitInput.tsx:25`, `WorkoutContentForm.tsx:72,176`, `AddBodyMeasurementDialog.tsx:56,97` (both `as unknown as`), `MeasurementFields.tsx:38`, `MeasurementsSection.tsx:71,80,112,182,183` (two `as unknown as boolean`), `PhotoDropzone.tsx:7`, `useCreateSubscriptionOffer.ts:30`, `useUpdateSubscriptionOffer.ts:26`, `lib/utils.ts:58`, `routes/clients/$clientId.tsx:86`, `stores/toastStore.ts:27`.                                                                                                                                                                                                     |
| `// @ts-` directives                | **1**                      | `src/routeTree.gen.ts:3` (`// @ts-nocheck`, generated).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `eslint-disable` / `oxlint-disable` | **1**                      | `src/routeTree.gen.ts:1` (`/* eslint-disable */`, generated). Zero in hand-written code.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

**Verdict: Differs** — AGENTS.md §4 forbids arbitrary values, and 11 non-`ui/` files use them. `.oxlintrc.json` does not ignore `routeTree.gen.ts`, but oxlint reports nothing today.

---

## 6. Subscriptions

**`SubscriptionOffer` fields** (`src/data/types.ts:193-201`): `id`, `coachId`, `title`, `durationDays`, `price`, `description?`, `createdAt`. **Match** with SPEC §4.1.

**Route path:** `/subscriptions/` — file `src/routes/subscriptions/index.tsx`; sidebar entry in `src/components/layout/Sidebar.tsx:16`.

**Home monthly revenue** (`src/routes/index.tsx`):

- `const REVENUE_PER_ACTIVE_CLIENT = 149` (line 13).
- `activeClients = clientsData?.total ?? 0`, where `useClients({ status: 'active', page: 1, pageSize: 100 })`.
- `revenue = activeClients * 149` (line 50).
- It **does not** read offer prices or packages.

**Offer title on the package:**

- `assignSubscriptionOfferToClient` copies `pkg.subscriptionOfferId = offer.id` and `pkg.subscriptionOfferTitle = offer.title` (`src/data/subscriptions.ts:127-128`).
- `updateSubscriptionOffer` changes only the offer record (`:95-99`); it does not touch packages.
- `deleteSubscriptionOffer` removes only the offer (`:77-85`); packages keep the old id/title.
- So the package title is a snapshot taken at assign time and survives rename/delete. **Match** with PROJECT_CONTEXT §3.5.

Note: `assignSubscriptionOfferToClient` sets `expiryDate = now + durationDays` (not old expiry + duration) and sets `startDate = now`. **Match** with SPEC §3.12b.

---

## 7. Custom tags

**`src/stores/tagStore.ts`** (14 lines):

```ts
export interface TagState {
  customTags: string[]
  addCustomTag: (tag: string) => void
}
```

- State: `customTags: string[]` (starts `[]`).
- Action: `addCustomTag` — no-op if the tag already exists, otherwise appends.
- **No persistence**: no `persist` middleware, no `localStorage`, no `sessionStorage`.

**Every reader/writer:**

| File                                                    | Use                                         |
| ------------------------------------------------------- | ------------------------------------------- |
| `src/routes/clients/index.tsx:20,43`                    | reads `customTags` for the tag-filter chips |
| `src/features/clients/components/TagPicker.tsx:8,19,20` | reads `customTags` and calls `addCustomTag` |
| `src/stores/tagStore.ts:8`                              | definition                                  |

No other file imports it.

**`clientKeys.tags(coachId)`** (`src/lib/queryKeys.ts:25`):

- Used by `useAllTags` (`src/features/clients/hooks/useAllTags.ts:7`), which calls `getAllTags(coachId)`.
- `getAllTags` (`src/data/clients.ts:10-21`) returns `PRESET_TAGS` (`Weight Loss`, `Strength`, `Nutrition-only`, `VIP`, `New Client`) plus every tag currently on that coach's clients, de-duplicated.
- It does **not** read `tagStore`.

**After a page refresh:** the fixtures DB is in-memory and re-seeds; `tagStore` also resets to `[]`. So a custom tag created in a session disappears from the chips unless it was saved onto a client — and even then the whole DB resets on reload. There is no persistence layer at all.

**Verdict: Differs** — this is the `tagStore` design PROJECT_CONTEXT wants replaced by a data-layer entity (task 7.A).

---

## 8. Plans

**Real `Plan` fields** (`src/data/types.ts:28-42`): `id`, `coachId`, `clientId`, `type`, `title`, `subType`, `subSubType`, `tags`, `checkpointDate`, `checkInFrequency`, `isActive`, `content`, `createdAt`.

- No explicit `order` field. Exercise/meal order is array order inside `content` (drag-and-drop reorders the array).

**`deletePlan`** (`src/data/plans.ts:114-122`):

- Removes only the `Plan` record from `database.plans`.
- **Check-ins are kept** and keep their `planId` pointing at the deleted plan.
- **Compliance:** `getComplianceRate` looks up the active plan by `clientId + type + isActive` (`src/data/progress.ts:120-122`). After deleting the active plan it returns `{ completed: 0, expected: 0, rate: 0 }`. Old check-ins become unreachable by compliance.
- Templates: deleting a template (`clientId: null`) does not touch assigned copies.

**Confirmation step:** yes. `src/features/plans/components/ClientPlansSection.tsx:121-133` and `src/routes/plan-builder/index.tsx:109-121` both open an `AlertDialog` titled `Delete {title}?` before calling the mutation.

**Verdict: Match** with SPEC §3.5 / §4.2 (in-place edit, no versions).

---

## 9. Check-ins

**Manual "Log check-in" form: Missing.**

- `logCheckIn` exists only in `src/data/checkIns.ts:22`.
- Zero references in `src/**/*.tsx` (searched `Log check-in`, `Log Check-in`, `logCheckIn`).
- No form component and no button anywhere.

**Fixture mix** (`src/data/fixtures/seed.ts`):

- `status: 'changed'` — 14 occurrences.
- `status: 'as_planned'` — 14 occurrences.
- `source: 'client_submitted'` — 11 occurrences.
- `source: 'coach_manual'` — 0 occurrences.
- So the seeded data is a realistic mix of planned/changed, all client-submitted.

**Where check-ins are shown:**

- `/check-ins/` page (`src/routes/check-ins/index.tsx` → `CheckInInbox`): client cards, status filter All/Submitted/Reviewed, review modal.
- Client Page → **Check-ins tab** (`src/routes/clients/$clientId.tsx:101-103` → `CheckInsSection`): that client's history grouped per plan; each item opens `ClientCheckInModal`.
- `ClientCheckInModal` is the shared review modal (used from both places).

**Verdict: Differs** — architecture matches PROJECT_CONTEXT §3.7 except the manual fallback form is missing (task 7.D).

---

## 10. Home page

`src/routes/index.tsx` renders:

1. Page header (`Home`) + description.
2. **Active clients** card — count + "View all clients" link.
3. **Monthly revenue** card — `$149 × active clients`, helper text, coach tier badge.
4. **Check-ins to review** card — unreviewed count + helper text + "Review check-ins" button.
5. Loading state: three skeletons while the coach query is pending.
6. Side effect on mount: `useCheckAndArchiveExpiredPackages().mutate(coachId)` (auto-archive).

**No search input** anywhere on Home.

**Verdict: Match** for the cards, **Missing** for the planned global search box.

---

## 11. Client Page info card

`src/features/clients/components/ClientInfoCard.tsx`:

- **Message button** (line 54-61): calls `useActionToastStore.push(\`Messaging ${client.name} is coming in Release 2\`)`. No navigation, no network, no modal.
- **Streak** (line 21): `getCheckInStreak(checkIns)`.
  - `getCheckInStreak` (`src/features/check-ins/checkInStats.ts:8-23`) takes every check-in date, maps it to a day start, de-duplicates, sorts newest-first, then counts consecutive days where the gap is `<= 86_400_000 ms`. Starts at 1. A gap of 2+ days stops the count.
  - It aggregates across all plan types (any submitted check-in counts for that day).
- Also renders name, editable tags, Start date (`client.createdAt`), and the Edit-tags button.

**Verdict: Match** with SPEC §3.3.

---

## 12. Auth and coach

**`getCurrentCoach`** (`src/data/coach.ts`):

```ts
export function getCurrentCoach(): Coach {
  return getDatabase().coaches[0]
}
```

No auth, no session, no error path.

**`useCoach`** (`src/features/settings/hooks/useCoach.ts`):

```ts
export function useCoach() {
  return useQuery({
    queryKey: coachKeys.current(),
    queryFn: () => getCurrentCoach(),
  })
}
```

**Places that read `coachId`:**

- UI/routes: `routes/index.tsx`, `routes/subscriptions/index.tsx`, `routes/clients/$clientId.tsx` (ownership check `client.coachId !== coach.id`), `routes/check-ins/index.tsx`, `routes/notifications/index.tsx`, `routes/plan-builder/index.tsx`, `features/notifications/components/ToastHost.tsx`, `features/check-ins/components/CheckInInbox.tsx`, `features/clients/components/{NewClientDialog,NewClientForm,TagPicker,EditClientTagsDialog}.tsx`, `features/plans/components/{EditPlanDialog,ClientPlansSection}.tsx`, `features/plan-builder/components/NewPlanDialog.tsx`, `features/subscriptions/components/{CreateOfferDialog,EditOfferDialog,AssignOfferDialog}.tsx`.
- Data layer: `clients.ts`, `plans.ts`, `checkIns.ts`, `subscriptions.ts`, `toasts.ts`, `search.ts`.
- Keys: `lib/queryKeys.ts`.

**Verdict: Match** with the "mocked current coach, no auth in v1" decision.

---

## 13. Zustand

Four stores in `src/stores/`:

| Store                 | State                                                                                                                      | Domain data?                                                                                 |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `uiStore.ts`          | `theme` (`light`/`dark`, persisted to `localStorage` key `ares-theme`), `sidebarOpen`, `toggleTheme`, `setSidebarOpen`     | No (UI only)                                                                                 |
| `toastStore.ts`       | `visible: ToastItem[]`, `pending: ToastItem[]`, `push`, `dismiss`, `clear`; enforces `MAX_VISIBLE_TOASTS = 5` with a queue | No (UI queue; holds toast messages, not entities)                                            |
| `actionToastStore.ts` | `toasts: ActionToastItem[]`, `push(message)`, `dismiss`, `clear`                                                           | No (short action feedback)                                                                   |
| `tagStore.ts`         | `customTags: string[]`, `addCustomTag`                                                                                     | **Yes** — custom client tags are domain data, now meant to move to the data layer (task 7.A) |

**Verdict: Differs** — one store holds domain data, against the new state rule.

---

## 14. Routes

| File                                 | URL                  | Status                                                          |
| ------------------------------------ | -------------------- | --------------------------------------------------------------- |
| `src/routes/__root.tsx`              | layout (no URL)      | Implemented — sidebar layout, ToastHost, ActionToastHost, theme |
| `src/routes/index.tsx`               | `/`                  | Implemented                                                     |
| `src/routes/clients/index.tsx`       | `/clients/`          | Implemented                                                     |
| `src/routes/clients/$clientId.tsx`   | `/clients/$clientId` | Implemented (UUID guard + coach ownership check)                |
| `src/routes/plan-builder/index.tsx`  | `/plan-builder/`     | Implemented                                                     |
| `src/routes/check-ins/index.tsx`     | `/check-ins/`        | Implemented                                                     |
| `src/routes/notifications/index.tsx` | `/notifications/`    | Implemented                                                     |
| `src/routes/subscriptions/index.tsx` | `/subscriptions/`    | Implemented                                                     |
| `src/routes/settings/index.tsx`      | `/settings/`         | **Placeholder** — 15 lines, empty `PageContainer`, no children  |

`src/routeTree.gen.ts` is generated and lists the same routes.

**Verdict: Match** for the routing map, **Missing** for the Settings page content (Milestone 8).

---

## 15. Git

- **Current branch:** `feature/milestone-7-subscriptions-notifications`
- **HEAD:** `f92b27d` — `Merge feature/milestone-6-progress-compliance into develop`
- **`develop`:** `f92b27d` — **same commit as the feature branch**
- **Last 10 commits:**
  ```
  f92b27d Merge feature/milestone-6-progress-compliance into develop
  0d3b3dc fix(progress): carousel for photos, required measurements and validation UX
  0dc54ee test(progress): cover progress schemas and progress UI
  b8cbb0f refactor(progress): adopt SegmentedControl for compliance period picker
  b5f3226 feat(progress): add progress CRUD dialogs, extracted sections and query hooks
  f22a6ac feat(data): extend progress data layer with photo/measurement CRUD and visibility flag
  d769d0c Merge feature/milestone-5-check-ins into develop
  4c37205 chore: update tests and cleanup dead code for milestone 5
  1bac55b fix(check-ins): realtime disable of coach-note save button after save
  285d4fb feat(fixtures): seed realistic progressive check-in data for demos
  ```
- **Uncommitted work:** yes — Milestone 7 is entirely uncommitted.
  - Modified (24): `AGENTS.md`, `SPEC.md`, `Sidebar.tsx`, `seed.ts`, `subscriptions.ts`, `types.ts`, `checkInStats.ts`, `CheckInInbox.tsx`, `ClientInfoCard.tsx`, `ClientTable.tsx`, `NewClientForm.tsx`, `ToastHost.tsx`, `AssignPlanDialog.tsx`, `NewPlanDialog.tsx`, `pages.ts`, `queryKeys.ts`, `utils.ts`, `routeTree.gen.ts`, `$clientId.tsx`, `routes/clients/index.tsx`, `routes/index.tsx`, `routes/notifications/index.tsx`, `globals.css`, two test files.
  - Deleted: `src/features/notifications/hooks/.gitkeep`.
  - Untracked: `REPO_STATE.md`, `FilterChip.tsx`, `FormSubmitButton.tsx`, `EditClientTagsDialog.tsx`, `useUpdateClientTags.ts`, `NotificationItem.tsx`, `useActiveToasts.ts`, `useDismissToast.ts`, `useNotifications.ts`, `src/features/subscriptions/`, `src/hooks/`, `src/routes/subscriptions/`, `tests/unit/lib/`.
  - This task also added `REPO_STATE_FOLLOWUP.md` and the `AGENTS.md`/`SPEC.md` edits.

**Verdict: Milestone 7 is NOT committed.** The branch has no commits of its own yet.

---

## 16. Playwright

**Command used:** `pnpm exec playwright test --reporter=list` (config: `playwright.config.ts`, `testDir: ./tests/e2e`, `baseURL: http://localhost:5173`, `webServer: pnpm dev`).

**Result: 1 passed, 3 failed** (33.1s). Exit code 1.

| Spec                              | Test                                                       | Result   |
| --------------------------------- | ---------------------------------------------------------- | -------- |
| `tests/e2e/appShell.spec.ts:17`   | coach toggles dark mode from the top bar                   | **Pass** |
| `tests/e2e/appShell.spec.ts:3`    | coach opens the app and navigates through the shell        | **Fail** |
| `tests/e2e/clientsPage.spec.ts:3` | coach creates a client, archives it, and reactivates it    | **Fail** |
| `tests/e2e/planBuilder.spec.ts:3` | coach creates a plan, assigns it to a client, and edits it | **Fail** |

Failure causes (verbatim from the run):

1. **appShell navigation** — strict mode violation: `getByRole('link', { name: 'Clients' })` matches two links: the sidebar link and the new Home card link "View all clients".
2. **clientsPage** — timeout after 30s clicking "Add client": the fixed action-toast container (`<div aria-live="polite" … class="pointer-events-none fixed right-4 bottom-4 z-50 …">`) intercepts pointer events.
3. **planBuilder** — same timeout and same action-toast overlay on "New plan".

Setup problems: none with browsers or the dev server — Vite started and the browser ran. The failures are app/test issues, not environment issues. Nothing was fixed.

---

## 17. Test gaps for Milestone 7

| Feature                                                                                                 | Covered?    | Where                                                               |
| ------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------------- |
| `getCoachSubscription`                                                                                  | Yes         | `tests/unit/data/subscriptions.test.ts`                             |
| `getClientPackage`                                                                                      | Yes         | same                                                                |
| `renewClientPackage` (reactivates client + package)                                                     | Yes         | same                                                                |
| `checkAndArchiveExpiredPackages` (auto-archive)                                                         | Yes         | same                                                                |
| Auto-archive **hook/UI** (`useCheckAndArchiveExpiredPackages`, Home effect)                             | No          | —                                                                   |
| Offer **create**                                                                                        | **Missing** | no test                                                             |
| Offer **update**                                                                                        | **Missing** | no test                                                             |
| Offer **delete**                                                                                        | **Missing** | no test                                                             |
| Offer **list** (`getSubscriptionOffers`)                                                                | **Missing** | no test                                                             |
| **Assign offer to client** (`assignSubscriptionOfferToClient`)                                          | **Missing** | no test                                                             |
| Assign offer **hook** (invalidation)                                                                    | **Missing** | no test                                                             |
| Subscriptions **page** UI (cards, dialogs, assign flow)                                                 | **Missing** | no integration test                                                 |
| Toast data (`getActiveToasts`, `dismissToast`, `getNotifications`)                                      | Yes         | `tests/unit/data/toasts.test.ts`                                    |
| `ToastHost` (5-toast cap, queue, dismiss, dynamic elapsed time)                                         | Yes         | `tests/unit/features/notifications/ToastHost.test.tsx`              |
| `toastStore` / `actionToastStore`                                                                       | Yes         | `tests/unit/stores/*.test.ts`                                       |
| Notifications **page** (OR filter chips, card click → client page, Message button, dismiss propagation) | **Missing** | no test                                                             |
| Notifications route navigation                                                                          | Partial     | `tests/integration/app.test.tsx:44` only checks the heading renders |
| E2E for subscriptions/notifications                                                                     | **Missing** | E2E specs are only appShell, clientsPage, planBuilder               |

Overall: 258 Vitest tests in 32 files pass (from the previous run); the E2E suite currently fails 3 of 4.

---

## 18. Conventions a new developer needs

### Repeated patterns not written in AGENTS.md

1. **Hook shape.** Each mutation hook exports an `XInput` interface and a `useX()` that returns `useMutation(...)` directly:
   ```ts
   export interface AssignSubscriptionOfferInput {
     offerId: string
     clientId: string
     coachId: string
   }
   export function useAssignSubscriptionOffer() {
     /* useMutation */
   }
   ```
   Query hooks are `useQuery({ queryKey, queryFn })` with no `select`.
2. **`Promise.resolve` wrapper.** Data functions are synchronous; hooks wrap them: `mutationFn: (x) => Promise.resolve(dataFn(x))` so TanStack Query sees a Promise.
3. **`Result` / `ActionResult`.** Expected failures return `{ success: true, data }` or `{ success: false, reason }` (`src/data/types.ts:224-228`). UI maps `reason` to an action toast; `throw` is not used for business outcomes.
4. **Nullable text normalisation.** `normalizeOptionalString` (`src/lib/utils.ts`) turns `''` into `null` for `subType`/`subSubType`.
5. **Forms.** React Hook Form + `zodResolver` + schemas in `src/lib/validation/{client,plan,progress}.ts`, with shared `FormField`, `FormSubmitButton`, `FormSubmitButton` auto-disable.
6. **Components.** Typed as `({ … }: Props): ReactElement`, no default exports. Conditional classes via `cn()` from `src/lib/utils.ts`.
7. **Route files.** `createFileRoute('/path/')({ component })`, page component declared in the same file; page title/description passed to `PageContainer` via a `PageKey` from `src/lib/pages.ts`.
8. **Feature-local pure logic.** `clientFilters.ts`, `clientSort.ts`, `checkInStats.ts`, `checkInCadence.ts`, `checkInDiff/*` — pure modules next to the feature, not inside components.
9. **Copy semantics.** `assignPlanToClient` and `assignSubscriptionOfferToClient` deep-copy (`structuredClone`) or snapshot values; templates/offers are never live links.
10. **Tests.** `resetDatabase()` in `beforeEach` for data tests; unit tests under `tests/unit/<area>/`, integration under `tests/integration/`, E2E under `tests/e2e/`.

### Places where the code breaks an AGENTS.md rule

| Rule                                                        | Break                                                                                                                                                                                                                                                  |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| §3 "every exported function has an explicit return type"    | All ~40 hooks (`useClients`, `useCoach`, every `useMutation` wrapper) have no return type.                                                                                                                                                             |
| §3 "No barrel files"                                        | `src/features/check-ins/checkInDiff/index.ts` re-exports 8 modules.                                                                                                                                                                                    |
| §3 "Zustand holds UI-only state"                            | `tagStore` holds `customTags` (domain data).                                                                                                                                                                                                           |
| §4 "No arbitrary values"                                    | 11 non-`ui/` files listed in §5 above.                                                                                                                                                                                                                 |
| §3 "If a component file grows past ~150–200 lines… extract" | 16 feature components exceed 150 lines; several exceed 200 (`ClientTable` 246, `ClientCheckInModal` 251, `AddBodyMeasurementDialog` 272, `AddProgressPhotoDialog` 273, `NutritionContentForm` 217, `WorkoutContentForm` 210, `AssignOfferDialog` 203). |
| §3 "Never bypass the compiler"                              | Four `as unknown as` double casts (`AddBodyMeasurementDialog.tsx:56,97`, `MeasurementsSection.tsx:182,183`) plus `routeTree.gen.ts` (`any`, `@ts-nocheck`, generated).                                                                                 |

Additional clean-up candidates (not rule breaks): `src/App.css` and `src/index.css` are unused; `docs/design-system/` has no documents.

---

## Questions

1. **SPEC §4.1 plan-content shapes.** The code adds `id` to `WorkoutExercise`/`CardioExercise` and renames nutrition meal fields to `targetCalories`/`targetMacros` (plus `id`, `time?`). SPEC still shows `calories`/`macros` and no ids. Which is authoritative — update SPEC to the code, or change the code? (Part A did not list this edit, so I left it unchanged.)
2. **`getClientPackage` return type.** SPEC says `ClientPackage`; code returns `ClientPackage | null`. Should SPEC record the nullable return?
3. **`getPlansForCoach`** is used by the check-in inbox but is not in SPEC §4.2. Add it to the contract, or replace its use?
4. **Compliance invalidation.** `useDeletePlan` and `useAssignPlanToClient` do not invalidate `progressKeys.compliance`. Is that a bug to fix in Milestone 7, or accepted until the compliance card is reworked?
5. **Manual "Log check-in" form.** PROJECT_CONTEXT §3.7 says it exists on `/check-ins` and the Client Page tab; the code has no form at all (task 7.D). Confirm it is in scope for Milestone 7 before I build it.
6. **`tagStore` custom tags.** PROJECT_CONTEXT wants them in the data layer (task 7.A). `getAllTags` already derives tags from clients, so should the new entity be coach-level `CustomTag[]`, or should `getAllTags` simply be enough and `tagStore` be deleted?
7. **Tag persistence.** Nothing persists across refresh (in-memory DB + non-persisted store). Is "resets on reload" acceptable for v1, or should custom tags persist (localStorage or fixture seeding)?
8. **Settings page.** `src/routes/settings/index.tsx` is a placeholder with no content, while SPEC §3.13 lists profile editing and toast preferences. Confirm it stays empty until Milestone 8.
9. **`docs/design-system/*.md`.** SPEC §5 expects six documents; only `.gitkeep` exists. Are these still required, or should SPEC §5 drop them?
10. **E2E failures.** Three specs fail because of (a) the new Home "View all clients" link colliding with the sidebar "Clients" link, and (b) the fixed action-toast container intercepting clicks. These are Milestone 7 regressions. Should I fix the app or the specs (e.g. scope the locators and set `pointer-events-none` on the toast wrapper)? No code was changed in this task.
11. **`getClients`/`getClientById` coach scoping.** Both hardcode `coaches[0].id` instead of taking a `coachId`. Fine for the single mocked coach, but should the contract take `coachId` now so v2 is a drop-in replacement?
12. **`AGENTS.md` authority line.** AGENTS.md still says `SPEC.md` is the single source of truth, while `PROJECT_CONTEXT.md` says it overrides SPEC. Part A's rule list did not include that header, so I left it. Should the header be updated to name `PROJECT_CONTEXT.md` first?
