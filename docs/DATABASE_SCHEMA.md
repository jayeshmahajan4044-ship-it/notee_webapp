# Notee — Database Schema Design

## 1. Overview
Notee uses **MongoDB** via **Mongoose ODM** with two primary collections: `users` and `tasks`. All task queries are strictly scoped by `userId` to guarantee multi-tenant data isolation.

```text
+--------------------+         1 : N         +--------------------+
|       User         | --------------------> |        Task        |
+--------------------+                       +--------------------+
| _id (ObjectId)     |                       | _id (ObjectId)     |
| name (String)      |                       | userId (ObjectId)  |
| email (String, UQ) |                       | title (String)     |
| passwordHash (Str) |                       | description (Str)  |
| createdAt (Date)   |                       | priority (Enum)    |
| updatedAt (Date)   |                       | status (Enum)      |
+--------------------+                       | dueDate (Date|null)|
                                             | createdAt (Date)   |
                                             | updatedAt (Date)   |
                                             +--------------------+
```

## 2. `User` Schema (`server/src/models/user.model.js`)

| Field | Type | Required | Constraints / Defaults | Notes |
| --- | --- | --- | --- | --- |
| `name` | `String` | Yes | `trim`, `minlength: 2`, `maxlength: 80` | Display name |
| `email` | `String` | Yes | `unique`, `lowercase`, `trim`, `maxlength: 254`, email regex | Unique account identifier |
| `passwordHash` | `String` | Yes | `select: false` | Excluded from queries by default |
| `createdAt` | `Date` | Auto | Mongoose `timestamps: true` | Account creation timestamp |
| `updatedAt` | `Date` | Auto | Mongoose `timestamps: true` | Last update timestamp |

### Serialization & Security
- `toJSON` transform converts `_id` to `id` and deletes `_id`, `__v`, and `passwordHash` so password hashes are never serialized in API responses.

### Indexes
- `{ email: 1 }` — Unique index enforcing one account per email address.

## 3. `Task` Schema (`server/src/models/task.model.js`)

| Field | Type | Required | Constraints / Defaults | Notes |
| --- | --- | --- | --- | --- |
| `userId` | `ObjectId` | Yes | `ref: 'User'`, `index: true` | Owner of the task |
| `title` | `String` | Yes | `trim`, `minlength: 1`, `maxlength: 160` | Task title |
| `description` | `String` | No | `trim`, `default: ''`, `maxlength: 2000` | Optional notes |
| `priority` | `String` | No | Enum: `['Low', 'Medium', 'High']`, `default: 'Medium'` | Priority level |
| `status` | `String` | No | Enum: `['To Do', 'In Progress', 'Completed']`, `default: 'To Do'` | Workflow status |
| `dueDate` | `Date` | No | `default: null` | Optional deadline |
| `createdAt` | `Date` | Auto | Mongoose `timestamps: true` | Creation timestamp |
| `updatedAt` | `Date` | Auto | Mongoose `timestamps: true` | Last update timestamp |

### Indexes
- `{ userId: 1 }` — Single-field index for general user-scoped lookups.
- `{ userId: 1, status: 1 }` — Accelerates status-filtered views (`My Tasks`, `Completed`) and `$facet` dashboard counts.
- `{ userId: 1, dueDate: 1 }` — Accelerates `Today`, `Upcoming`, `Overdue`, and due-date sorting.
- `{ userId: 1, createdAt: -1 }` — Accelerates recent activity and newest-first task listing.
