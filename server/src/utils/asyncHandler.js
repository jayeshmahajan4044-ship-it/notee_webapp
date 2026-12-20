/**
 * Wraps an async Express handler and forwards any thrown error to next().
 * @param {Function} fn - Async controller or middleware function.
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
