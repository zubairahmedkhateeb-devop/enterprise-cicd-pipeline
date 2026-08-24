// -----------------------------------------------------------------------
// ApiError: a custom Error subclass used to represent "operational"
// errors - i.e. expected failure conditions (validation failure, resource
// not found, etc.) as opposed to unexpected programming bugs.
//
// Using a dedicated error type lets the centralized error handler
// middleware distinguish between errors we intentionally throw (safe to
// show a clean message to the client) and unexpected exceptions (which
// should be logged in detail but hidden from the client in production).
// -----------------------------------------------------------------------

class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP status code to return (e.g. 404, 400)
   * @param {string} message - Human readable error message
   * @param {boolean} isOperational - true for expected/handled errors
   * @param {Array} details - optional array of validation error details
   */
  constructor(statusCode, message, isOperational = true, details = []) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.details = details;

    // Capture a clean stack trace excluding the constructor call itself
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message, details = []) {
    return new ApiError(400, message, true, details);
  }

  static notFound(message = 'Resource not found') {
    return new ApiError(404, message, true);
  }

  static internal(message = 'Internal server error') {
    return new ApiError(500, message, false);
  }
}

module.exports = ApiError;
