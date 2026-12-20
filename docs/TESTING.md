# Notee — Testing Strategy & Results

## 1. Testing Strategy
- **Backend Integration Tests**: Vitest + Supertest + `mongodb-memory-server` running against the real Express app (`server/src/app.js`) and real Mongoose schemas/aggregations in an isolated in-memory MongoDB instance.
- **Frontend Component & Interaction Tests**: Vitest + React Testing Library + `@testing-library/user-event` + `jsdom`, mocking API modules to verify form validation, user interactions, filtering, empty states, and error states.
- **Static Analysis**: ESLint across both `server/` and `client/`, plus `vite build` production bundle verification.

## 2. Commands
```bash
# Backend tests & lint
cd server
npm run lint
npm test

# Frontend tests, lint & build
cd client
npm run lint
npm test
npm run build
```

## 3. Test Cases & Observed Results

### Backend (`server/tests/`) — Executed 2026-12-20
- `tests/health.test.js` (1/1 passed):
  - `GET /api/health` returns `200` and service metadata.
- `tests/models.test.js` (4/4 passed):
  - `User` JSON serialization strips `passwordHash` and `_id`.
  - Unique email constraint rejects duplicates (`11000`).
  - `Task` defaults and enum validation (`priority`, `status`).
  - Centralized `404` JSON response for unknown routes.
- `tests/auth.test.js` (5/5 passed):
  - Registration (`201`, sets `HttpOnly` cookie, hides `passwordHash`).
  - Duplicate email rejection (`409`).
  - Invalid registration payload (`400` with field details).
  - Login success (`200`) and invalid credentials (`401`).
  - `GET /api/auth/me` protection (`401` unauthenticated, `200` authenticated) and `POST /api/auth/logout` cookie clearing.
- `tests/tasks.test.js` (5/5 passed):
  - Unauthenticated access blocked (`401`).
  - Full Task CRUD (`POST`, `GET`, `PATCH` preserving unchanged fields, `DELETE`).
  - Strict user ownership isolation (User B receives `404` on User A's tasks and `0` in stats).
  - Search, `view` filters (`overdue`, etc.), priority filter, sorting, and `$facet` dashboard stats.
  - Validation errors (`400` on empty title and malformed ObjectId).

**Backend Total**: **4 test files passed, 15/15 tests passed**.

### Frontend (`client/src/test/`) — Executed 2026-12-20
- `src/test/auth.test.jsx` (3/3 passed):
  - Login form validation prevents submission on empty fields.
  - Register form validation checks name length, email format, and 8-char password minimum.
  - Server error message renders on failed login.
- `src/test/tasks.test.jsx` (4/4 passed):
  - Empty state renders when API returns `[]`.
  - Error state renders on API failure and retries cleanly.
  - Task creation via `TaskModal` submits expected payload.
  - Quick-complete toggle and status filter trigger expected API calls.

**Frontend Total**: **2 test files passed, 7/7 tests passed**; `npm run lint` passed; `npm run build` succeeded.

## 4. Known Testing Limitations
- Frontend tests mock `tasks.api.js` and `AuthContext` rather than running a headless browser against a live MongoDB Atlas cluster.
- End-to-end browser testing with a live Atlas URI requires configuring `server/.env` with valid credentials.
