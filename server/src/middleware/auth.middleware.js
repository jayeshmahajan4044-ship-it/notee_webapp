import jwt from 'jsonwebtoken';
import { ApiError } from '../utils/ApiError.js';
import { getJwtSecret } from '../services/auth.service.js';

/**
 * Verifies the HTTP-only JWT cookie and attaches req.user = { id }.
 */
export function requireAuth(req, _res, next) {
  const token = req.cookies?.token;
  if (!token) {
    return next(new ApiError(401, 'Authentication required'));
  }

  const secret = getJwtSecret();

  try {
    const payload = jwt.verify(token, secret);
    req.user = { id: payload.sub };
    return next();
  } catch {
    return next(new ApiError(401, 'Invalid or expired authentication token'));
  }
}
