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

`npm test` covers required fields, string trimming, defaults, enum validation, and minimum title length without a database. With MongoDB running, `npm run test:integration` exercises health, validation, create, search, update, delete, and not-found API paths against an isolated temporary test database.

## Demo walkthrough

1. Start MongoDB and run `npm run seed` to load four sample incidents.
2. Start the API and React client, then open [http://localhost:5173](http://localhost:5173). The dashboard shows the seeded service incidents and their priority/status summary.
3. Select **New incident**, enter a title and service, choose a severity, and assign an owner. The new item appears in the incident list.
4. Search by title, service, or owner; use the status tabs to focus the list. Change an incident status inline, or open it to edit details.
5. Resolve an incident and confirm it leaves the active count. Delete is available from the row and asks for confirmation.

The live API workflow is also automated in `npm run test:integration`. A screenshot or video recording is not included; the browser preview helper was unavailable in this build environment, so the README provides this reproducible walkthrough instead.

## Code0 AI development experience

The assessment requires hands-on use of the **Code0 VS Code extension** and a truthful account of its contribution. Code0 was **not available in this build environment**: it was absent from the installed VS Code extension list, and installation from the Visual Studio Marketplace failed because network name resolution was unavailable. I therefore do not claim that Code0 generated or reviewed any of this project.

Before submission, install Code0 from [the Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=frigga.code0), open this project in VS Code, perform and independently verify 3–5 tasks, then replace the entries below with the actual prompts/results and checks. Do not submit planned activities as completed work.

Suggested activity log to complete in VS Code:

1. **Understand the project:** Ask Code0 to trace the create-incident request from React form through Express, Mongoose, and MongoDB. Independently verify the path by reading `client/src/App.jsx`, `server/src/routes/incidents.js`, and `server/src/controllers/incidents.js`. **Outcome:** record the verified flow and any corrections made.
2. **Review API validation:** Ask Code0 to inspect incident input validation and error handling. Independently test missing title/service, invalid enum values, and a valid request. **Outcome:** record actual HTTP results and fixes.
3. **Debug a workflow:** Ask Code0 to review a create/edit/status-change workflow and identify a failure case. Independently reproduce the issue, apply a fix, and rerun the workflow. **Outcome:** record the issue and verified behavior.
4. **Review database integration:** Ask Code0 to explain Mongoose persistence and suggest a database edge case. Independently confirm it using MongoDB and API responses. **Outcome:** record the scenario and result.

## Known limitations

- No authentication or role-based access; intended for a local single-team assessment demo.
- No incident comments, notifications, or audit history.
- Full database integration checks require MongoDB; schema tests do not require a running database.
- Code0 activities and screenshots must be completed in the local development environment before the submission is described as fully satisfying those assessment requirements.

## Assessment readiness snapshot

The employer's rubric weights are reproduced below. These are **weights, not a predicted score**. Actual evaluation depends on the reviewer. The project has a functional implementation and documented verification commands; publication, Code0 usage records, and the screenshot/demo still need completion in an environment with the required access.

| Evaluation area | Weight | Evidence / current state |
|---|---:|---|
| Technical implementation | 25% | MERN app and CRUD API implemented; full integration needs local MongoDB verification |
| Code quality and maintainability | 20% | Separated client/server structure, validation, error handling, and README |
| Problem solving | 15% | Incident triage, search, ownership, and status workflow |
| AI tool usage | 15% | Code0 not yet used; Marketplace was unavailable in this environment |
| Functionality and testing | 10% | Schema tests included; run tests and verify database-backed workflows locally |
| Repository and documentation | 10% | README included; public GitHub publishing still pending authentication |
| Independent understanding | 5% | Architecture and API documented; be prepared to explain each layer |

## License

MIT
