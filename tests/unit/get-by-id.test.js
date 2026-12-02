// tests/unit/get-by-id.test.js

const fs = require('fs');
const path = require('path');
const request = require('supertest');
const sharp = require('sharp');

const app = require('../../src/app');

const email = 'test-user1@fragments-testing.com';
const password = 'test-password1';

// POST a fragment and return its id
async function postFragment(type, body) {
  const res = await request(app)
    .post('/v1/fragments')
    .auth(email, password)
    .set('Content-Type', type)
    .send(body);
  expect(res.statusCode).toBe(201);
  return res.body.fragment.id;
}

// Collect a binary response body into a Buffer
function binaryParser(res, callback) {
  const chunks = [];
  res.on('data', (chunk) => chunks.push(chunk));
  res.on('end', () => callback(null, Buffer.concat(chunks)));
}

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

  test('converts csv to json', async () => {
    const id = await postFragment('text/csv', 'name,age\nana,3\nbo,5\n');

    const res = await request(app)
      .get(`/v1/fragments/${id}`)
      .auth(email, password)
      .set('Accept', 'application/json');
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/^application\/json/);
    expect(res.body).toEqual([
      { name: 'ana', age: '3' },
      { name: 'bo', age: '5' },
    ]);
  });

  test('converts json to yaml', async () => {
    const id = await postFragment(
      'application/json',
      JSON.stringify({ name: 'ana', tags: ['a', 'b'] })
    );

    const res = await request(app)
      .get(`/v1/fragments/${id}`)
      .auth(email, password)
      .set('Accept', 'application/yaml');
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/^application\/yaml/);
    expect(res.text).toBe('name: ana\ntags:\n  - a\n  - b\n');
  });

  test('converts yaml to plain text', async () => {
    const id = await postFragment('application/yaml', 'name: bo\nage: 5\n');

    const res = await request(app)
      .get(`/v1/fragments/${id}`)
      .auth(email, password)
      .set('Accept', 'text/plain');
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/^text\/plain/);
    expect(res.text).toBe('name: bo\nage: 5\n');
  });

  // sharp reports avif as 'heif', since AVIF is stored in a HEIF container
  test.each([
    ['image/jpeg', 'jpeg'],
    ['image/webp', 'webp'],
    ['image/gif', 'gif'],
    ['image/avif', 'heif'],
  ])('converts png to %s', async (type, sharpFormat) => {
    const png = fs.readFileSync(path.join(__dirname, '../fixtures/test.png'));
    const id = await postFragment('image/png', png);

    const res = await request(app)
      .get(`/v1/fragments/${id}`)
      .auth(email, password)
      .set('Accept', type)
      .buffer(true)
      .parse(binaryParser);
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toBe(type);
    const { format, width, height } = await sharp(res.body).metadata();
    expect(format).toBe(sharpFormat);
    expect([width, height]).toEqual([16, 16]);
  });
});
