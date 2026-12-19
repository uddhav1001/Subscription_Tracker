# SubTrack — Subscription Tracker

SubTrack is a clean, full-stack MERN application that helps users keep track of recurring subscriptions (Netflix, Spotify, gym memberships, etc.), see total monthly and yearly spend, spot upcoming renewals before they hit, and identify rarely used subscriptions to cancel.

## Features and Functionality

- **Dashboard overview**
  - Summary cards for **Monthly Spend**, **Yearly Spend**, **Active Subscriptions**, and **Renewing Soon** (next 7 days).
  - **Renewing Soon** list with color-coded `RenewalBadge`:
    - Red: `Overdue` or `Renews today`
    - Orange: `Renews in 1–3 days`
    - Yellow: `Renews in 4–7 days`
    - Neutral: `> 7 days` or `Cancelled`
  - **Spend by Category** bar chart built with plain CSS (no chart library).
  - **Cancel Suggestions** panel highlighting active subscriptions marked `rarely` used, showing yearly savings per item, total potential savings, and a one-click **Cancel it** button.
- **Subscription management**
  - Search by name, filter by category and status, and sort by next billing date, price, or name.
  - Add and edit modal form with both client-side and server-side inline validation.
  - Mark subscriptions as cancelled or delete them with confirmation.
- **Computed server-side metrics**
  - `daysUntilRenewal`: whole days between today (UTC) and `nextBillingDate`.
  - `monthlyCost`: `weekly = price * 52 / 12`, `monthly = price`, `yearly = price / 12` (rounded to 2 decimals).
- **Responsive UI** with loading spinners, empty states, and retryable error banners.

## Technologies Used

- **Backend**: Node.js, Express.js, MongoDB, Mongoose, `express-validator`, `helmet`, `cors`, `dotenv`
- **Frontend**: React 18, Vite, React Router DOM, Axios, Plain CSS
- **Testing**: Jest, Supertest, `mongodb-memory-server`
- **Code Quality**: ESLint, Prettier, `concurrently`, `nodemon`

## Application Architecture

### Folder Tree

```text
subtrack/
├── server/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/subscriptionController.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js
│   │   │   └── validate.js
│   │   ├── models/Subscription.js
│   │   ├── routes/subscriptionRoutes.js
│   │   ├── utils/
│   │   │   ├── AppError.js
│   │   │   └── dateHelpers.js
│   │   ├── app.js
│   │   └── server.js
│   ├── scripts/seed.js
│   ├── tests/subscription.test.js
│   ├── .env.example
│   └── package.json
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CancelSuggestions.jsx
│   │   │   ├── ErrorMessage.jsx
│   │   │   ├── Loader.jsx
│   │   │   ├── RenewalBadge.jsx
│   │   │   ├── SubscriptionCard.jsx
│   │   │   ├── SubscriptionForm.jsx
│   │   │   └── SummaryCards.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   └── Subscriptions.jsx
│   │   ├── services/api.js
│   │   ├── utils/format.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── screenshots/
│   │   └── .gitkeep
│   ├── CODE0_USAGE.md
│   ├── EXPLAINED.md
│   └── TEST_CHECKLIST.md
├── .gitignore
├── package.json
└── README.md
```

### Request Flow Diagram

```mermaid
flowchart LR
    React["React UI (Vite)"] -->|Axios HTTP| Express["Express App (helmet, cors, json)"]
    Express --> Routes["subscriptionRoutes"]
    Routes --> Validate["validate.js (ObjectId & body)"]
    Validate --> Controller["subscriptionController"]
    Controller --> Mongoose["Mongoose Model"]
    Mongoose --> MongoDB[("MongoDB")]
    MongoDB --> Controller
    Controller --> Helpers["dateHelpers.js (computed fields)"]
    Helpers --> ErrorOrRes["JSON Response / errorHandler.js"]
    ErrorOrRes --> React
```

## Setup and Installation Instructions

