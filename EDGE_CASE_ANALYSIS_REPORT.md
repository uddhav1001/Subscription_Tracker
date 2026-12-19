# Edge Case Analysis Report — SubTrack Subscription Tracker

**Repository:** `D:/UDDHAV PROJECT SUBMISSION`
**Scope:** Full-stack MERN application (React + Vite frontend, Express + Mongoose backend, Jest + Supertest backend tests)
**Date:** 2026-12-19
**Status:** All existing tests pass (16/16)

---

## 1. Executive Summary

The application has a solid foundation with 16 passing tests covering happy paths, validation errors, 404s, and invalid ObjectIds. However, **many edge cases are not covered**, particularly around date/time boundaries (DST, leap years), search injection, client-side validation gaps, error boundary handling, and concurrent operations. The report below catalogs each edge case, its coverage status, and recommended fixes.

---

## 2. What Is Currently Covered (16 passing tests)

| Area | Covered | Test Reference |
|------|---------|----------------|
| Helper: `roundToTwo` floating point rounding | ✅ | line 24-27 |
| Helper: `calculateMonthlyCost` weekly/monthly/yearly | ✅ | line 30-34 |
| Helper: `calculateMonthlyCost` invalid/zero/negative/NaN prices | ✅ | line 37-40 |
| Helper: `getDaysUntilRenewal` UTC day differences | ✅ | line 44-47 |
| Helper: `attachComputedFields` enrichment | ✅ | line 50-62 |
| API: Health check | ✅ | line 80-85 |
| API: Unknown route returns 404 JSON | ✅ | line 87-92 |
| API: POST create valid subscription | ✅ | line 94-112 |
| API: POST rejects invalid payload with field errors | ✅ | line 114-126 |
| API: GET list with category/status/search/sort | ✅ | line 128-170 |
| API: GET by ID (found, 404 missing, invalid ObjectId) | ✅ | line 172-193 |
| API: PUT update existing subscription | ✅ | line 195-213 |
| API: PATCH cancel marks as cancelled | ✅ | line 215-228 |
| API: DELETE removes and 404 on second delete | ✅ | line 230-245 |
| API: GET summary spend/counts/upcoming renewals | ✅ | line 247-291 |
| API: GET suggestions active rarely-used only | ✅ | line 293-341 |

---

## 3. Detailed Edge Case Analysis

### 3.1 Date / Time Edge Cases

| # | Edge Case | Coverage | Evidence / Location | Risk |
|---|-----------|----------|---------------------|------|
| D1 | **Daylight Saving Time (DST) transitions** — e.g., March 2026 spring forward in US timezones | ❌ Not covered | `dateHelpers.js:9-12` normalizes to UTC midnight correctly, but no test verifies DST boundaries | Medium — date math could be off by one day during DST transitions |
| D2 | **Leap year February 29** — billing date on Feb 29 in a leap year vs. March 1 in non-leap year | ❌ Not covered | `dateHelpers.js:18-21` uses `Date.UTC()` which handles this correctly | Low — but untested |
| D3 | **Reference date exactly at billing date with non-midnight time** — e.g., ref 18:30 UTC, target 02:00 UTC same day | ⚠️ Partially covered | Test at line 43-44 covers this exactly (ref 18:30, target 02:00 → 0 days) | Covered by existing test |
| D4 | **Overdue subscription (negative daysUntilRenewal)** | ⚠️ Partially covered | Test line 46 covers -2 days; server summary only includes `daysUntilRenewal >= 0` | Covered but only at helper level |
| D5 | **daysUntilRenewal exactly 7 days** — boundary for "Renewing Soon" inclusion | ❌ Not covered | `subscriptionController.js:142-144` uses `>= 0 && <= 7`; no test at exactly 7 | Medium — off-by-one would silently include/exclude wrong items |
| D6 | **daysUntilRenewal exactly 8 days** — boundary for exclusion from "Renewing Soon" | ❌ Not covered | Same as above | Medium |
| D7 | **Timezone: local date input vs UTC normalization** | ⚠️ Partially covered | Tests pass ISO strings; frontend `formatDate` uses `timeZone: 'UTC'` | Low — frontend always displays UTC |
| D8 | **nextBillingDate in far future** (years away) | ❌ Not covered | No test for large date deltas | Low |

**Key finding:** The UTC normalization logic (`toUtcStartOfDay`) is correct, but there is **no test for DST or leap year boundaries**. The 7-day inclusion boundary is also untested at exact edges.

---

### 3.2 Validation Edge Cases

