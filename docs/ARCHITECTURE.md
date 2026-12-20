# Notee — System Architecture & Implementation Roadmap

## 1. High-Level Architecture
Notee follows a **client-server MERN architecture** with a **modular monolithic backend** (`server/`) and a **single-page React application** (`client/`).

```text
+---------------------------+        HTTPS / HTTP (JSON + Cookies)       +-----------------------------------+
|   React + Vite Frontend   | <----------------------------------------> |   Express.js Modular Monolith     |
|   (client/ - Port 5173)   |   Axios (withCredentials: true)            |   (server/ - Port 5000)           |
+---------------------------+                                            +-----------------------------------+
                                                                                           |
                                                                                           | Mongoose ODM
                                                                                           v
                                                                         +-----------------------------------+
                                                                         |   MongoDB Atlas (Production/Dev)  |
                                                                         |   mongodb-memory-server (Tests)   |
                                                                         +-----------------------------------+
```

## 2. Frontend Structure (`client/`)
- **Entry & Routing**: `main.jsx` -> `App.jsx` using `react-router-dom` (`BrowserRouter`).
- **Global Contexts**:
  - `AuthContext`: Holds `user`, `loading`, `login`, `register`, `logout`, and checks `GET /api/auth/me` on mount.
  - `ThemeContext`: Manages `light` / `dark` class on `<html>` and persists preference in `localStorage`.
  - `ToastContext`: Manages non-blocking success/error notifications.
- **API Layer (`src/api/`)**: Centralized Axios instance (`withCredentials: true`, `baseURL: import.meta.env.VITE_API_URL`) with response interceptors for session expiration (`401`).
- **Layout & Pages**:
  - `AppShell`: Persistent sidebar (`Dashboard`, `My Tasks`, `Today`, `Upcoming`, `Completed`, `Settings`), topbar (search, theme toggle, user menu), and responsive mobile drawer.
  - `LoginPage` / `RegisterPage` (public, redirects if authenticated).
  - `DashboardPage`, `TasksPage` (shared/parameterized view for All / Today / Upcoming / Completed), `SettingsPage`.

## 3. Backend Structure (`server/`)
```text
server/src/
├── config/          # Environment validation & MongoDB connection (database.js)
├── models/          # Mongoose schemas: user.model.js, task.model.js
├── validators/      # Zod request schemas: auth.validator.js, task.validator.js
├── middleware/      # auth.middleware.js, validate.middleware.js, error.middleware.js, rateLimit.middleware.js
├── services/        # Business logic & DB queries: auth.service.js, task.service.js
├── controllers/     # HTTP layer: auth.controller.js, task.controller.js
├── routes/          # Express routers: auth.routes.js, task.routes.js, dashboard.routes.js
├── utils/           # ApiError.js, asyncHandler.js
├── app.js           # Express configuration (middleware, routes, error handler)
└── server.js        # Connects DB and starts HTTP server
```

### Request Lifecycle
1. **Security & Parsing**: `helmet()` -> `cors({ origin: CLIENT_URL, credentials: true })` -> `express.json({ limit: '10kb' })` -> `cookieParser()`.
2. **Rate Limiting**: Applied to `/api/auth/*` endpoints to mitigate brute-force attempts.
3. **Authentication (`auth.middleware.js`)**: Extracts JWT from `req.cookies.token`, verifies signature with `JWT_SECRET`, and attaches `req.user = { id }` to the request.
4. **Validation (`validate.middleware.js`)**: Validates `req.body`, `req.query`, or `req.params` against a Zod schema; forwards structured validation errors to `error.middleware.js`.
5. **Controller -> Service -> Model**: Controller extracts validated inputs and `req.user.id`, delegates business logic to Service, and Service executes `userId`-scoped Mongoose queries.
6. **Error Handling (`error.middleware.js`)**: Catches `ApiError`, Mongoose validation/cast errors, and unexpected errors, returning a consistent JSON structure without leaking stack traces in production.

## 4. Authentication Flow
1. User submits credentials to `POST /api/auth/register` or `POST /api/auth/login`.
2. Server validates input with Zod, hashes/verifies password with `bcryptjs`, and signs a JWT (`{ sub: user._id }`).
3. Server sets an `httpOnly`, `SameSite=Lax`, `Secure` (in production) cookie named `token` and returns safe user profile data (`id`, `name`, `email`).
4. Subsequent requests automatically include the cookie via browser + Axios `withCredentials: true`.
5. `POST /api/auth/logout` clears the `token` cookie.

## 5. Phase-by-Phase Implementation Roadmap
- **Phase 0 — Requirements & Planning**: Document requirements, architecture, decisions, and roadmap.
- **Phase 1 — Project Foundation**: Git setup, `.gitignore`, `client/` (Vite + React + Tailwind + ESLint/Prettier), `server/` (Express + Mongoose + `/api/health` + ESLint/Prettier), `.env.example`.
- **Phase 2 — Database & Backend Core**: `User` and `Task` models, indexes, `ApiError`, `asyncHandler`, Zod middleware, centralized error handling, security middleware.
- **Phase 3 — Authentication**: Auth routes/controllers/services, JWT cookie middleware, Supertest auth & security suite.
- **Phase 4 — Task Management & Dashboard APIs**: Task CRUD, search/filter/sort, ownership isolation, `GET /api/dashboard/stats` aggregation, Supertest task & isolation suite.
- **Phase 5 — Frontend UI & Design System**: Light/Dark theme tokens, `AppShell`, Auth pages, Dashboard, Task views, Settings, dialogs/skeletons/toasts.
- **Phase 6 — Integration**: Wire React to live Express APIs and verify end-to-end persistence.
- **Phase 7 — Quality Assurance**: React Testing Library tests, full backend test run, responsive/a11y/error-state audit.
- **Phase 8 — Documentation & Submission**: Complete `API_DOCUMENTATION.md`, `DATABASE_SCHEMA.md`, `SECURITY.md`, `TESTING.md`, `DEVELOPMENT_LOG.md` (with Code0 entries), and `README.md`.
