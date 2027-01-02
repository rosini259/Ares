# User Journeys & E2E Coverage

This document records the coach's main user journeys in Release 1 (the coach dashboard) and shows which journeys have a Playwright end-to-end test.

- **Role:** one coach. Release 1 has no login, no client app and no real backend.
- **Data:** in-memory fixtures. Each E2E test gets a fresh page load, so it starts from the seed data.
- **Commands:**
  - `pnpm test:e2e` runs Chromium only (the pre-push default).
  - `pnpm test:e2e:all` runs Chromium, Firefox and WebKit (used before a push and in CI, where all three projects run against the production preview build). To reproduce the CI browser run locally: `pnpm build`, then `$env:CI='1'; pnpm exec playwright test` (Playwright serves the preview on `127.0.0.1:4173`).
  - `pnpm test` runs the Vitest unit and integration suites; `pnpm test:coverage` also writes text, HTML and JSON coverage reports (`pnpm coverage:summary` prints the summary table for the CI job).

## Coverage matrix

| ID  | Journey                                           | E2E spec                                                                                              | Status    |
| --- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------- |
| J1  | Navigate the app shell, 404 and theme             | `tests/e2e/appShell.spec.ts` (5 tests: shell, 404, toggle, system-dark default, saved-light override) | Covered   |
| J2  | Create a client, archive and reactivate           | `tests/e2e/clientsPage.spec.ts` → `coach creates a client, archives it...`                            | Covered   |
| J3  | Filter clients by tags and sort by name           | `tests/e2e/clientsPage.spec.ts` → `coach filters clients by tags and sorts...`                        | Covered   |
| J4  | See activity on the Client Page Overview          | `tests/e2e/clientsPage.spec.ts` → `coach sees new client activity...`                                 | Covered   |
| J5  | See a loading skeleton while a route chunk loads  | `tests/e2e/clientsPage.spec.ts` → `coach sees a loading fallback...`                                  | Covered   |
| J6  | Build a plan template, assign it and edit it      | `tests/e2e/planBuilder.spec.ts` → `coach creates a plan, assigns it...`                               | Covered   |
| J7  | See a visible focus ring on plan card actions     | `tests/e2e/planBuilder.spec.ts` → `coach sees a visible focus ring...`                                | Covered   |
| J8  | Review check-ins, compare vs previous, add a note | `tests/e2e/checkIns.spec.ts` → `coach filters and reviews a client check-in...`                       | Covered   |
| J9  | Delete an assigned plan and keep its check-ins    | `tests/e2e/checkIns.spec.ts` → `deleting an assigned plan keeps its check-ins`                        | Covered   |
| J10 | Record a measurement and a progress photo         | `tests/e2e/clientProgress.spec.ts` → `coach records a measurement and...`                             | Covered   |
| J11 | Check a compliance card in the 90-day window      | `tests/e2e/clientProgress.spec.ts` → `coach switches a compliance card...`                            | Covered   |
| J12 | Create a subscription offer and assign it         | `tests/e2e/subscriptions.spec.ts` → `coach creates an offer and assigns it...`                        | Covered   |
| J13 | Filter, open, message and dismiss notifications   | `tests/e2e/notifications.spec.ts` (6 tests)                                                           | Covered   |
| J14 | Open the toast panel with the bell, close by Esc  | `tests/e2e/toastPanel.spec.ts` (3 tests)                                                              | Covered   |
| J15 | Edit the coach profile, photo and popup switch    | `tests/e2e/settings.spec.ts` (3 tests)                                                                | Covered   |
| J16 | Read Home metrics and follow their links          | `tests/e2e/home.spec.ts` → `coach sees live dashboard metrics...`                                     | Covered   |
| J17 | Keyboard skip link and axe checks on all routes   | `tests/e2e/a11y.spec.ts` (32 axe cases: en/ar × light/dark × 8 routes, + 1 skip-link test)            | Covered   |
| J18 | Switch to Arabic and use the app in RTL           | `tests/e2e/arabicRtl.spec.ts` (5 tests)                                                               | Covered   |
| J19 | Global search from Home                           | —                                                                                                     | Deferred  |
| J20 | Client renewal flow (offers modal, manual date)   | —                                                                                                     | Deferred  |
| J21 | Manual coach check-in entry                       | —                                                                                                     | Deferred  |
| J22 | Client app, login and external notifications      | —                                                                                                     | Release 2 |

## Journey stories

### J1 — Open the app and move around

As a coach, I open the app and use the sidebar to reach Home, Clients, Plan Builder, Check-ins, Notifications, Subscriptions and Settings. An unknown URL shows the not-found screen. When I have no saved theme, the app follows my system's light or dark preference; the top bar toggles the theme and stores my explicit choice, which overrides the system preference.

### J2 — Create, archive and reactivate a client

