import { ApiError } from '../utils/ApiError.js';

/**
 * Validates req[target] (body, query, or params) against a Zod schema.
 * Replaces req[target] with the parsed, stripped output on success.
 * @param {import('zod').ZodSchema} schema - Zod schema to validate against.
 * @param {'body'|'query'|'params'} [target='body'] - Request property to validate.
 */
export function validate(schema, target = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || target,
        message: issue.message,
      }));
      return next(new ApiError(400, 'Validation failed', details));
    }

    req[target] = result.data;
    return next();
  };
}
