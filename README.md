# JobTrack — Job Application Tracker (MERN)

A small full-stack app for tracking job and internship applications: company, role, status, date, link and notes, with search, filtering and a live status summary.

**Problem it solves:** applications end up scattered across spreadsheets, emails and bookmarks. JobTrack keeps them in one place and shows where each one stands (Wishlist → Applied → Interview → Offer / Rejected).

## Features
- Create, view, edit and delete applications
- Change status inline from the list
- Search by company or role (debounced) and filter by status
- Summary counts per status (MongoDB aggregation)
- Server-side validation (required fields, enum status, URL format, max lengths) with per-field error messages shown in the form
- Centralised error handling: bad JSON, invalid ids, unknown routes, validation and 404s all return consistent JSON

## Tech stack
MongoDB + Mongoose · Express.js · React 18 (Vite) · Node.js 18+ · `node:test` + Supertest + mongodb-memory-server for tests

## Architecture
```
jobtrack/
├── server/
│   ├── src/
│   │   ├── config/db.js              # Mongo connection
│   │   ├── models/Application.js     # schema + validation rules
│   │   ├── controllers/              # request handling / business logic
│   │   ├── routes/                   # URL -> controller mapping
│   │   ├── middleware/               # ObjectId check, error handler
│   │   ├── utils/ApiError.js         # ApiError + asyncHandler
│   │   ├── app.js                    # Express app (importable by tests)
│   │   └── server.js                 # connects DB, starts listening
│   └── tests/applications.test.js    # API + DB integration tests
└── client/
    └── src/
        ├── api/client.js             # fetch wrapper, normalises errors
        ├── components/               # Form, List, Filters, StatsBar
        └── App.jsx                   # state + data loading
```
Flow: `React component → api/client.js → Express route → controller → Mongoose model → MongoDB`. Errors thrown anywhere in the controller are caught by `asyncHandler` and turned into JSON by `errorHandler`.

### API
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/applications?status=&search=` | List (newest first), optional filters |
| GET | `/api/applications/stats` | Count per status + total |
| GET | `/api/applications/:id` | Single application |
| POST | `/api/applications` | Create |
| PUT | `/api/applications/:id` | Update (partial fields allowed) |
| DELETE | `/api/applications/:id` | Delete (204) |
| GET | `/api/health` | Health check |

Errors: `{ "message": "...", "errors": { "field": "reason" } }` with 400 / 404 / 500.

## Setup
Prerequisites: Node 18+ and either a local MongoDB or a free MongoDB Atlas URI.

```bash
git clone <your-repo-url> && cd jobtrack

# backend
cd server
npm install
cp .env.example .env      # set MONGO_URI if not using local Mongo
npm run dev               # http://localhost:5000

# frontend (new terminal)
cd client
npm install
npm run dev               # http://localhost:5173  (proxies /api to :5000)
```

## Running tests
```bash
cd server
npm test
```
Tests spin up an in-memory MongoDB (downloads a binary on first run, so it needs internet once). They cover create/validation/whitelisting, malformed JSON, list/filter/search (including regex-injection safety), stats, invalid/missing ids, update validation and delete.

## Screenshots
_Add screenshots / a short GIF here (dashboard, form validation error, filtered list)._

## Known limitations
- No authentication: all data is shared in one collection. Next step would be JWT auth and a `user` field on each application.
- No pagination; the list endpoint returns everything (fine for a personal tracker, not for thousands of rows).
- No frontend automated tests; the UI was tested manually.
- Search uses a case-insensitive regex, not a text index.

## AI development experience (Code0)
> **Fill this section in with what you actually did.** Reviewers grade this on honesty and on what you verified yourself, so use your real prompts and findings.

**How I used Code0:** _one paragraph — which parts of the workflow you used it for and what you kept/rejected._

| # | Task | What I asked Code0 | How it helped | What I verified myself | Outcome |
|---|---|---|---|---|---|
| 1 | _e.g. Understanding / reviewing the codebase_ | | | | |
| 2 | _e.g. Writing or refactoring the Express controller_ | | | | |
| 3 | _e.g. Generating test cases_ | | | | |
| 4 | _e.g. Debugging a real bug_ | | | | |