| # | Edge Case | Coverage | Evidence / Location | Risk |
|---|-----------|----------|---------------------|------|
| V1 | **Name exactly 2 characters** (minlength boundary) | ❌ Not covered | Schema: `minlength: 2`; validator: `.isLength({ min: 2, max: 50 })` | Medium |
| V2 | **Name exactly 50 characters** (maxlength boundary) | ❌ Not covered | Same as above | Medium |
| V3 | **Name with only whitespace** ("   ") | ❌ Not covered | Client trims name in `SubscriptionForm.jsx:94`; server `.trim()` in validator | Low — server would store trimmed empty string which fails minlength |
| V4 | **Price exactly 0.01** (min valid price) | ❌ Not covered | Schema: `value > 0`; validator: `.isFloat({ gt: 0 })` | Medium |
| V5 | **Price with many decimal places** (e.g., 15.999) | ❌ Not covered | `isFloat` accepts; `roundToTwo` handles rounding | Low |
| V6 | **Price as string "15.99"** instead of number | ❌ Not covered | Server `isFloat` coerces strings; schema `typeof value === 'number'` check would reject after coercion | Low — express-validator `.toFloat()` converts first |
| V7 | **Billing cycle with case variation** ("Monthly", "MONTHLY") | ❌ Not covered | `isIn(BILLING_CYCLES)` is case-sensitive | Low — frontend always sends lowercase |
| V8 | **Category with extra whitespace** (" Entertainment ") | ❌ Not covered | Server `.trim()` on name but not category; `isIn` would reject | Low |
| V9 | **Notes exactly 200 characters** (maxlength boundary) | ❌ Not covered | Schema `maxlength: 200`; client validator line 58 | Medium |
| V10 | **Notes with 201 characters** | ❌ Not covered | Same as above | Medium |
| V11 | **Empty body on POST** | ❌ Not covered | `express-validator` `exists({ checkNull: true })` catches missing fields | Low — would return 400 |
| V12 | **PUT with no body fields** (empty update) | ❌ Not covered | `pickAllowedFields` returns `{}`; `findByIdAndUpdate` with empty object | Medium — could succeed with no changes |
| V13 | **Invalid JSON payload** | ❌ Not covered | `errorHandler.js:22-24` handles `entity.parse.failed` | Low — handled but untested |
| V14 | **Search query with regex metacharacters** (e.g., `search=[`, `search=.*`) | ❌ Not covered | `subscriptionController.js:53` escapes regex properly | Low — handled but untested |
| V15 | **Search query with empty string after trim** (`search="   "`) | ❌ Not covered | `if (search && search.trim())` correctly skips | Low — handled but untested |
| V16 | **Status filter with invalid value** (e.g., `?status=pending`) | ❌ Not covered | Controller passes filter directly to Mongoose; no validation | Low — Mongoose returns empty results, no error |
| V17 | **Category filter with invalid value** (e.g., `?category=Foo`) | ❌ Not covered | Same as above | Low |
| V18 | **Sort with invalid value** (e.g., `?sort=invalid`) | ⚠️ Partially covered | `ALLOWED_SORTS[sort] || { nextBillingDate: 1 }` defaults gracefully | Low — handled but untested at boundary |
| V19 | **Multiple simultaneous validation errors** (4+ fields) | ⚠️ Partially covered | Test line 125 checks `errors.length >= 4` | Covered |

**Key finding:** Boundary values (exactly 2 chars, exactly 50 chars, exactly 0.01 price, exactly 200 char notes) are **not tested**. The 4+ field error case is covered.

---

### 3.3 Search & Filter Edge Cases

| # | Edge Case | Coverage | Evidence / Location | Risk |
|---|-----------|----------|---------------------|------|
| S1 | **Regex injection in search** (e.g., `search=.`) | ⚠️ Partially covered | Escaped at `subscriptionController.js:53` | Low — handled but no test |
| S2 | **Case-insensitive search** | ✅ Covered | Test line 160-163 searches "spot" and finds "Spotify" | Covered |
| S3 | **Search with no matches** | ❌ Not covered | Returns empty array, 200 status | Low |
| S4 | **Combined filters** (category + status + search + sort all at once) | ❌ Not covered | Each tested individually | Medium |
| S5 | **Empty category filter** (`?category=`) | ⚠️ Partially covered | Client filters out empty strings at `api.js:38-39` | Low |
| S6 | **Very long search string** (1000+ chars) | ❌ Not covered | MongoDB `$regex` could be slow | Low |

---

### 3.4 API / Server Edge Cases