As a coach, I add a new client with name, phone and email. The client appears in the active list. I archive the client after confirming the dialog, see an action toast, find the client under Archived, and reactivate them from there.

### J3 — Find clients by tag and sort them

As a coach, I filter the Clients table by one tag and then combine two tags (AND semantics, so only clients with both tags remain). I click the Name column header to cycle ascending → descending → unsorted and the rows follow the order.

### J4 — Follow the client's audit trail

As a coach, after creating a client I open their Client Page Overview and see the newest activity log entry. The log shows the latest 5 entries and expands or collapses with Show all / Show latest 5 (the expand/collapse toggle is covered by integration tests).

### J5 — See feedback while a page loads

As a coach, when I open a client page whose route chunk is delayed, the pending skeleton region (`Loading page`, `aria-busy="true"`) appears until the client heading renders. The E2E test holds the chunk request until it has observed the skeleton, then releases it.

### J6 — Build a template and assign a copy

As a coach, I open Plan Builder, create a workout template, assign it to a client with a checkpoint date and cadence, then edit the assigned plan. The assigned plan is a copy, so later template edits do not change it.

### J7 — Work with plan card actions from the keyboard

As a coach, I tab to an assign action on a template card and see a visible focus ring around the focused button.

### J8 — Review a client's check-ins

As a coach, I open Check-ins and filter by status. I open Aya Mansour's card, switch the comparison from Vs plan to Vs previous, expand the Workout group, read the change deltas, write a per-change coach note and save it. I then mark the client's check-ins reviewed, see the confirmation toast, and the card shows Reviewed.

### J9 — Delete an assigned plan without losing history

As a coach, I delete an assigned plan from the client's Plans tab. The confirmation explains that existing check-ins are kept. The client's Check-ins tab shows the Deleted plan heading and the `(deleted)` marker, and the Check-ins inbox still shows the check-in with the deleted-plan message instead of deltas.

### J10 — Record progress

As a coach, I open a client's Progress tab, see the weight summary and change-per-check-in chart, add a body measurement and a progress photo (with required `alt` text on the gallery image). Both actions show toasts and add entries to the activity log.

### J11 — Check compliance over 90 days

As a coach, I open a client's Plans tab and switch the Cardio compliance card from Week to 90 days. The card shows adherence and cadence counts for the selected window.

### J12 — Create and assign a subscription offer

As a coach, I create an offer on Subscriptions, assign it to a client, and confirm the client's package is renewed and the client is active. I also delete an offer and confirm the confirmation dialog.

### J13 — Handle notifications

As a coach, I filter the Notifications page by type, click a notification to open the client page, use the Message placeholder without leaving the page, dismiss from the card and from the popup, and check that reloading the app does not duplicate notifications.

### J14 — Use the toast bell panel

As a coach, I open the toast panel from the header bell, see the active notifications, close it with Escape and return focus to the bell. On a mobile viewport the panel starts collapsed. Turning popups off removes the bell while notifications remain on the Notifications page.

### J15 — Edit the coach profile

As a coach, I edit name, email and bio on Settings and see the tier badge; add a profile photo and open the viewer; turn toast popups off and back on while the Notifications page keeps every notification.

### J16 — Read the Home dashboard

As a coach, I open Home and see the active client count, estimated monthly revenue and pending check-in count from the fixtures. I follow View all clients and Review check-ins to their pages.

### J17 — Keyboard access and automated accessibility

As a keyboard user, I reach the Skip to main content link first and press Enter to focus `#main-content`. Every route passes axe in light and dark mode, in English and in Arabic, with no serious or critical violations. On WebKit the test focuses the skip link directly because Safari's default Tab traversal skips links.

### J18 — Switch to Arabic and use the app in RTL

As a coach, I open Settings, switch the Language section to العربية, and see a loading overlay while the Arabic resources and fonts download (the E2E test proves no Arabic chunk, stylesheet or font is requested before the switch, and English boots with zero Arabic asset requests and no saved language written). The app renders fully in Arabic with a right-to-left layout: mirrored sidebar, dialogs and charts (reversed X axis, right-side Y axis). Numbers and dates display with Arabic-Indic digits (including the sidebar notification badge) while date inputs stay Western (`YYYY-MM-DD`). Reloading keeps Arabic without re-downloading what is already cached.

### Deferred journeys

| Journey                                | Why it is not covered yet                                                   | Planned      |
| -------------------------------------- | --------------------------------------------------------------------------- | ------------ |
| J19 Global search on Home              | The search box is not built yet; only the data-layer `searchAll` exists.    | Milestone 10 |
| J20 Client renewal flow                | Offer-list renewal modal and manual date are deferred proposals.            | Milestone 10 |
| J21 Manual coach check-in entry        | Deferred 2026-12-15; only relevant when a client refuses the companion app. | Milestone 10 |
| J22 Client app, login, external alerts | Out of scope for Release 1.                                                 | Release 2    |
