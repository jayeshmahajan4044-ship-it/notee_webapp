# Notee — Architectural Decision Log (ADR)

## ADR-001: HTTP-Only Cookies for JWT Transport
- **Decision**: Store the signed JWT in an `httpOnly`, `SameSite=Lax`, `Secure` (in production) cookie rather than `localStorage` + `Authorization: Bearer` headers.
- **Context**: The application requires persistent authentication across page reloads while protecting against common web vulnerabilities.
- **Alternatives Considered**:
  1. `localStorage` + `Authorization: Bearer` header (easier for cross-origin/Postman, but readable by any injected JS via XSS).
  2. Server-side sessions stored in MongoDB/Redis (adds session store infrastructure).
- **Reason for Selection**: HTTP-only cookies prevent client-side JavaScript from accessing the JWT, mitigating XSS token theft while keeping the backend stateless.
- **Consequences**: Requires `cookie-parser` on Express, `credentials: true` in CORS, `withCredentials: true` in Axios, and matching localhost origins during development.

## ADR-002: `bcryptjs` for Password Hashing
- **Decision**: Use `bcryptjs` instead of native `bcrypt`.
- **Context**: Development environment runs on Windows with Node.js `v24.11.0`.
- **Alternatives Considered**: `bcrypt` (native C++ bindings).
- **Reason for Selection**: `bcryptjs` is pure JavaScript with zero native compilation (`node-gyp`) dependencies, eliminating cross-platform build failures on Windows while providing industry-standard bcrypt hashing.
- **Consequences**: Slightly slower per-hash CPU time than native C++, which is negligible for user login/registration throughput.

## ADR-003: `mongodb-memory-server` for Automated Backend Testing
- **Decision**: Use `mongodb-memory-server` for Vitest + Supertest integration tests instead of running tests against a live MongoDB Atlas cluster.
- **Context**: Automated tests must verify real Mongoose queries, indexes, and persistence without risking development or production data.
- **Alternatives Considered**: Dedicated `MONGODB_URI_TEST` on MongoDB Atlas.
- **Reason for Selection**: `mongodb-memory-server` provides fast, isolated, ephemeral MongoDB instances per test suite, works offline, and guarantees zero cross-test or Atlas data contamination.
- **Consequences**: Adds a devDependency download for the MongoDB binary on first test run; production/Atlas connectivity is still verified manually and via health checks.

## ADR-004: Zod for Request Validation
- **Decision**: Use `zod` for validating request bodies, query parameters, and route parameters via a reusable `validate.middleware.js`.
- **Context**: Server-side validation is mandatory and must never rely on frontend checks alone.
- **Alternatives Considered**: `joi`, `express-validator`.
- **Reason for Selection**: Zod has a concise, composable schema API, zero dependencies, and clean error formatting that maps directly to `400 Bad Request` API responses.
- **Consequences**: All route inputs are parsed and stripped/sanitized before reaching controllers.

## ADR-005: MongoDB Aggregation Pipeline (`$facet`) for Dashboard Statistics
- **Decision**: Compute all dashboard counts (`total`, `completed`, `pending`, `overdue`, `today`, `upcoming`) and `recentActivity` inside `GET /api/dashboard/stats` using a single MongoDB aggregation query scoped to `userId`.
- **Context**: Dashboard statistics must reflect actual database records without fetching all user tasks into memory or computing totals in React.
- **Alternatives Considered**: Multiple sequential `countDocuments()` queries or fetching all tasks and reducing in Node/React.
- **Reason for Selection**: A single `$facet` pipeline minimizes database round-trips and scales cleanly as a user's task count grows.
- **Consequences**: Date boundaries (`startOfToday`, `endOfToday`) must be computed consistently on the server in UTC/user-safe boundaries.
