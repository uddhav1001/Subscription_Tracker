# SubTrack — Project Submission Report

> **Instructions before submitting:** Replace every `[TODO: ...]` placeholder below with your actual links, screenshots, and real Code0 experience.

---

## Links
- **GitHub Repository URL:** `[TODO: https://github.com/<your-username>/<your-repo-name>]`
- **Live Demo / Video Walkthrough Link (optional):** `[TODO: Add link or write "N/A — local run instructions below"]`

---

## 1. Project Name and Description
**SubTrack — Subscription Tracker**

SubTrack is a full-stack MERN (MongoDB, Express, React, Node.js) web application that helps users keep track of recurring subscriptions such as Netflix, Spotify, gym memberships, and cloud tools. It displays total monthly and yearly spending, highlights upcoming renewals before charges occur, visualizes spend by category, and suggests cancelling rarely used active subscriptions to save money.

---

## 2. Features and Functionality
- **Dashboard Page (`/`)**
  - Four summary cards: **Monthly Spend**, **Yearly Spend**, **Active Subscriptions**, and **Renewing Soon** (next 7 days).
  - **Renewing Soon** list with color-coded `RenewalBadge`:
    - Red: `Overdue` / `Renews today`
    - Orange: `Renews in 1–3 days`
    - Yellow: `Renews in 4–7 days`
    - Neutral: `> 7 days` / `Cancelled`
  - **Spend by Category** bar chart built with plain CSS (no chart library).
  - **Cancel Suggestions** section showing active subscriptions marked `rarely` used, monthly equivalent cost, yearly savings, total potential savings, and a one-click **Cancel it** button.
- **Subscriptions Page (`/subscriptions`)**
  - Responsive card grid showing price, billing cycle, monthly equivalent cost, status, usage level, next billing date, and notes.
  - Real-time search by name, filter by **Category** and **Status**, and sort by **Next Billing Date**, **Price**, or **Name**.
  - Add & Edit modal form with inline client-side and server-side validation.
  - Mark subscriptions as **Cancelled** or **Delete** with confirmation dialog.
- **Server-Side Computed Fields (Not Stored in DB)**
  - `daysUntilRenewal`: whole days between today (UTC) and `nextBillingDate`.
  - `monthlyCost`: `weekly = price × 52 / 12`, `monthly = price`, `yearly = price / 12` (rounded to 2 decimals).
- **Quality & Safety**
  - `express-validator` request validation + Mongoose schema validation.
  - Central error handler returning consistent JSON `{ success: false, message, errors? }` with no stack traces leaked in production.
  - Security headers (`helmet`), CORS configuration, and escaped regex search.

---

## 3. Technologies Used
- **Frontend:** React 18, Vite, React Router DOM, Axios, Plain CSS (responsive Grid/Flexbox)
- **Backend:** Node.js, Express.js, Mongoose, `express-validator`, `helmet`, `cors`, `dotenv`
- **Database:** MongoDB Atlas (cloud) / local MongoDB
- **Testing:** Jest, Supertest, `mongodb-memory-server` (16/16 passing tests)
- **Tooling:** ESLint, Prettier, `nodemon`, `concurrently`, Git & GitHub

---

## 4. Application Architecture

### Monorepo Structure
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
│   │   ├── components/ (SummaryCards, RenewalBadge, CancelSuggestions, SubscriptionCard, SubscriptionForm, Loader, ErrorMessage)
│   │   ├── pages/ (Dashboard.jsx, Subscriptions.jsx)
│   │   ├── services/api.js
│   │   ├── utils/format.js
│   │   ├── App.jsx, main.jsx, index.css
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── screenshots/
│   ├── CODE0_USAGE.md
│   ├── EXPLAINED.md
│   ├── SUBMISSION_REPORT.md
│   └── TEST_CHECKLIST.md
├── package.json
├── .gitignore
└── README.md
```

### Request Flow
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
    Helpers --> Response["JSON Response / errorHandler.js"]
    Response --> React
```

---

## 5. Setup and Installation Instructions

### Prerequisites
- Node.js v18+ and npm
- MongoDB Atlas cluster or local MongoDB instance

### Installation Steps
```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>

# 2. Install root, server, and client dependencies
npm run install:all

# 3. Create environment files
cp server/.env.example server/.env
cp client/.env.example client/.env
```
Update `MONGO_URI` in `server/.env` with your MongoDB connection string:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/subtrack?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
```

---

## 6. Instructions to Run the Application

```bash
# Seed 9 realistic sample subscriptions
npm run seed

# Start both backend (port 5000) and frontend (port 5173)
npm run dev

# Run backend unit & API integration tests (16 tests)
npm test

# Run ESLint across server and client
npm run lint

# Build frontend for production
npm run build
```

- **Dashboard:** `http://localhost:5173`
- **Subscriptions:** `http://localhost:5173/subscriptions`
- **API Health Check:** `http://localhost:5000/api/health`

---

## 7. Screenshots / Demonstration

> Save your screenshots inside `docs/screenshots/` and replace the placeholders below (or attach them directly in your submission document).

### 7.1 Dashboard View
`[TODO: Attach docs/screenshots/dashboard.png here]`
<!-- ![Dashboard](screenshots/dashboard.png) -->

### 7.2 Subscriptions List & Filters
`[TODO: Attach docs/screenshots/subscriptions.png here]`
<!-- ![Subscriptions](screenshots/subscriptions.png) -->

### 7.3 Add / Edit Subscription Modal
`[TODO: Attach docs/screenshots/form-modal.png here]`
<!-- ![Add/Edit Modal](screenshots/form-modal.png) -->

### 7.4 Short Demo Video / GIF (Optional)
`[TODO: Paste demo link or write "N/A"]`

---

## 8. AI Development Experience (Code0)

`[TODO: Write 1–2 short paragraphs explaining honestly how you used Code0 in VS Code — what worked well, what you had to fix or review manually, and how you verified the output using tests/linting.]`

---

## 9. Specific Tasks Where Code0 Was Used (3–5 Tasks)

| # | Task | Prompt / Goal | How Code0 Helped | What I Verified |
|---|------|---------------|------------------|-----------------|
| 1 | `[TODO]` | `[TODO]` | `[TODO]` | `[TODO]` |
| 2 | `[TODO]` | `[TODO]` | `[TODO]` | `[TODO]` |
| 3 | `[TODO]` | `[TODO]` | `[TODO]` | `[TODO]` |
| 4 | `[TODO]` | `[TODO]` | `[TODO]` | `[TODO]` |
| 5 | `[TODO]` | `[TODO]` | `[TODO]` | `[TODO]` |

*(For detailed entries, see [CODE0_USAGE.md](CODE0_USAGE.md).)*

---

## Verification Summary
- **Automated Tests:** 16/16 passed (`npm test`)
- **Linting:** Passed with 0 errors (`npm run lint`)
- **Production Build:** Passed (`npm run build`)
- **Database Seed:** Verified 9 subscriptions seeded successfully into MongoDB Atlas (`npm run seed`)
