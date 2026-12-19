# SubTrack — Explain It to an Interviewer

A concise cheat sheet covering the architecture, request flow, design decisions, and 10 likely interview questions.

## 1. Architecture Overview
SubTrack is a monorepo MERN application with no authentication (single-user scope for clarity):
- **Client (`client/`)**: React 18 + Vite + React Router + Axios. Uses plain CSS with CSS custom properties for a clean, responsive layout with no heavy UI library.
- **Server (`server/`)**: Node.js + Express REST API using a layered structure:
  - `routes/` maps HTTP verbs and URLs to middleware and controllers.
  - `middleware/` handles request validation (`express-validator`), ObjectId checks, 404s, and centralized error responses.
  - `controllers/` implements business logic and HTTP responses.
  - `models/` defines the Mongoose schema and enum constraints.
  - `utils/` contains pure helper functions (`dateHelpers.js`) and `AppError.js`.
- **Database**: MongoDB via Mongoose (`mongodb-memory-server` during Jest tests so tests run cleanly without a local MongoDB instance).

## 2. Data Flow of One Request (React → MongoDB → React)
Example: Clicking **Cancel it** on the Dashboard for a rarely-used gym subscription.
1. **React UI (`Dashboard.jsx`)** calls `handleCancelSuggestion(sub)`, sets `busyId` to disable double-clicks, and calls `subscriptionApi.cancel(sub._id)`.
2. **API Service (`services/api.js`)** sends `PATCH http://localhost:5000/api/subscriptions/<id>/cancel` via Axios.
3. **Express App (`app.js`)** runs security/parsing middleware (`helmet`, `cors`, `express.json()`), then routes the request to `subscriptionRoutes.js`.
4. **Route & Validation (`subscriptionRoutes.js`, `validate.js`)** runs `validateObjectId` to verify the MongoDB ObjectId format before hitting the DB (rejecting invalid IDs with `400`).
5. **Controller (`subscriptionController.js`)** executes `Subscription.findByIdAndUpdate(id, { status: 'cancelled' }, { new: true, runValidators: true })`.
6. **MongoDB + Mongoose** updates the document, updates `updatedAt`, and returns the new document.
7. **Computed Fields (`dateHelpers.js`)** attaches `daysUntilRenewal` and `monthlyCost` in memory (never stored in MongoDB).
8. **JSON Response** returns `200 { success: true, data: { ... } }`.
9. **React UI** refreshes the Dashboard summary and suggestions via `Promise.all([getSummary(), getSuggestions()])`, updating totals and removing the cancelled item from suggestions.

## 3. Why Each Design Choice Was Made
- **Compute `daysUntilRenewal` and `monthlyCost` dynamically**: Stored values would go stale every day as `today` moves forward. Computing them on read guarantees accuracy.
- **UTC midnight normalization in `dateHelpers.js`**: Prevents daylight-saving-time or local timezone off-by-one bugs when calculating whole days until renewal.
- **Register `/summary` and `/suggestions` before `/:id`**: Express matches routes top-to-bottom. If `/:id` came first, `/summary` would be treated as an invalid ObjectId and return `400`.
- **Two layers of validation (`express-validator` + Mongoose schema)**: Middleware catches bad inputs early with structured field errors; Mongoose protects data integrity at the database layer.
- **Central error handler + `AppError`**: Keeps controllers free of repetitive `try/catch` error formatting and guarantees a consistent `{ success: false, message, errors? }` contract without leaking stack traces in production.
- **Plain CSS instead of a UI framework**: Keeps the bundle tiny, shows strong CSS fundamentals (Grid, Flexbox, variables, media queries), and keeps every line easy to understand.
- **`mongodb-memory-server` for tests**: Makes tests fast, isolated, and reproducible on any machine with zero external setup.
- **`pickAllowedFields()` in controller**: Prevents mass-assignment vulnerabilities where a client tries to write unexpected fields.

## 4. 10 Likely Interview Questions & Short Answers

1. **Why didn't you store `daysUntilRenewal` or `monthlyCost` in MongoDB?**  
   `daysUntilRenewal` changes every day as time passes, and `monthlyCost` is derived from `price` and `billingCycle`. Storing them would risk stale or inconsistent data.

2. **Why must `/summary` and `/suggestions` be declared before `/:id`?**  
   Express evaluates routes in registration order. Placing `/:id` first would capture `"summary"` as `req.params.id` and fail ObjectId validation with a 400 error.

3. **How do you handle invalid MongoDB ObjectIds?**  
   A `validateObjectId` middleware checks `mongoose.Types.ObjectId.isValid(req.params.id)` and forwards an `AppError('Invalid subscription ID', 400)` to the central error handler, which also handles `CastError` as a fallback.

4. **How do you prevent timezone bugs when calculating days until renewal?**  
   Both the target date and reference date are converted to UTC midnight using `Date.UTC(...)` before subtracting and dividing by `86,400,000` ms.

5. **How does your central error handler avoid leaking sensitive info?**  
   In production (`NODE_ENV=production`), any `500` error returns a generic `"Internal server error"` message and never includes stack traces or raw DB errors.

6. **How is the search query protected against regex injection?**  
   User search text is escaped with `.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')` before being passed into MongoDB's `$regex` filter.

7. **Why do you use `Promise.all` on the Dashboard?**  
   `getSummary()` and `getSuggestions()` are independent read calls. Running them in parallel reduces total load latency compared to awaiting them sequentially.

8. **Why use `mongodb-memory-server` instead of mocking Mongoose?**  
   It runs real MongoDB queries, validators, ObjectId checks, and sorting in memory—catching real database bugs that unit mocks miss.

9. **How would you add authentication if this became multi-user?**  
   Add a `User` model, hash passwords with `bcrypt`, issue JWTs (or HTTP-only session cookies), add an `auth` middleware, attach `userId` to each `Subscription`, and scope every query by `{ userId: req.user.id }`.

10. **How would you add real renewal email reminders?**  
    Run a scheduled job (e.g., `node-cron` or a worker queue) once a day to query active subscriptions where `daysUntilRenewal` is 1 or 3, and send reminders via a provider like SendGrid or Resend with a `lastRemindedAt` field to avoid duplicate emails.