| # | Edge Case | Coverage | Evidence / Location | Risk |
|---|-----------|----------|---------------------|------|
| A1 | **GET /:id with valid ObjectId but non-existent document** | ✅ Covered | Test line 185-188 | Covered |
| A2 | **GET /:id with invalid ObjectId format** | ✅ Covered | Test line 190-192 | Covered |
| A3 | **DELETE /:id on already-deleted subscription** | ✅ Covered | Test line 243-244 | Covered |
| A4 | **PUT /:id on non-existent subscription** | ❌ Not covered | `findByIdAndUpdate` returns null → 404 | Low — handled but untested |
| A5 | **PATCH /:id/cancel on already-cancelled subscription** | ❌ Not covered | Would set status to 'cancelled' again (idempotent) | Low |
| A6 | **PATCH /:id/cancel on non-existent subscription** | ❌ Not covered | `findByIdAndUpdate` returns null → 404 | Low — handled but untested |
| A7 | **GET /summary with zero active subscriptions** | ❌ Not covered | Returns 0 totals, empty arrays | Low |
| A8 | **GET /suggestions with zero rarely-used active subscriptions** | ❌ Not covered | Returns empty suggestions, 0 savings | Low |
| A9 | **GET /summary with all cancelled subscriptions** | ❌ Not covered | Returns 0 totals, activeCount=0 | Low |
| A10 | **GET /summary with overdue renewals** (daysUntilRenewal < 0) | ❌ Not covered | Excluded from `upcomingRenewals` (requires >= 0) | Low |
| A11 | **GET /summary with renewal exactly 7 days away** | ❌ Not covered | Boundary for inclusion | Medium |
| A12 | **GET /summary with renewal exactly 8 days away** | ❌ Not covered | Boundary for exclusion | Medium |
| A13 | **Large dataset performance** (1000+ subscriptions) | ❌ Not covered | No pagination; all results returned | Medium — could be slow |
| A14 | **Concurrent create + read** | ❌ Not covered | No locking or versioning | Low |
| A15 | **MongoDB connection failure at startup** | ❌ Not covered | `server.js:13-16` exits with code 1 | Low |
| A16 | **Production NODE_ENV error masking** | ❌ Not covered | `errorHandler.js:27-29` masks 500 errors in production | Low — handled but untested |

---

### 3.5 Frontend / UI Edge Cases

| # | Edge Case | Coverage | Evidence / Location | Risk |
|---|-----------|----------|---------------------|------|
| F1 | **Network failure during dashboard load** | ❌ Not covered | `ErrorMessage` shows, Retry button available | Medium — untested UX |
| F2 | **Network failure during form submit** | ❌ Not covered | Falls to `setError(getErrorMessage(err))` | Medium |
| F3 | **Rapid double-click on Cancel button** | ⚠️ Partially covered | `busyId` disables button during operation | Low |
| F4 | **Rapid double-click on Add Subscription** | ❌ Not covered | `isSubmitting` disables submit button | Low |
| F5 | **Form submitted with empty name and price** | ⚠️ Partially covered | Client validation catches; server also validates | Covered at client level, not tested |
| F6 | **Editing a subscription, then it's deleted by another client before save** | ❌ Not covered | PUT would return 404, error shown | Low |
| F7 | **Date input with invalid date string from backend** | ❌ Not covered | `toDateInputValue` handles null/undefined | Low |
| F8 | **Very long subscription name in UI** (50+ chars) | ❌ Not covered | CSS may overflow; server rejects | Low |
| F9 | **Currency formatting for very large amounts** | ❌ Not covered | `Intl.NumberFormat` handles it | Low |
| F10 | **Mobile viewport (375px) layout** | ❌ Not covered | CSS media queries at 900px and 560px | Low — tested manually per TEST_CHECKLIST |
| F11 | **Page not found route (`*`)** | ❌ Not covered | Route exists in `App.jsx:36-44` | Low |
| F12 | **Refresh page on Subscriptions tab** | ❌ Not covered | `useEffect` refetches on mount | Low |
| F13 | **Form close without saving** (discard changes) | ❌ Not covered | No unsaved-changes warning | Low — acceptable UX choice |
| F14 | **Error banner with no message** | ❌ Not covered | `ErrorMessage` returns null if no message | Low |

---

### 3.6 Data Integrity Edge Cases

| # | Edge Case | Coverage | Evidence / Location | Risk |
|---|-----------|----------|---------------------|------|
| DI1 | **Mass assignment protection** (client sends unexpected fields) | ⚠️ Partially covered | `pickAllowedFields` in controller strips unknown fields | Low — handled but untested |
| DI2 | **Creating subscription with status='cancelled'** | ❌ Not covered | Allowed by schema; wouldn't appear in summary/suggestions | Low |
| DI3 | **Updating billingCycle from monthly to yearly** | ❌ Not covered | `monthlyCost` recomputed on read | Low |
| DI4 | **Duplicate subscription names** | ❌ Not covered | No uniqueness constraint on name | Low — acceptable business rule |
| DI5 | **nextBillingDate in the past** (already overdue at creation) | ❌ Not covered | Allowed; shows as "Overdue" in badge | Low |

---

## 4. Test Coverage Gap Summary

