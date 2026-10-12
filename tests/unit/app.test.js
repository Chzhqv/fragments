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

describe('error handler', () => {
  // express.raw() rejects bodies over our 5mb limit, which goes to the error handler
  test('should return HTTP 413 response for a body over 5mb', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth('test-user1@fragments-testing.com', 'test-password1')
      .set('Content-Type', 'text/plain')
      .send(Buffer.alloc(6 * 1024 * 1024, 'a'));
    expect(res.statusCode).toBe(413);
    expect(res.body.status).toBe('error');
    expect(res.body.error.code).toBe(413);
  });
});
