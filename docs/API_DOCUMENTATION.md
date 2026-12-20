# Notee — API Documentation

Base URL (development): `http://localhost:5000/api`

All authenticated endpoints require an `httpOnly` cookie named `token` issued by `/api/auth/register` or `/api/auth/login`.

---

## 1. Health Check

### `GET /api/health`
- **Authentication**: Public
- **200 OK**:
```json
{
  "status": "ok",
  "service": "notee-server",
  "environment": "development",
  "timestamp": "2026-12-20T12:00:00.000Z"
}
```

---

## 2. Authentication Endpoints (`/api/auth`)

### `POST /api/auth/register`
- **Authentication**: Public (rate limited: 20 requests / 15 min)
- **Request Body**:
```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "password": "Password123!"
}
```
- **201 Created** (sets `Set-Cookie: token=<jwt>; HttpOnly; SameSite=Lax`):
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "67654321abcdef1234567890",
      "name": "Ada Lovelace",
      "email": "ada@example.com",
      "createdAt": "2026-12-20T12:00:00.000Z",
      "updatedAt": "2026-12-20T12:00:00.000Z"
    }
  }
}
```
- **Errors**: `400` validation error, `409` duplicate email, `429` rate limit exceeded.

### `POST /api/auth/login`
- **Authentication**: Public (rate limited: 20 requests / 15 min)
- **Request Body**:
```json
{
  "email": "ada@example.com",
  "password": "Password123!"
}
```
- **200 OK**: Sets `token` cookie and returns `{ "success": true, "data": { "user": { ... } } }`.
- **Errors**: `400` validation error, `401` invalid email or password, `429` rate limit exceeded.

### `POST /api/auth/logout`
- **Authentication**: Public
- **200 OK**: Clears `token` cookie and returns `{ "success": true, "message": "Logged out successfully" }`.

### `GET /api/auth/me`
- **Authentication**: Required (`token` cookie)
- **200 OK**: Returns `{ "success": true, "data": { "user": { ... } } }`.
- **Errors**: `401` missing/invalid/expired token.

---

## 3. Task Endpoints (`/api/tasks`)

All `/api/tasks` endpoints require authentication (`401` if unauthenticated) and scope all database operations to `req.user.id`.

### `GET /api/tasks`
- **Query Parameters**:
  - `search` (string, optional): Case-insensitive match on `title` or `description`
  - `status` (`To Do` | `In Progress` | `Completed`, optional)
  - `priority` (`Low` | `Medium` | `High`, optional)
  - `view` (`all` | `today` | `upcoming` | `completed` | `overdue`, default `all`)
  - `sortBy` (`createdAt` | `dueDate`, default `createdAt`)
  - `order` (`asc` | `desc`, default `desc`)
- **200 OK**:
```json
{
  "success": true,
  "data": {
    "tasks": [
      {
        "id": "67654321abcdef1234567891",
        "userId": "67654321abcdef1234567890",
        "title": "Prepare sprint demo",
        "description": "Slides and live walkthrough",
        "priority": "High",
        "status": "To Do",
        "dueDate": "2026-12-20T12:00:00.000Z",
        "createdAt": "2026-12-20T12:00:00.000Z",
        "updatedAt": "2026-12-20T12:00:00.000Z"
      }
    ]
  }
}
```
- **Errors**: `400` invalid query parameters, `401` unauthorized.

### `GET /api/tasks/:id`
- **200 OK**: Returns `{ "success": true, "data": { "task": { ... } } }`.
- **Errors**: `400` invalid ObjectId, `401` unauthorized, `404` task not found or owned by another user.

### `POST /api/tasks`
- **Request Body**:
```json
{
  "title": "Prepare sprint demo",
  "description": "Slides and live walkthrough",
  "priority": "High",
  "status": "To Do",
  "dueDate": "2026-12-20T12:00:00.000Z"
}
```
- **201 Created**: Returns `{ "success": true, "data": { "task": { ... } } }`.
- **Errors**: `400` validation error, `401` unauthorized.

### `PATCH /api/tasks/:id`
- **Request Body**: Partial task fields (at least one field required). Unchanged fields are preserved.
- **200 OK**: Returns `{ "success": true, "data": { "task": { ... } } }`.
- **Errors**: `400` validation error or invalid ID, `401` unauthorized, `404` task not found.

### `DELETE /api/tasks/:id`
- **200 OK**: Returns `{ "success": true, "message": "Task deleted successfully" }`.
- **Errors**: `400` invalid ID, `401` unauthorized, `404` task not found.

---

## 4. Dashboard Endpoint (`/api/dashboard`)

### `GET /api/dashboard/stats`
- **Authentication**: Required
- **200 OK**:
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalTasks": 4,
      "completedTasks": 1,
      "pendingTasks": 3,
      "overdueTasks": 1,
      "todaysTasks": 1,
      "upcomingTasks": 1,
      "recentActivity": [
        {
          "id": "67654321abcdef1234567891",
          "title": "Today standup notes",
          "status": "In Progress",
          "priority": "Medium",
          "dueDate": "2026-12-20T12:00:00.000Z",
          "createdAt": "2026-12-20T12:00:00.000Z",
          "updatedAt": "2026-12-20T12:00:00.000Z"
        }
      ]
    }
  }
}
```
- **Errors**: `401` unauthorized.

---

## 5. Standard Error Response Format
```json
{
  "success": false,
  "message": "Validation failed",
  "details": [
    {
      "field": "title",
      "message": "Title cannot be empty"
    }
  ]
}
```