### Prerequisites
- Node.js v18+ and npm
- MongoDB running locally (or a MongoDB Atlas connection URI)

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd subtrack
```

### 2. Install dependencies
```bash
npm run install:all
```

### 3. Configure environment variables
Copy the example files and update values if needed:
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

`server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/subtrack
CLIENT_URL=http://localhost:5173
```

`client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

## Instructions to Run the Application

### Seed sample data (9 realistic subscriptions)
```bash
npm run seed
```

### Run both backend and frontend in dev mode
```bash
npm run dev
```
- API: `http://localhost:5000/api` (health check: `http://localhost:5000/api/health`)
- Frontend: `http://localhost:5173`

### Run backend tests
```bash
npm test
```

### Run lint checks
```bash
npm run lint
```

### Build frontend for production
```bash
npm run build
```

## Screenshots

> Add real screenshots to `docs/screenshots/` and update the links below if filenames differ.

- Dashboard: `docs/screenshots/dashboard.png` *(placeholder)*
- Subscriptions List: `docs/screenshots/subscriptions.png` *(placeholder)*
- Add / Edit Subscription Modal: `docs/screenshots/form-modal.png` *(placeholder)*

## AI Development Experience

> **TODO:** Fill in your own reflection describing how you used Code0 during development (what worked well, what needed adjustment, and how you reviewed generated code).

## Specific Tasks Where Code0 Was Used

> **TODO:** Replace the placeholders below with 3–5 real tasks. See `docs/CODE0_USAGE.md` for the detailed log template.

| # | Task | Summary of Code0 Help | Verification Performed |
|---|------|-----------------------|------------------------|
| 1 | TODO | TODO | TODO |
| 2 | TODO | TODO | TODO |
| 3 | TODO | TODO | TODO |
| 4 | TODO | TODO | TODO |
| 5 | TODO | TODO | TODO |

## API Documentation

Base URL: `/api/subscriptions` (plus `GET /api/health`)

| Method | Endpoint | Description | Query / Body | Status Codes |
|--------|----------|-------------|--------------|--------------|
| `GET` | `/api/health` | Health check | — | `200` |
| `GET` | `/api/subscriptions/summary` | Total monthly/yearly spend, active count, upcoming renewals (≤7 days), spend by category | — | `200` |
| `GET` | `/api/subscriptions/suggestions` | Active subscriptions marked `rarely`, with monthly cost, yearly savings, and total potential savings | — | `200` |
| `POST` | `/api/subscriptions` | Create a new subscription | JSON body (`name`, `price`, `nextBillingDate`, `category`, optional `billingCycle`, `usage`, `status`, `notes`) | `201`, `400` |
| `GET` | `/api/subscriptions` | List subscriptions | `?category=&status=&search=&sort=nextBillingDate\|price\|name` | `200` |
| `GET` | `/api/subscriptions/:id` | Get a single subscription by ID | — | `200`, `400`, `404` |
| `PUT` | `/api/subscriptions/:id` | Update a subscription | Partial or full JSON body | `200`, `400`, `404` |
| `PATCH` | `/api/subscriptions/:id/cancel` | Mark a subscription as `cancelled` | — | `200`, `400`, `404` |
| `DELETE` | `/api/subscriptions/:id` | Delete a subscription | — | `200`, `400`, `404` |

Error responses follow a consistent JSON shape:
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [{ "field": "price", "message": "Price must be a number greater than 0" }]
}
```

## Known Limitations

- No user authentication or authorization (single-user application).
- No real payment processor or bank-feed integration.
- No automated email, SMS, or push renewal reminders.
- All prices are displayed in USD without multi-currency conversion.
- Renewal dates do not automatically roll forward when a billing cycle passes.

## Future Improvements

- User accounts with JWT authentication and per-user data isolation.
- Scheduled email/push reminders before renewal dates.
- Multi-currency support and exchange rate conversion.
- Auto-advancing `nextBillingDate` after a billing cycle passes.
- CSV export and historical spend trends over time.
- Frontend component tests with Vitest and React Testing Library.
