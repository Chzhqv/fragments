// tests/unit/put.test.js

const request = require('supertest');

const app = require('../../src/app');

const email = 'test-user1@fragments-testing.com';
const password = 'test-password1';

describe('PUT /v1/fragments/:id', () => {
  // no auth
  test('post fragment with no auth', async () => {
    const created = await request(app)
      .post('/v1/fragments')
      .auth(email, password)
      .set('Content-Type', 'text/plain')
      .send('hello');
    expect(created.statusCode).toBe(201);

    const { id } = created.body.fragment;

    const res = await request(app).put(`/v1/fragments/${id}`);
    expect(res.statusCode).toBe(401);
  });

  // update works
  test('updates existing fragment', async () => {
    const created = await request(app)
      .post('/v1/fragments')
      .auth(email, password)
      .set('Content-Type', 'text/plain')
      .send('hello');
    expect(created.statusCode).toBe(201);

    const { id } = created.body.fragment;

    const res = await request(app)
      .put(`/v1/fragments/${id}`)
      .auth(email, password)
      .set('Content-Type', 'text/plain')
      .send('hello world');
    expect(res.statusCode).toBe(200);
    expect(res.body.fragment.id).toBe(id);
    expect(res.body.fragment.size).toEqual(11);
  });

  //data really changed
  test('updated fragment data changed', async () => {
    const created = await request(app)
      .post('/v1/fragments')
      .auth(email, password)
      .set('Content-Type', 'text/plain')
      .send('hello');
    expect(created.statusCode).toBe(201);

    const { id } = created.body.fragment;

    await request(app)
      .put(`/v1/fragments/${id}`)
      .auth(email, password)
      .set('Content-Type', 'text/plain')
      .send('hello world');
    const putRes = await request(app).get(`/v1/fragments/${id}`).auth(email, password);
    expect(putRes.statusCode).toBe(200);
    expect(putRes.headers['content-type']).toMatch(/^text\/plain/);
    expect(putRes.text).toBe('hello world');
  });

  //updated fragment type differs
  test('updated fragment data type is different', async () => {
    const created = await request(app)
      .post('/v1/fragments')
      .auth(email, password)
      .set('Content-Type', 'text/plain')
      .send('hello');
    expect(created.statusCode).toBe(201);

    const { id } = created.body.fragment;

    const res = await request(app)
      .put(`/v1/fragments/${id}`)
      .auth(email, password)
      .set('Content-Type', 'text/markdown')
      .send('# hi');
    expect(res.statusCode).toBe(400);
    const putRes = await request(app).get(`/v1/fragments/${id}`).auth(email, password);
    expect(putRes.statusCode).toBe(200);
  });

  //data is not found
  test('update non existing fragment', async () => {
    const res = await request(app)
      .put(`/v1/fragments/fake-id`)
      .auth(email, password)
      .set('Content-Type', 'text/plain')
      .send('hello world');
    expect(res.statusCode).toBe(404);
  });

  //unsupported type
  test('updated fragment data type is unsupported', async () => {
    const created = await request(app)
      .post('/v1/fragments')
      .auth(email, password)
      .set('Content-Type', 'text/plain')
      .send('hello');
    expect(created.statusCode).toBe(201);

    const { id } = created.body.fragment;

    const res = await request(app)
      .put(`/v1/fragments/${id}`)
      .auth(email, password)
      .set('Content-Type', 'audio/webm')
      .send('example.webm');
    expect(res.statusCode).toBe(415);
    const putRes = await request(app).get(`/v1/fragments/${id}`).auth(email, password);
    expect(putRes.statusCode).toBe(200);
  });
});
