# Manual UI Test Checklist — SubTrack

Use this checklist to verify the main user workflows after starting both the backend and frontend and running `npm run seed`.

## 1. Navigation & Layout
- [ ] Navbar renders cleanly on desktop (1280px+) and mobile (~375px) viewports.
- [ ] Clicking **Dashboard** loads `/` and highlights the active link.
- [ ] Clicking **Subscriptions** loads `/subscriptions` and highlights the active link.
- [ ] Visiting an unknown path (e.g., `/random-page`) shows the friendly "Page not found" state.

## 2. Dashboard Page (`/`)
- [ ] Four summary cards display: Monthly Spend, Yearly Spend, Active Subscriptions, Renewing Soon.
- [ ] Monthly Spend and Yearly Spend match active subscriptions only (cancelled ones are excluded).
- [ ] **Renewing Soon** list displays active subscriptions renewing within 0–7 days with color-coded badges:
  - [ ] Red: `Renews today`
  - [ ] Orange: `Renews in 1 day` / `Renews in X days` (`X <= 3`)
  - [ ] Yellow: `Renews in X days` (`4–7 days`)
- [ ] **Spend by Category** CSS bar chart renders proportional horizontal bars sorted from highest to lowest spend.
- [ ] **Cancel Suggestions** lists only active subscriptions with usage `rarely`.
- [ ] Clicking **Cancel it** marks the subscription as cancelled, updates summary totals, and removes it from suggestions.

## 3. Subscriptions Page (`/subscriptions`)
- [ ] All seeded subscriptions load in a responsive grid.
- [ ] Search box filters subscriptions by name (case-insensitive).
- [ ] Category dropdown filters by a single category (e.g., `Entertainment`).
- [ ] Status dropdown filters by `Active` or `Cancelled`.
- [ ] Sort dropdown reorders results by Next Billing Date, Price (High to Low), and Name (A–Z).
- [ ] Clearing filters restores the full list.

## 4. Add & Edit Subscription Modal
- [ ] Clicking **+ Add Subscription** opens the modal form.
- [ ] Submitting an empty form displays inline validation errors (`Name`, `Price`).
- [ ] Entering a valid subscription creates it, closes the modal, and refreshes the list.
- [ ] Entering an invalid price (`0` or `-5`) or name (`A`) shows an inline error message.
- [ ] Clicking **Edit** on a card pre-fills all fields with that subscription's values.
- [ ] Updating fields and clicking **Save Changes** persists the update across page refresh.

## 5. Cancel & Delete Actions
- [ ] Clicking **Cancel** on an active subscription marks it as `Cancelled` and dims the card.
- [ ] Cancelled cards no longer show the **Cancel** button.
- [ ] Clicking **Delete** triggers a confirmation dialog.
- [ ] Clicking **Cancel** in the confirmation dialog keeps the subscription.
- [ ] Confirming deletion removes the subscription permanently (persists after refresh).

## 6. Error & Loading States
- [ ] Loading spinner appears briefly when fetching data.
- [ ] Stopping the backend server triggers a clear API error banner with a **Retry** button.
- [ ] Restarting the backend and clicking **Retry** restores the page cleanly.
