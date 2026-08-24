// -----------------------------------------------------------------------
// Request logging middleware.
// Logs every incoming HTTP request (method, path, status code, and
// response time) using the shared Winston logger. This gives visibility
// into API traffic without depending on a third-party service.
// -----------------------------------------------------------------------

const logger = require('../config/logger');

function requestLogger(req, res, next) {
  const startTime = process.hrtime.bigint();

  // Once the response has finished sending, log the outcome.
  res.on('finish', () => {
    const endTime = process.hrtime.bigint();
    const durationMs = Number(endTime - startTime) / 1_000_000;

    logger.http(`${req.method} ${req.originalUrl} ${res.statusCode} - ${durationMs.toFixed(1)}ms`);
  });

  next();
}

module.exports = requestLogger;
