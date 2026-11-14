// tests/unit/get-by-id.test.js

const request = require('supertest');

const app = require('../../src/app');

const email = 'test-user1@fragments-testing.com';
const password = 'test-password1';

describe('GET /v1/fragments/:id', () => {
  // An existing fragment comes back as its raw data, with its own Content-Type
  test('returns the raw data of an existing fragment', async () => {
    const postRes = await request(app)
      .post('/v1/fragments')
      .auth(email, password)
      .set('Content-Type', 'text/plain')
      .send('hello fragment');
    expect(postRes.statusCode).toBe(201);

    const res = await request(app)
      .get(`/v1/fragments/${postRes.body.fragment.id}`)
      .auth(email, password);
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/^text\/plain/);
    expect(res.text).toBe('hello fragment');
  });

  // An id that doesn't exist for this user is not found
  test('returns 404 for a fragment that does not exist', async () => {
    const res = await request(app).get('/v1/fragments/no-such-id').auth(email, password);
    expect(res.statusCode).toBe(404);
    expect(res.body.status).toBe('error');
    expect(res.body.error.code).toBe(404);
  });

  test('returns the formatted markdown to html', async () => {
    const postRes = await request(app)
      .post('/v1/fragments')
      .auth(email, password)
      .set('Content-Type', 'text/markdown')
      .send('# Hello fragment');
    expect(postRes.statusCode).toBe(201);

    const res = await request(app)
      .get(`/v1/fragments/${postRes.body.fragment.id}`)
      .auth(email, password)
      .set('Accept', 'text/html');
    expect(res.statusCode).toBe(200);
    expect(res.headers.vary).toMatch(/Accept/);
    expect(res.headers['content-type']).toMatch(/^text\/html/);
    expect(res.text).toBe('<h1>Hello fragment</h1>\n');
  });

  test('returns the unformatted markdown', async () => {
    const postRes = await request(app)
      .post('/v1/fragments')
      .auth(email, password)
      .set('Content-Type', 'text/markdown')
      .send('# Hello fragment');
    expect(postRes.statusCode).toBe(201);

    const res = await request(app)
      .get(`/v1/fragments/${postRes.body.fragment.id}`)
      .auth(email, password);
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/^text\/markdown/);
    expect(res.text).toBe('# Hello fragment');
  });

  test('returns 406 on unsupported format', async () => {
    const postRes = await request(app)
      .post('/v1/fragments')
      .auth(email, password)
      .set('Content-Type', 'text/plain')
      .send('Hello fragment');
    expect(postRes.statusCode).toBe(201);

    const res = await request(app)
      .get(`/v1/fragments/${postRes.body.fragment.id}`)
      .auth(email, password)
      .set('Accept', 'text/html');
    expect(res.statusCode).toBe(406);
    expect(res.body.status).toBe('error');
    expect(res.body.error.code).toBe(406);
  });
});
