// tests/unit/get-metadata.test.js

const request = require('supertest');

const app = require('../../src/app');

const email = 'test-user1@fragments-testing.com';
const password = 'test-password1';

describe('GET /v1/fragments/:id/metadata', () => {
  test('unauthenticated requests are denied', () =>
    request(app).get('/v1/fragments/some-id/metadata').expect(401));

  test('returns 404 for a fragment that does not exist', async () => {
    const res = await request(app).get('/v1/fragments/no-such-id/metadata').auth(email, password);
    expect(res.statusCode).toBe(404);
    expect(res.body.status).toBe('error');
    expect(res.body.error.code).toBe(404);
  });

  test('returns the metadata of an existing fragment', async () => {
    const postRes = await request(app)
      .post('/v1/fragments')
      .auth(email, password)
      .set('Content-Type', 'application/json')
      .send(JSON.stringify({ hello: 'world' }));
    expect(postRes.statusCode).toBe(201);

    const res = await request(app)
      .get(`/v1/fragments/${postRes.body.fragment.id}/metadata`)
      .auth(email, password);
    expect(res.statusCode).toBe(200);
    expect(res.body.fragment).toEqual(postRes.body.fragment);
  });
});
