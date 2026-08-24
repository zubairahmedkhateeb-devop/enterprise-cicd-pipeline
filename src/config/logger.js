// -----------------------------------------------------------------------
// Winston logger configuration.
// Provides a single, application-wide logger instance with:
//   - Colorized, human-readable output in development
//   - Plain JSON output in production (easier for log aggregators to parse)
//   - Timestamped entries
// -----------------------------------------------------------------------

const winston = require('winston');
const config = require('./index');

// Custom format for local/development readability, e.g.:
// 2026-07-21 10:00:00 [info]: Server started on port 3000
const developmentFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(
    ({ timestamp, level, message, ...meta }) =>
      `${timestamp} [${level}]: ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ''}`
  )
);

// Structured JSON format for production, ideal for ingestion by tools like
// ELK, Datadog, or CloudWatch Logs.
const productionFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

const logger = winston.createLogger({
  level: config.logLevel,
  format: config.isProduction ? productionFormat : developmentFormat,
  transports: [new winston.transports.Console()],
  // Prevent Winston from exiting the process on handled exceptions
  exitOnError: false
});

// Silence logs during automated test runs to keep CI output clean,
// unless someone explicitly wants verbose logs for debugging.
if (config.isTest) {
  logger.transports.forEach((t) => {
    t.silent = true;
  });
}

module.exports = logger;
