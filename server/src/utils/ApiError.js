/**
 * Operational HTTP error with status code and optional validation details.
 */
export class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP status code.
   * @param {string} message - Safe client-facing error message.
   * @param {Array<{field?: string, message: string}>} [details] - Optional field-level errors.
   */
  constructor(statusCode, message, details = undefined) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}
