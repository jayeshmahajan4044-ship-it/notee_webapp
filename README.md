# Notee

**A simpler way to organize your day.**

Notee is a full-stack MERN personal productivity and task management application built with a focus on clarity, speed, and clean software engineering practices.

---

## 1. Product Overview & Problem Statement
Students, professionals, and individuals often scatter daily tasks, deadlines, and priorities across sticky notes, chat messages, and spreadsheets. **Notee** centralizes daily task management into a calm, distraction-free workspace with real-time, database-driven progress tracking.

## 2. Features
- **Authentication**: User registration, login, logout, and persistent sessions using `bcryptjs` password hashing and HTTP-only JWT cookies.
- **Database-Driven Dashboard**: Live counts for Total, Completed, Pending, Overdue, Today's, and Upcoming tasks, plus Recent Activity computed via MongoDB `$facet` aggregation.
- **Task Management (CRUD)**: Create, edit, quick-complete, and delete tasks (with confirmation dialog) with `title`, `description`, `priority` (`Low`, `Medium`, `High`), `status` (`To Do`, `In Progress`, `Completed`), and `dueDate`.
- **Views, Search, Filter & Sort**: Dedicated `My Tasks`, `Today`, `Upcoming`, and `Completed` views with keyword search, status/priority filtering, and sorting by `createdAt` or `dueDate`.
- **Themes & UX**: Persistent Light and Dark modes, responsive desktop/mobile layout, loading skeletons, empty states, error states with retry, and toast notifications.

## 3. Technology Stack
- **Frontend**: React 18, Vite, JavaScript (ES Modules), Tailwind CSS v4, React Router v7, Axios, Lucide React
- **Backend**: Node.js, Express.js (ES Modules), Mongoose, Zod, `bcryptjs`, `jsonwebtoken`, Helmet, CORS, `cookie-parser`, `express-rate-limit`
- **Database**: MongoDB Atlas (`mongodb-memory-server` for isolated automated tests)
- **Testing & Tooling**: Vitest, Supertest, React Testing Library, ESLint, Prettier, Git

## 4. Architecture
Notee uses a two-package repository (`client/` + `server/`) with a modular monolithic backend (`routes -> controllers -> services -> models`). See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full request lifecycle and diagrams.

## 5. Project Structure
```text
frigga/
├── client/                  # React + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── api/             # Axios instance & API modules
│   │   ├── components/      # UI primitives, TaskModal, TaskItem, AppShell
│   │   ├── context/         # AuthContext, ThemeContext, ToastContext
│   │   ├── hooks/           # useDebounce
│   │   ├── pages/           # Login, Register, Dashboard, Tasks, Settings
│   │   ├── test/            # Vitest + React Testing Library tests
│   │   └── utils/           # Date helpers
│   └── .env.example
├── server/                  # Express + Mongoose backend
│   ├── src/
│   │   ├── config/          # database.js
│   │   ├── controllers/     # auth.controller.js, task.controller.js
│   │   ├── middleware/      # auth, error, validate, rateLimit
│   │   ├── models/          # user.model.js, task.model.js
│   │   ├── routes/          # auth.routes.js, task.routes.js, dashboard.routes.js
│   │   ├── services/        # auth.service.js, task.service.js
│   │   ├── utils/           # ApiError.js, asyncHandler.js
│   │   ├── validators/      # Zod schemas
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/               # Vitest + Supertest integration tests
│   └── .env.example
├── docs/                    # Technical documentation
└── .gitignore
```

## 6. Database Design
Two Mongoose collections (`users` and `tasks`) with compound indexes on `{ userId: 1, status: 1 }`, `{ userId: 1, dueDate: 1 }`, and `{ userId: 1, createdAt: -1 }`. See [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md).

## 7. Setup & Environment Configuration

### Prerequisites
- Node.js `v20+` (verified on `v24.11.0`)
- npm `v10+`
- A MongoDB Atlas cluster URI

