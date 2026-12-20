import rateLimit from 'express-rate-limit';

/**
 * Rate limiter for sensitive authentication endpoints.
 * Skipped during automated test runs to allow deterministic test suites.
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
  },
});
