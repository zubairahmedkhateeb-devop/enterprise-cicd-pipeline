// -----------------------------------------------------------------------
// Tests for the /health endpoint.
// Uses supertest to make in-memory HTTP requests against the Express app
// without needing to bind to a real network port.
// -----------------------------------------------------------------------

const request = require('supertest');
const app = require('../src/app');

describe('GET /health', () => {
  it('should return 200 with an UP status', async () => {
    const res = await request(app).get('/health');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe('UP');
    expect(typeof res.body.uptimeSeconds).toBe('number');
    expect(res.body.timestamp).toBeDefined();
  });
});

describe('GET /', () => {
  it('should return a welcome message with links', async () => {
    const res = await request(app).get('/');

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.docs).toBe('/api-docs');
  });
});

describe('GET /unknown-route', () => {
  it('should return 404 for unknown routes', async () => {
    const res = await request(app).get('/this-route-does-not-exist');

    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
