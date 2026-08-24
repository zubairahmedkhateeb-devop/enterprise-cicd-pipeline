// -----------------------------------------------------------------------
// Server entry point.
// Responsible for starting the HTTP server and handling process-level
// concerns: graceful shutdown and unexpected error capture. Application
// wiring itself (middleware, routes) lives in app.js so that app.js can
// be imported directly in tests without binding to a real port.
// -----------------------------------------------------------------------

const app = require('./app');
const config = require('./config/index');
const logger = require('./config/logger');

const server = app.listen(config.port, () => {
  logger.info(`Server running in ${config.env} mode on port ${config.port}`);
  logger.info(`Swagger docs available at http://localhost:${config.port}/api-docs`);
});

// --- Graceful shutdown ---------------------------------------------------
// Ensures in-flight requests finish before the process exits, which
// matters when running under Docker/Kubernetes where SIGTERM is sent on
// container stop.
function shutdown(signal) {
  logger.info(`${signal} received: closing HTTP server gracefully`);
  server.close(() => {
    logger.info('HTTP server closed. Exiting process.');
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// --- Safety net for truly unexpected errors -------------------------------
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Promise Rejection:', reason);
  // Fail fast: an unhandled rejection often indicates a bug that could
  // leave the app in an inconsistent state.
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  process.exit(1);
});

module.exports = server;
