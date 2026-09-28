// tests/unit/app.test.js

const request = require('supertest');

const app = require('../../src/app');

describe('404 handler', () => {
  test('should return HTTP 404 response for unknown routes', async () => {
    const res = await request(app).get('/no-such-route');
    expect(res.statusCode).toBe(404);
    expect(res.body.status).toBe('error');
    expect(res.body.error.code).toBe(404);
  });
});
