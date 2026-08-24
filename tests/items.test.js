// -----------------------------------------------------------------------
// Tests for the Items CRUD REST API (/api/v1/items).
// Covers the full lifecycle: create -> read -> update -> delete, plus
// validation and not-found error paths.
// -----------------------------------------------------------------------

const request = require('supertest');
const app = require('../src/app');
const itemsService = require('../src/services/items.service');

// Start each test suite from a clean, empty in-memory store so tests
// don't depend on each other or on the seeded sample item.
beforeEach(() => {
  itemsService._resetStore();
});

describe('Items API', () => {
  describe('GET /api/v1/items', () => {
    it('should return an empty list initially', async () => {
      const res = await request(app).get('/api/v1/items');

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.count).toBe(0);
      expect(res.body.data).toEqual([]);
    });
  });

  describe('POST /api/v1/items', () => {
    it('should create a new item with valid data', async () => {
      const payload = { name: 'Keyboard', description: 'Mechanical keyboard', quantity: 5 };

      const res = await request(app).post('/api/v1/items').send(payload);

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toMatchObject(payload);
      expect(res.body.data.id).toBeDefined();
    });

    it('should reject a payload missing the required "name" field', async () => {
      const res = await request(app).post('/api/v1/items').send({ quantity: 5 });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.details.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/v1/items/:id', () => {
    it('should return a single item by id', async () => {
      const created = await request(app).post('/api/v1/items').send({ name: 'Monitor' });
      const id = created.body.data.id;

      const res = await request(app).get(`/api/v1/items/${id}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.id).toBe(id);
    });

    it('should return 404 for a non-existent id', async () => {
      const res = await request(app).get('/api/v1/items/does-not-exist');

      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /api/v1/items/:id', () => {
    it('should update an existing item', async () => {
      const created = await request(app).post('/api/v1/items').send({ name: 'Mouse' });
      const id = created.body.data.id;

      const res = await request(app).put(`/api/v1/items/${id}`).send({ quantity: 42 });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.quantity).toBe(42);
      expect(res.body.data.name).toBe('Mouse');
    });

    it('should return 404 when updating a non-existent item', async () => {
      const res = await request(app).put('/api/v1/items/does-not-exist').send({ quantity: 1 });

      expect(res.statusCode).toBe(404);
    });
  });

  describe('DELETE /api/v1/items/:id', () => {
    it('should delete an existing item', async () => {
      const created = await request(app).post('/api/v1/items').send({ name: 'Webcam' });
      const id = created.body.data.id;

      const deleteRes = await request(app).delete(`/api/v1/items/${id}`);
      expect(deleteRes.statusCode).toBe(204);

      const getRes = await request(app).get(`/api/v1/items/${id}`);
      expect(getRes.statusCode).toBe(404);
    });

    it('should return 404 when deleting a non-existent item', async () => {
      const res = await request(app).delete('/api/v1/items/does-not-exist');

      expect(res.statusCode).toBe(404);
    });
  });
});
