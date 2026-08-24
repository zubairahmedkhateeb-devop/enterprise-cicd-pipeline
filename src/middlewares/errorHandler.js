// -----------------------------------------------------------------------
// Centralized error handling middleware.
// This MUST be registered last, after all routes, so Express treats it as
// an error-handling middleware (4 arguments: err, req, res, next).
//
// Responsibilities:
//   1. Log full error details server-side (always, including stack trace).
//   2. Return a clean, consistent JSON error response to the client.
//   3. Hide internal implementation details in production for
//      non-operational (unexpected) errors.
// -----------------------------------------------------------------------

const logger = require('../config/logger');
const config = require('../config/index');
const ApiError = require('../utils/ApiError');

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let error = err;

  // Normalize unexpected errors (e.g. thrown by a library) into ApiError
  // so the rest of this handler can rely on a consistent shape.
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    error = new ApiError(statusCode, error.message || 'Internal server error', false);
  }

  logger.error(error.message, {
    statusCode: error.statusCode,
    path: req.originalUrl,
    method: req.method,
    stack: error.stack
  });

  const response = {
    success: false,
    statusCode: error.statusCode,
    message: error.isOperational ? error.message : 'Internal server error',
    ...(error.details && error.details.length > 0 && { details: error.details }),
    // Only leak stack traces outside of production, useful for local debugging
    ...(!config.isProduction && { stack: error.stack })
  };

  res.status(error.statusCode).json(response);
}

module.exports = errorHandler;
