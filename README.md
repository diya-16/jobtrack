# JobTrack — Job Application Tracker (MERN)

JobTrack is a small full-stack web app for tracking job and internship applications. Each application stores the company, role, status, applied date, an optional follow-up date, a link and notes, with search, status filtering and a live summary of where everything stands.

**Problem it solves:** applications end up scattered across spreadsheets, emails and bookmarks, and follow-ups get forgotten. JobTrack keeps them in one place and shows the pipeline at a glance: Wishlist → Applied → Interview → Offer / Rejected.

**Demo:** _add link to live app or screen recording here_

---

## Features

- Create, view, edit and delete applications
- Change an application's status inline from the list
- Optional **follow-up date** per application, shown in the list and pre-filled when editing
- Search by company or role (debounced) and filter by status
- Summary counts per status, computed with a MongoDB aggregation
- Server-side validation: required fields, status enum, URL format, max lengths, with per-field error messages shown in the form
- Centralised error handling: malformed JSON, invalid ids, unknown routes, validation failures and 404s all return consistent JSON
- Friendly UI error when the API is unreachable

## Screenshots

**Dashboard: status summary and add-application form**

<img src="screenshots/dashboard1.png" alt="Dashboard with status summary and add form" width="760">

**Application list showing a follow-up date, with search and status filter**

<img src="screenshots/dashboard2.png" alt="Application list with follow-up date, search and filter" width="760">

**Validation: required-field error shown on the form**

<img src="screenshots/validation.png" alt="Form validation error" width="760">

**Editing an existing application**

<img src="screenshots/edit.png" alt="Edit application form" width="760">

**Filtering by status (Offer)**

<img src="screenshots/filter.png" alt="List filtered by Offer status" width="760">

## Tech stack

| Layer | Technology |
|---|---|
| Database | MongoDB with Mongoose |
| Backend | Node.js 18+, Express 4 |
| Frontend | React 18, Vite |
| Testing | `node:test`, Supertest, mongodb-memory-server |

## Architecture

```
jobtrack/
├── server/
│   ├── src/
│   │   ├── config/db.js              # Mongo connection
│   │   ├── models/Application.js     # schema and validation rules
│   │   ├── controllers/              # request handling logic
│   │   ├── routes/                   # URL -> controller mapping
│   │   ├── middleware/               # ObjectId check, error handler
│   │   ├── utils/ApiError.js         # ApiError class + asyncHandler
│   │   ├── app.js                    # Express app (importable by tests)
│   │   └── server.js                 # connects DB, starts listening
│   └── tests/applications.test.js    # API + database integration tests
└── client/
    └── src/
        ├── api/client.js             # fetch wrapper, normalises errors
        ├── components/               # Form, List, Filters, StatsBar
        └── App.jsx                   # state and data loading
```

**Request flow:** `React component → api/client.js → Express route → controller → Mongoose model → MongoDB`.
Any error thrown in a controller is caught by `asyncHandler` and converted to a JSON response by `errorHandler`, so requests never hang.

**Design decisions**
- **App and server are split** (`app.js` vs `server.js`) so tests can import the app without opening a port or connecting to a real database.
- **Body fields are whitelisted** in the controller (`pick`), so clients cannot set `_id` or timestamps. This also means every new field must be added to the whitelist, otherwise the API silently ignores it.
- **`runValidators: true` on updates**, because Mongoose skips schema validation on `findByIdAndUpdate` by default.
- **Search text is regex-escaped**, so input like `.*` is matched literally.
- **`/stats` is declared before `/:id`**, otherwise Express would treat "stats" as an id.

### Data model

| Field | Type | Rules |
|---|---|---|
| `company` | String | required, trimmed, max 100 |
| `role` | String | required, trimmed, max 100 |
| `status` | String | one of Wishlist, Applied, Interview, Offer, Rejected (default Applied) |
| `location` | String | optional, max 100 |
| `jobUrl` | String | optional, must start with `http://` or `https://` |
| `appliedDate` | Date | defaults to now |
| `followUpDate` | Date | optional |
| `notes` | String | optional, max 1000 |
| `createdAt` / `updatedAt` | Date | added automatically |

### API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/applications?status=&search=` | List (newest first) with optional filters |
| GET | `/api/applications/stats` | Count per status plus total |
| GET | `/api/applications/:id` | Single application |
| POST | `/api/applications` | Create |
| PUT | `/api/applications/:id` | Update (partial fields allowed) |
| DELETE | `/api/applications/:id` | Delete (204) |
| GET | `/api/health` | Health check |

Errors use the shape `{ "message": "...", "errors": { "field": "reason" } }` with status 400, 404 or 500.

---

## Setup and installation

**Prerequisites:** Node.js 18+ and MongoDB, either installed locally or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

```bash
git clone https://github.com/<your-username>/jobtrack.git
cd jobtrack
```

