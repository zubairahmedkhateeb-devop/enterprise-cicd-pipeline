// -----------------------------------------------------------------------
// Express application factory.
// This file wires together all middleware, routes, and documentation but
// deliberately does NOT call app.listen() - that responsibility belongs
// to server.js. Separating "app" from "server" makes the app easy to
// import and test with supertest without opening a real network port.
// -----------------------------------------------------------------------

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');

const config = require('./config/index');
const swaggerSpec = require('./docs/swagger');
const requestLogger = require('./middlewares/requestLogger');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

const healthRoutes = require('./routes/health.routes');
const itemsRoutes = require('./routes/items.routes');

const app = express();

// --- Security & parsing middleware -------------------------------------
app.use(helmet()); // sets various security-related HTTP headers
app.use(cors({ origin: config.corsOrigin })); // enable CORS per configuration
app.use(express.json()); // parse application/json request bodies
app.use(express.urlencoded({ extended: true })); // parse form-encoded bodies

// --- Observability -------------------------------------------------------
app.use(requestLogger); // log every request/response with timing

// --- API documentation ---------------------------------------------------
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// --- Routes ----------------------------------------------------------------
app.use('/health', healthRoutes);
app.use('/api/v1/items', itemsRoutes);

// Friendly root route so hitting "/" doesn't just 404 with no context
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Enterprise CI/CD Pipeline API is running',
    docs: '/api-docs',
    health: '/health'
  });
});

// --- Error handling (must be registered last) -----------------------------
app.use(notFound); // catch unmatched routes -> 404
app.use(errorHandler); // catch all errors -> consistent JSON response

module.exports = app;