### 1. Install Dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 2. Configure Environment Variables
Create `server/.env` from `server/.env.example`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/notee?retryWrites=true&w=majority
JWT_SECRET=replace-with-a-long-random-secret-key
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Create `client/.env` from `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

## 8. Run Instructions
Start the backend and frontend in separate terminals:
```bash
# Terminal 1 — Backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd client
npm run dev
```

## 9. Testing Instructions
```bash
# Backend integration tests (16 tests, uses isolated mongodb-memory-server)
cd server
npm run lint
npm test

# Frontend component tests (7 tests) & production build
cd client
npm run lint
npm test
npm run build
```

## 10. Deployment Guide (Render + MongoDB Atlas)
1. **MongoDB Atlas**:
   - Create a cluster and database user with read/write access.
   - Under **Network Access**, allow Render's outbound IPs (or `0.0.0.0/0` for dynamic Render free-tier IPs).
2. **Backend (Render Web Service)**:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment Variables**: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL=https://<your-client>.onrender.com` (no trailing slash).
3. **Frontend (Render Static Site)**:
   - **Root Directory**: `client`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
   - **Environment Variables**: `VITE_API_URL=https://<your-server>.onrender.com/api`
   - **Redirects/Rewrites**: Add a Rewrite rule `/*` -> `/index.html` so React Router routes work on page refresh.

## 11. Documentation References
- [Requirements](docs/REQUIREMENTS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Security](docs/SECURITY.md)
- [Testing](docs/TESTING.md)
- [Architectural Decisions](docs/DECISIONS.md)
- [Development Log](docs/DEVELOPMENT_LOG.md)

## 12. Screenshots
**Live Deployment**: https://notee-webapp-1.onrender.com/

### Sign In (Light Mode)
![Notee Sign In](docs/screenshots/login.png)

### Dashboard (Light Mode)
![Notee Dashboard Light](docs/screenshots/dashboard-light.png)

### Dashboard (Dark Mode)
![Notee Dashboard Dark](docs/screenshots/dashboard-dark.png)

### My Tasks
![Notee My Tasks](docs/screenshots/tasks.png)

### Settings (Dark Mode)
![Notee Settings Dark](docs/screenshots/settings-dark.png)

## 13. Security Considerations & Known Limitations
- JWTs are stored in `httpOnly` cookies (`SameSite=Lax` in development, `SameSite=None; Secure` in production); all task queries are strictly scoped by `req.user.id`.
- Known limitations (stateless JWT expiry without a token revocation list, in-memory rate limiter, no email verification/password reset) are documented in [docs/SECURITY.md](docs/SECURITY.md).

## 14. AI Development Tool Experience (Code0 & Antigravity)
- **Antigravity** was used as an incremental engineering partner across Phases 0–8 (architecture planning, implementation, automated testing, and documentation).
- **Code0 (CodeZero AI IDE v2.3.5 VS Code extension)** was used for independent, read-only code reviews and verification across three specific tasks (full prompts, findings, and independent verifications are logged in [docs/DEVELOPMENT_LOG.md](docs/DEVELOPMENT_LOG.md)):
  1. **Architecture & Request Lifecycle Review**: Traced task requests end-to-end across React, Axios, Express, and Mongoose; identified `500` status on malformed JSON payloads (`error.middleware.js`), missing `AbortSignal` cancellation (`TasksPage.jsx`), fallback error handling (`TaskModal.jsx`), and a redundant standalone `userId` index (`task.model.js`).
  2. **Authentication & Render Session Security Review**: Audited `bcryptjs`, HTTP-only JWT cookies, CORS, and cross-site Render behavior; caught `getJwtSecret()` inside `try/catch` (`auth.middleware.js`) masking missing-secret errors as `401`, and `128`-char password validation exceeding bcrypt's `72`-byte limit (`auth.validator.js`).
  3. **MongoDB Schema, Index & Dashboard Aggregation Review**: Audited `User`/`Task` schemas, compound indexes, and `$facet` aggregation (`getDashboardStats`); identified that `server.js` should fail fast when `MONGODB_URI` is missing in production and highlighted pagination/index considerations for scale.
