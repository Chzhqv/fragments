// tests/unit/post.test.js

const request = require('supertest');

const app = require('../../src/app');
const hash = require('../../src/hash');

const email = 'test-user1@fragments-testing.com';
const password = 'test-password1';

describe('POST /v1/fragments', () => {
  // If the request is missing the Authorization header, it should be forbidden
  test('unauthenticated requests are denied', () =>
    request(app).post('/v1/fragments').set('Content-Type', 'text/plain').send('hello').expect(401));

  // Authenticated users can create a plain text fragment, and get its metadata back
  test('authenticated users can create a text/plain fragment', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth(email, password)
      .set('Content-Type', 'text/plain')
      .send('hello');

    expect(res.statusCode).toBe(201);
    expect(res.body.status).toBe('ok');

    const { fragment } = res.body;
    expect(fragment.id).toEqual(expect.any(String));
    expect(fragment.ownerId).toBe(hash(email));
    expect(fragment.type).toBe('text/plain');
    expect(fragment.size).toEqual(expect.any(Number));
    expect(Date.parse(fragment.created)).not.toBeNaN();
    expect(Date.parse(fragment.updated)).not.toBeNaN();
  });

  // The size match the number of bytes
  test('fragment size equals the number of bytes sent', async () => {
    const data = 'hello, fragments! ✨';
    const res = await request(app)
      .post('/v1/fragments')
      .auth(email, password)
      .set('Content-Type', 'text/plain')
      .send(data);

    expect(res.statusCode).toBe(201);
    expect(res.body.fragment.size).toBe(Buffer.byteLength(data));
  });

  // The Location header should point to the new fragment
  test('response includes a Location header for the new fragment', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth(email, password)
      .set('Content-Type', 'text/plain')
      .send('hello');

    expect(res.statusCode).toBe(201);
    expect(res.headers.location).toMatch(new RegExp(`/v1/fragments/${res.body.fragment.id}$`));
  });

  // Not supported types shokuld be rejected
  test('unsupported types are denied with 415', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth(email, password)
      .set('Content-Type', 'audio/webm')
      .send(JSON.stringify({ hello: 'world' }));

    expect(res.statusCode).toBe(415);
    expect(res.body.status).toBe('error');
    expect(res.body.error.code).toBe(415);
  });

  test('POST JSON', async () => {
    const res = await request(app)
      .post('/v1/fragments')
      .auth(email, password)
      .set('Content-Type', 'application/json')
      .send(JSON.stringify({ hello: 'world' }));

    expect(res.statusCode).toBe(201);
    expect(res.body.fragment.type).toBe('application/json');
  });
});