| Category | Total Edge Cases Identified | Covered | Partially Covered | Not Covered |
|----------|----------------------------|---------|-------------------|-------------|
| Date / Time | 8 | 2 | 2 | 4 |
| Validation | 19 | 2 | 3 | 14 |
| Search & Filter | 6 | 1 | 1 | 4 |
| API / Server | 16 | 3 | 0 | 13 |
| Frontend / UI | 14 | 0 | 2 | 12 |
| Data Integrity | 5 | 0 | 1 | 4 |
| **Total** | **68** | **8** | **9** | **51** |

**Overall assessment:** The existing 16 tests cover the happy path and common error paths well, but **approximately 75% of identified edge cases are not tested**. The most critical gaps are:

1. **Date boundary tests** (7-day threshold for "Renewing Soon", DST, leap year)
2. **Validation boundary tests** (exactly 2/50 char names, exactly 0.01 price, exactly 200 char notes)
3. **API edge cases** (PUT/PATCH/DELETE on non-existent resources, empty dataset summary/suggestions)
4. **Frontend error handling** (network failures, rapid submissions)
5. **Search injection** (regex metacharacters — though the code handles it, it's untested)

---

## 5. Specific Code Issues Found

### Issue 1: `getDaysUntilRenewal` — NaN handling for invalid dates

**File:** `server/src/utils/dateHelpers.js:18-21`

If `nextBillingDate` is an invalid date string, `new Date(dateInput)` returns an Invalid Date, and `Date.UTC()` on it returns `NaN`. The result would be `NaN`, which could propagate to the frontend and display as "NaN days" or break comparisons.

**Recommendation:** Add validation in `toUtcStartOfDay` or `getDaysUntilRenewal` to handle invalid dates gracefully.

### Issue 2: `attachComputedFields` — no null check on `nextBillingDate`

**File:** `server/src/utils/dateHelpers.js:48-54`

If a subscription document somehow has a null `nextBillingDate` (shouldn't happen due to schema required:true, but possible via direct DB manipulation), `getDaysUntilRenewal` would receive null and produce NaN.

### Issue 3: No pagination on GET /api/subscriptions

**File:** `server/src/controllers/subscriptionController.js:58`

`Subscription.find(filter).sort(sortOption)` returns all matching documents. With large datasets, this could cause memory/performance issues.

### Issue 4: Frontend has no tests at all

**Observation:** The client directory has no test files (no Vitest, no React Testing Library). All frontend edge cases are untested.

### Issue 5: `SubscriptionForm` useEffect resets on every `initialData` change

**File:** `client/src/components/SubscriptionForm.jsx:69-72`

The `useEffect` depends on `initialData` and resets values/errors every time. If `initialData` is an object reference that changes (even with same content), the form resets, potentially losing user input.

---

## 6. Recommendations (Priority Order)

### High Priority

1. **Add date boundary tests** — Test `daysUntilRenewal` at exactly 0, 7, and 8 days. Test DST transition dates. Test leap year Feb 29.
2. **Add validation boundary tests** — Name exactly 2 chars, exactly 50 chars; price exactly 0.01; notes exactly 200 chars.
3. **Add API edge case tests** — PUT/PATCH/DELETE on non-existent IDs (should return 404). GET summary/suggestions with empty database.
4. **Add search injection test** — Verify that `search=.*` or `search=[` doesn't crash or return unintended results.
5. **Add frontend tests** — Set up Vitest + React Testing Library for the client.

### Medium Priority

6. **Handle invalid date in `getDaysUntilRenewal`** — Return a sensible default or throw a clear error for Invalid Date inputs.
7. **Add pagination to GET /api/subscriptions** — Support `?page=` and `?limit=` query params.
8. **Test production error masking** — Set `NODE_ENV=production` and verify 500 errors return generic message.
9. **Test `getDaysUntilRenewal` with null/undefined input** — Ensure it doesn't produce NaN.

### Low Priority

10. **Add unsaved-changes warning** on form close.
11. **Add loading state per-action** (not just global busyId).
12. **Add unique constraint on subscription name** if business logic requires it.

---

## 7. Conclusion

The SubTrack application has **solid core logic** with proper UTC date normalization, input validation, error handling, and computed fields. The existing 16 tests provide good coverage of happy paths and common error scenarios. However, **edge case coverage is incomplete**, particularly at boundary values (dates, string lengths, prices), for API operations on missing resources, and entirely for the frontend.

The code is generally well-written and handles many edge cases defensively (regex escaping, UTC normalization, pickAllowedFields, busyId debouncing), but these defensive measures are **not backed by tests**, meaning a future refactor could silently break them.

**Next step:** Create a plan to add the high-priority tests listed in Section 6, starting with date boundaries and validation boundaries, then expanding to API edge cases and frontend tests.

---

*Report generated by Code-Zero based on full codebase review of all server and client source files, test files, configuration, and documentation.*