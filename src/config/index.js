// -----------------------------------------------------------------------
// Centralized configuration module.
// Loads environment variables once (via dotenv) and exposes a single,
// typed configuration object used throughout the application.
// This avoids scattering `process.env.X` calls across the codebase and
// makes it obvious which variables the app depends on.
// -----------------------------------------------------------------------

require('dotenv').config();

const config = {
  // Current runtime environment: development | production | test
  env: process.env.NODE_ENV || 'development',

  // Port the HTTP server binds to
  port: parseInt(process.env.PORT, 10) || 3000,

  // Minimum log level Winston will output
  logLevel: process.env.LOG_LEVEL || 'info',

  // CORS origin configuration ("*" means allow all - fine for local/dev)
  corsOrigin: process.env.CORS_ORIGIN || '*',

  // Convenience flags used across the codebase
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test'
};

module.exports = config;
