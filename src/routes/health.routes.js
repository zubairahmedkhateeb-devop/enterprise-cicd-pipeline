// -----------------------------------------------------------------------
// Health check route.
// Exposes a simple, dependency-free endpoint used by:
//   - Docker HEALTHCHECK instructions
//   - Kubernetes liveness/readiness probes (if ever deployed there)
//   - Uptime monitoring tools
//   - The GitHub Actions CI pipeline to verify the container actually boots
// -----------------------------------------------------------------------

const express = require('express');

const router = express.Router();

/**
 * @openapi
 * /health:
 *   get:
 *     summary: Health check endpoint
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is healthy
 */
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'UP',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
