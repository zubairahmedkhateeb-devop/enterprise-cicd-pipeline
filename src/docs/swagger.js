// -----------------------------------------------------------------------
// Swagger / OpenAPI configuration.
// Generates an OpenAPI 3.0 specification from JSDoc comments found in the
// route files, and exposes an interactive Swagger UI at /api-docs.
// -----------------------------------------------------------------------

const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Enterprise CI/CD Pipeline API',
      version: '1.0.0',
      description:
        'REST API demonstrating a production-style Node.js/Express service with ' +
        'health checks, CRUD operations, validation, logging, and centralized error handling. ' +
        'Built as part of the "Enterprise CI/CD Pipeline with GitHub Actions & Docker" portfolio project.',
      contact: {
        name: 'Zubair',
        url: 'https://github.com/'
      },
      license: {
        name: 'MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Local development server'
      }
    ]
  },
  // Files containing the @openapi JSDoc annotations
  apis: ['./src/routes/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
