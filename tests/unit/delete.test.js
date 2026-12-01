// tests/unit/delete.test.js

const request = require('supertest');

const app = require('../../src/app');

const email = 'test-user1@fragments-testing.com';
const password = 'test-password1';

describe('DELETE /v1/fragments/:id', () => {
  // no auth
  test('delete fragment with no auth', async () => {
    const created = await request(app)
      .post('/v1/fragments')
      .auth(email, password)
      .set('Content-Type', 'text/plain')
      .send('hello');
    expect(created.statusCode).toBe(201);

    const { id } = created.body.fragment;

    const res = await request(app).delete(`/v1/fragments/${id}`);
    expect(res.statusCode).toBe(401);
  });

  // delete works
  test('deletes existing fragment', async () => {
    const created = await request(app)
      .post('/v1/fragments')
      .auth(email, password)
      .set('Content-Type', 'text/plain')
      .send('hello');
    expect(created.statusCode).toBe(201);

    const { id } = created.body.fragment;

    const res = await request(app).delete(`/v1/fragments/${id}`).auth(email, password);
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  //data really deleted
  test('deleted fragment data changed', async () => {
    const created = await request(app)
      .post('/v1/fragments')
      .auth(email, password)
      .set('Content-Type', 'text/plain')
      .send('hello');
    expect(created.statusCode).toBe(201);

    const { id } = created.body.fragment;

    await request(app).delete(`/v1/fragments/${id}`).auth(email, password);
    const deleteRes = await request(app).get(`/v1/fragments/${id}`).auth(email, password);
    expect(deleteRes.statusCode).toBe(404);
  });

  //data is not found
  test('delete non existing fragment', async () => {
    const res = await request(app).delete(`/v1/fragments/fake-id`).auth(email, password);
    expect(res.statusCode).toBe(404);
  });
});
