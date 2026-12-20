# Notee — Product & Engineering Requirements

## 1. Problem Statement
Students, professionals, and individuals often manage daily tasks, deadlines, and priorities across fragmented tools (sticky notes, calendars, chat apps, and spreadsheets). This fragmentation increases cognitive load and makes it easy to miss deadlines or lose track of what matters today.

## 2. Product Objectives
**Notee** (*"A simpler way to organize your day"*) provides a centralized, fast, and calm MERN-stack workspace for creating, organizing, prioritizing, and tracking personal tasks.

Core objectives:
- Deliver a minimal, distraction-free SaaS-quality task management experience.
- Ensure strict user-level data isolation and production-grade authentication.
- Provide real-time, database-driven dashboard metrics (no hardcoded or mock counts).
- Maintain clean modular architecture, automated test coverage, and thorough engineering documentation.

## 3. Target Users
- **Students**: Tracking assignments, exam prep, and daily study goals.
- **Professionals**: Organizing work deliverables, deadlines, and priorities.
- **Individuals**: Managing personal routines and day-to-day commitments.

## 4. Functional Requirements

### 4.1 Authentication & Account
- **FR-1**: Users can register with name, email, and password.
- **FR-2**: Users can log in with email and password and receive an HTTP-only JWT session cookie.
- **FR-3**: Users can log out, clearing the authentication cookie.
- **FR-4**: Authenticated user identity can be retrieved via `GET /api/auth/me` to persist session state across reloads.
- **FR-5**: Unauthenticated users are redirected away from protected frontend routes and receive `401 Unauthorized` from protected API endpoints.

### 4.2 Dashboard
- **FR-6**: Display database-computed statistics for the authenticated user:
  - Total tasks
  - Completed tasks
  - Pending tasks (`To Do` + `In Progress`)
  - Overdue tasks (non-completed tasks with `dueDate < start of today`)
  - Today's tasks (tasks due today)
  - Upcoming tasks (tasks due after today)
  - Recent activity (latest created/updated tasks)
- **FR-7**: Handle loading skeletons, empty states, and error states cleanly.

### 4.3 Task Management (CRUD & Queries)
- **FR-8**: Create a task with `title` (required), `description` (optional), `priority` (`Low`, `Medium`, `High`), `status` (`To Do`, `In Progress`, `Completed`), and `dueDate` (optional).
- **FR-9**: View tasks across focused views: `My Tasks`, `Today`, `Upcoming`, `Completed`, and `Dashboard`.
- **FR-10**: Edit any field of an existing task while preserving unchanged fields and validating updates on both client and server.
- **FR-11**: Quick-toggle task completion status.
- **FR-12**: Delete a task with a confirmation dialog; only the owning user can delete it.
- **FR-13**: Search tasks by keyword, filter by `status` and `priority`, and sort by `dueDate` or `createdAt`.
- **FR-14**: Visually indicate overdue tasks and task metadata.

### 4.4 Interface Preferences & UX
- **FR-15**: Support Light and Dark themes with persisted user preference (`localStorage`).
- **FR-16**: Provide responsive layouts for desktop and mobile (no horizontal overflow, accessible touch targets).
- **FR-17**: Provide accessible forms, toast notifications, confirmation dialogs, loading skeletons, empty states, and error states.

## 5. Non-Functional Requirements
- **Security**: Passwords hashed with `bcryptjs`; JWT stored in `httpOnly` cookie; Helmet headers; CORS restricted to `CLIENT_URL`; rate limiting on auth endpoints; Zod validation on all inputs; strict `userId` scoping on all DB queries.
- **Performance**: Compound MongoDB indexes on `{ userId: 1, status: 1 }` and `{ userId: 1, dueDate: 1 }`; single-query `$facet` aggregation for dashboard stats.
- **Maintainability**: Modular monolithic backend (`routes -> controllers -> services -> models`), ES modules throughout, ESLint + Prettier formatting.
- **Reliability & Testing**: Automated backend tests (Vitest + Supertest + `mongodb-memory-server`) and frontend tests (Vitest + React Testing Library).

## 6. Scope & Excluded Features
### In Scope (MVP)
- Email/password authentication with HTTP-only JWT cookies
- Full Task CRUD, search, filter, sort, and dedicated views (`Dashboard`, `My Tasks`, `Today`, `Upcoming`, `Completed`, `Settings`)
- Light/Dark theme persistence
- Database-driven dashboard analytics

### Explicitly Excluded (Out of Scope)
- Team workspaces, shared tasks, or multi-user collaboration
- OAuth / third-party social login
- Email/SMS reminders or push notifications
- File attachments or rich-text/block editors
- Calendar sync (Google Calendar, iCal)
