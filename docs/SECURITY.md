# Notee — Security Architecture & Known Limitations

## 1. Security Controls Implemented

### Authentication & Password Handling
- **Password Hashing**: Passwords are hashed using `bcryptjs` with `12` salt rounds before storage (`passwordHash`). Plaintext passwords are never stored or logged.
- **Safe Serialization**: `User` schema marks `passwordHash` as `select: false` and deletes `passwordHash` inside `toJSON`.
- **HTTP-Only JWT Cookies**: JWTs (`expiresIn: '7d'`) are stored in `httpOnly` cookies (`SameSite=Lax` in development, `SameSite=None; Secure` in production for cross-origin Render deployments). Client-side JavaScript cannot read the token, mitigating XSS token theft.
- **Reverse Proxy Trust**: Express sets `app.set('trust proxy', 1)` so `express-rate-limit` and `Secure` cookie detection work accurately behind Render's TLS-terminating proxy.

### Authorization & Data Isolation
- **Server-Derived Identity**: `requireAuth` extracts `req.user.id` exclusively from the verified JWT `sub` claim.
- **Scoped Queries**: Every task read, update, delete, and dashboard aggregation filters by `{ userId: req.user.id }`. User-supplied `userId` fields in request bodies are stripped by Zod.

### Input Validation & Transport Hardening
- **Server-Side Zod Validation**: All request bodies, query parameters, and `:id` route parameters are validated via `validate.middleware.js`.
- **Payload Size Limit**: `express.json({ limit: '10kb' })` prevents oversized JSON payloads.
- **HTTP Security Headers**: `helmet()` sets standard security headers.
- **CORS**: Restricted to `process.env.CLIENT_URL` with `credentials: true`.
- **Rate Limiting**: `express-rate-limit` limits `/api/auth/register` and `/api/auth/login` to 20 requests per 15 minutes (skipped in `NODE_ENV=test`).
- **Safe Error Responses**: `error.middleware.js` suppresses stack traces and internal error messages for `5xx` errors in `production`.

### Secrets & Configuration
- `JWT_SECRET` and `MONGODB_URI` are loaded from environment variables; `.env` files are excluded via `.gitignore`.

## 2. Known Limitations
- **Cross-Site Third-Party Cookie Blocking**: When frontend and backend are hosted on separate `*.onrender.com` origins, `SameSite=None; Secure` is used; browsers that strictly block third-party cookies may omit the session cookie unless frontend and API share a custom domain or reverse proxy.
- **No CSRF Token Rotation**: `SameSite=Lax` (dev) / `SameSite=None; Secure` (prod) is paired with CORS origin restriction, but dedicated double-submit CSRF tokens are not implemented.
- **No Token Revocation List**: Stateless JWTs remain valid until expiry (7 days) if a cookie is somehow exfiltrated before logout, as there is no Redis/DB token blacklist.
- **No Email Verification or Password Reset**: Registration does not send verification emails, and self-service password reset is out of scope for the MVP.
- **Rate Limiter Memory Store**: `express-rate-limit` uses the default in-memory store, which resets on server restart and does not share state across multiple server instances.