**Backend**
```bash
cd server
npm install
cp .env.example .env
```
Edit `server/.env`:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/jobtrack     # or your Atlas connection string
CLIENT_ORIGIN=http://localhost:5173
```

**Frontend**
```bash
cd client
npm install
```

## Running the application

Run these in two terminals (MongoDB must be running first):

```bash
# terminal 1 - API on http://localhost:5000
cd server && npm run dev

# terminal 2 - UI on http://localhost:5173 (proxies /api to :5000)
cd client && npm run dev
```

Open http://localhost:5173. To check the API alone, visit http://localhost:5000/api/health.

## Testing

```bash
cd server
npm test
```

The tests use an in-memory MongoDB (a binary is downloaded on the first run, so internet access is needed once). They cover:

- creating applications and persisting them
- validation errors (missing fields, bad status, bad URL) and body-field whitelisting
- malformed JSON requests
- listing, status filtering, case-insensitive search and regex-safe search
- the stats endpoint
- invalid and missing ids (400 and 404)
- updates with validation, and deletes

**Manual testing** covered the main workflows in the browser: adding an application, submitting an empty company and an invalid URL, editing, setting and clearing the follow-up date, changing status from the list, deleting, searching and filtering, and stopping the API to confirm the error banner appears.

## Known limitations

- **No authentication.** All data is in one shared collection. Next step: JWT auth with a `user` reference on each application.
- **No pagination.** The list endpoint returns every document, which is fine for a personal tracker but not at scale.
- **No rate limiting.**
- **`/api/health` only confirms the process is up.** It does not check the database connection state.
- **The client `fetch` has no timeout**, so a hung backend leaves the UI waiting.
- **No automated test for `followUpDate` yet**, and no check that it falls on or after the applied date.
- **No sorting or filtering by follow-up date**, and no reminders.
- **No frontend automated tests.**
- Search uses a case-insensitive regex rather than a text index.

---

## AI development experience (Code0)

I used **Code0 (CodeZero by Frigga)** inside VS Code, running on an OpenRouter free model (Auto), with the "asks first" permission mode so changes needed my approval. I used its Chat tab to understand and review the code and its plan → approve → run workflow to build a feature. I wrote the first version of the app with a separate assistant and used Code0 afterwards to understand, review and extend it. I treated Code0's output as a draft to check against the code, not as a source of truth.

### Task 1 — Understanding the controller and routes (and catching a wrong-context answer)
- **Prompt:** "explain controller and routes"
- **What happened:** the first answer described a different project on my machine, with auth routes, `Expense` and `Group` models and a receipt-upload route. None of these exist in JobTrack.
- **What I verified:** I compared the answer with my files. JobTrack only has the applications routes and a single `Application` model, so the tool had been looking at the wrong repository. I re-scoped Code0 to the JobTrack folder and started a new chat.
- **Outcome:** I discarded that answer. Later tasks ran against the right code. The lesson was to always cross-check an AI explanation against the actual files before trusting it.

### Task 2 — Bug and edge-case review
- **Prompt:** "review the code for bugs or edge cases."
- **How it helped:** Code0 read the server and client and returned a strengths list and an 18-row findings table. It confirmed that the async wrapper, ObjectId validation, whitelisting and `runValidators` behave as intended, and it flagged gaps I had not documented: no timeout on the client `fetch`, a health check that does not look at the DB connection, and no `Location` header on create.
- **What I verified:** I checked each finding against the code instead of accepting the list. Several were real (no auth, no pagination, no rate limiting, no fetch timeout, shallow health check). Some were not: the claim that an empty search disables the filter is not a bug, because the controller only filters when `search` is truthy and the client omits empty params; the top-level `await` note is fine because `package.json` sets `"type": "module"`.
- **Outcome:** the confirmed findings are recorded under **Known limitations** above as next steps. No code was changed in this task.

### Task 3 — Building the follow-up date feature (plan → approve → implement → test → commit)
- **Prompt:** "add a feature, such as sorting by date or a 'follow-up date' field."
- **How it helped:** Code0 asked which feature I wanted and I chose the follow-up date. It wrote a plan, and its first submissions failed schema validation (missing fields), which it corrected and resubmitted itself. Earlier drafts also proposed a follow-up filter; the version put in front of me for approval was narrowed to four tasks: model field, controller whitelist, form input, list display. I approved it and ran the tasks in order. It then ran `npm test` (14 passing) and committed the change as `d3b4972`, a small diff across four files.
- **What I verified:** I read the diff. The whitelist change is required, because without it the API would silently drop the field. The field is optional, so existing documents stay valid, and the form pre-fills it when editing. I re-ran `npm test` myself and tested the feature in the browser: add with a date, edit, clear the date, and an application with no date.
- **Outcome:** the feature works end to end. Code0 did not add a test for `followUpDate` or check the UI itself, so that gap is listed in the limitations.

### Reflection
Code0 was most useful for the review and for the structured plan-then-approve workflow, because I could read exactly what would change before it touched any file. It was least reliable when its context was wrong (Task 1) and when it reported verification I had to repeat myself. The free-model daily request limit also capped how much I could do in one sitting.

---

## Author
_Your name_ · _GitHub profile link_
