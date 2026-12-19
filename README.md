# CloudPulse

**A calm, focused incident workspace for small cloud and platform teams.** CloudPulse helps responders log service disruptions, prioritize them by severity, assign an owner, track status, and close the loop from one dashboard.

## Features

- Create, edit, resolve, reopen, and delete incidents.
- Capture service, severity, owner, description, and timestamps.
- Filter by status and search incident title, service, or owner.
- Dashboard summary cards for active, critical, and resolved-today incidents.
- Server-side input validation, safe search handling, JSON API errors, and database-backed persistence.
- Responsive React interface with loading, empty, error, and confirmation states.
- Optional Docker Compose MongoDB and sample data for a quick demo.

## Technology

- **MongoDB** with Mongoose
- **Express.js** and **Node.js** REST API
- **React.js** with Vite
- Native Node test runner for schema validation tests

## Architecture

```text
client (React + Vite :5173)
   │ HTTP /api
   ▼
server (Express :5000) → controllers → Mongoose model → MongoDB (:27017)
```

The API is organized by route, controller, model, middleware, and database configuration. The client isolates fetch logic in `client/src/lib/api.js`; reusable incident form and icon components live with the dashboard in `client/src/App.jsx`.

## Requirements

- Node.js 20 or newer and npm
- Docker Desktop **or** a MongoDB instance

## Setup and run

From the project root:

```bash
npm install
cp .env.example server/.env
```

Edit `server/.env` if your MongoDB URI differs from the local default. The included `.gitignore` excludes local environment files.

Start MongoDB with Docker Compose:

```bash
docker compose up -d mongo
```

Start the API and web app in separate terminals:

```bash
npm run dev
```

`npm run dev` starts the API. In a second terminal, run `npm run dev:client` to start Vite. Open [http://localhost:5173](http://localhost:5173). The API health endpoint is [http://localhost:5000/api/health](http://localhost:5000/api/health).

To load sample records for a walkthrough, in a separate terminal run:

```bash
npm run seed
```

**Warning:** the seed command clears the current `incidents` collection before inserting its sample rows. Use it only with a local demo database.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/incidents?q=&status=&severity=` | List/search/filter incidents |
| `POST` | `/api/incidents` | Create an incident |
| `PATCH` | `/api/incidents/:id` | Update incident fields |
| `DELETE` | `/api/incidents/:id` | Delete an incident |

Create payload example:

```json
{
  "title": "Elevated API latency in eu-west-1",
  "service": "Payments API",
  "severity": "critical",
  "owner": "Maya Chen",
  "description": "P95 latency is above the expected threshold."
}
```

Titles must be 4–100 characters, services are required, severity is `low`, `medium`, `high`, or `critical`, and status is `open`, `investigating`, or `resolved`. The API returns `400` for validation errors and `404` for missing records/routes.

## Verification

Run the included model validation tests:

```bash
npm test
```

Build the React production bundle:

```bash
npm run build
```

`npm test` covers required fields, string trimming, defaults, enum validation, and minimum title length without a database. With MongoDB running, `npm run test:integration` exercises health, validation, create, search, update, delete, and not-found API paths against an isolated temporary test database. **Verified for this submission:** `npm test` passed 4/4; `npm run test:integration` passed 2/2 against local MongoDB; `npm run build` completed successfully.

## Demo walkthrough

![CloudPulse incident dashboard](docs/screenshots/cloudpulse-dashboard.png)

1. Start MongoDB and run `npm run seed` to load four sample incidents.
2. Start the API and React client, then open [http://localhost:5173](http://localhost:5173). The dashboard shows the seeded service incidents and their priority/status summary.
3. Select **New incident**, enter a title and service, choose a severity, and assign an owner. The new item appears in the incident list.
4. Search by title, service, or owner; use the status tabs to focus the list. Change an incident status inline, or open it to edit details.
5. Resolve an incident and confirm it leaves the active count. Delete is available from the row and asks for confirmation.

The live API workflow is also automated in `npm run test:integration`. A screenshot of the running dashboard is included above, alongside this reproducible walkthrough.

## Code0 AI development experience

I used the **Code0 VS Code extension** with the Codex provider for three read-only reviews. Code0 helped explain and inspect the existing implementation; it did not author or modify the project files. I independently checked its findings against the source and tests.

1. **Trace incident creation.** Asked Code0 to map the project structure and follow a create request from the React form to MongoDB. I checked `client/src/App.jsx`, `client/src/lib/api.js`, `server/src/app.js`, `server/src/routes/incidents.js`, `server/src/controllers/incidents.js`, `server/src/models/Incident.js`, and the database connection setup. **Outcome:** verified that the form calls the API wrapper, Express routes to the controller, and Mongoose validates and persists the document; new incidents receive the schema's `open` status default.
2. **Review API validation and errors.** Asked Code0 to compare model constraints and centralized error handling with the tests. I read `server/src/models/Incident.js`, `server/src/middleware/errors.js`, `server/test/incident-model.test.js`, and `server/test/api.integration.test.js`, then ran the model and integration suites. **Outcome:** confirmed required fields, defaults, enums, malformed JSON handling, create, search, update, delete, and not-found coverage. The review also identified untested HTTP validation branches and the distinction between route-level and controller-level 404s; these are documented as coverage limitations below.
3. **Review frontend workflow and feedback.** Asked Code0 to inspect list loading, empty, validation, accessibility, and API failure states. I traced the relevant React handlers and `client/src/lib/api.js`. **Outcome:** confirmed that form errors remain visible in the modal and list loading/error/empty states have feedback and retry. I also verified a UX limitation: list, status-change, and delete failures share the list error state, which can make a mutation error look like an API outage and temporarily replace the list with the retry message.

These activities were code understanding and review tasks. I independently verified the reported behavior; the Code0 suggestions are not represented as implemented fixes.

## Known limitations

- No authentication or role-based access; intended for a local single-team assessment demo.
- No incident comments, notifications, or audit history.
- Frontend list, status-change, and delete errors share one error state, so a failed mutation can be presented like an API outage.
- Integration tests require MongoDB. Current automated coverage exercises representative CRUD and validation paths, but does not cover all schema limits, update validation failures, invalid MongoDB IDs, or every error-middleware branch.

## Assessment readiness snapshot

The employer's rubric weights are reproduced below. These are **weights, not a predicted score**. Actual evaluation depends on the reviewer. The repository is public, the dashboard screenshot and walkthrough are included, and Code0 review activities and verification results are documented.

| Evaluation area | Weight | Evidence / current state |
|---|---:|---|
| Technical implementation | 25% | MERN app, incident CRUD API, validation, and MongoDB persistence |
| Code quality and maintainability | 20% | Separated client/server structure, validation, error handling, and README |
| Problem solving | 15% | Incident triage, search, ownership, and status workflow |
| AI tool usage | 15% | Three Code0 reviews documented with independent source/test verification |
| Functionality and testing | 10% | Model tests, MongoDB integration tests, and production build run; results recorded at submission |
| Repository and documentation | 10% | Public GitHub repository, README walkthrough, screenshot, setup, and activity log |
| Independent understanding | 5% | Architecture and API documented; be prepared to explain each layer |

## License

MIT
