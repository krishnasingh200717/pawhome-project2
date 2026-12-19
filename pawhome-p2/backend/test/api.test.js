/* Automated API tests. Run with:  npm test
   Each test starts the app on a random port and calls it with fetch(). */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');
const fs = require('fs');
const { createApp } = require('../server');

const dataFile = path.join(os.tmpdir(), `pawhome-test-${process.pid}.json`);
let server, base;

before(async () => {
  const app = createApp({ dataFile, rateLimitMax: 1000, serveFrontend: false, logRequests: false });
  await new Promise(r => { server = app.listen(0, r); });
  base = `http://localhost:${server.address().port}`;
});
after(() => { server.close(); fs.rmSync(dataFile, { force: true }); });

const call = async (url, options = {}) => {
  const res = await fetch(base + url, {
    ...options,
    headers: options.body ? { 'Content-Type': 'application/json' } : {},
    body: options.body ? (typeof options.body === 'string' ? options.body : JSON.stringify(options.body)) : undefined
  });
  const text = await res.text();
  return { status: res.status, headers: res.headers, body: text ? JSON.parse(text) : null };
};

const goodRequest = (extra = {}) => ({
  petId: 1, name: 'Krishna', phone: '9876543210', address: 'Andheri West, Mumbai',
  home: 'Flat', had: 'Yes', reason: 'I love dogs and have time for one', ...extra
});

test('GET /api/health -> 200', async () => {
  const r = await call('/api/health');
  assert.equal(r.status, 200);
  assert.equal(r.body.status, 'ok');
});

test('GET /api/pets -> 200 with 12 pets', async () => {
  const r = await call('/api/pets');
  assert.equal(r.status, 200);
  assert.equal(r.body.count, 12);
  assert.equal(r.body.data.length, 12);
});

test('GET /api/pets filters: type, city, q, sort', async () => {
  assert.equal((await call('/api/pets?type=Cat')).body.count, 3);
  assert.equal((await call('/api/pets?city=pune')).body.count, 4);
  assert.equal((await call('/api/pets?type=Dog&size=Large')).body.count, 2);
  assert.equal((await call('/api/pets?q=labrador')).body.count, 1);
  const sorted = (await call('/api/pets?sort=name')).body.data.map(p => p.name);
  assert.deepEqual(sorted, [...sorted].sort((a, b) => a.localeCompare(b)));
});

test('GET /api/pets with a bad filter -> 400 with fieldErrors', async () => {
  const r = await call('/api/pets?type=Dragon&sort=random');
  assert.equal(r.status, 400);
  assert.ok(r.body.fieldErrors.type);
  assert.ok(r.body.fieldErrors.sort);
  const twice = await call('/api/pets?type=Dog&type=Cat');
  assert.equal(twice.status, 400);
});

test('GET /api/pets/:id -> 200, 404, 400', async () => {
  const ok = await call('/api/pets/1');
  assert.equal(ok.status, 200);
  assert.equal(ok.body.data.name, 'Bruno');
  assert.equal((await call('/api/pets/999')).status, 404);
  assert.equal((await call('/api/pets/abc')).status, 400);
  assert.equal((await call('/api/pets/-1')).status, 400);
});

test('POST /api/adoption-requests (valid) -> 201 with Location header', async () => {
  const r = await call('/api/adoption-requests', { method: 'POST', body: goodRequest() });
  assert.equal(r.status, 201);
  assert.match(r.headers.get('location'), /^\/api\/adoption-requests\/\d+$/);
  assert.equal(r.body.data.petName, 'Bruno');
  assert.equal(r.body.data.fee, 500, 'fee must come from the server data');
  assert.match(r.body.data.reference, /^PAW-\d{4}$/);
  assert.equal(r.body.data.status, 'received');
});

test('POST ignores a fee sent by the client', async () => {
  const r = await call('/api/adoption-requests', { method: 'POST', body: goodRequest({ fee: 0, status: 'approved' }) });
  assert.equal(r.status, 201);
  assert.equal(r.body.data.fee, 500);
  assert.equal(r.body.data.status, 'received');
});

test('POST with bad data -> 400 and a message per field', async () => {
  const r = await call('/api/adoption-requests', {
    method: 'POST',
    body: { petId: 1, name: 'K', phone: '12345', address: 'short', home: 'Castle', had: 'Maybe', reason: 'no' }
  });
  assert.equal(r.status, 400);
  for (const f of ['name', 'phone', 'address', 'home', 'had', 'reason']) assert.ok(r.body.fieldErrors[f], `missing error for ${f}`);
});

test('POST with an empty body -> 400', async () => {
  const r = await call('/api/adoption-requests', { method: 'POST', body: {} });
  assert.equal(r.status, 400);
  assert.ok(r.body.fieldErrors.name && r.body.fieldErrors.phone && r.body.fieldErrors.petId);
});

test('POST for a pet that does not exist -> 400 on petId', async () => {
  const r = await call('/api/adoption-requests', { method: 'POST', body: goodRequest({ petId: 999 }) });
  assert.equal(r.status, 400);
  assert.match(r.body.fieldErrors.petId, /No pet/);
});

test('POST with wrong types -> 400 (not a crash)', async () => {
  const r = await call('/api/adoption-requests', { method: 'POST', body: goodRequest({ name: 12345, phone: ['9876543210'] }) });
  assert.equal(r.status, 400);
  const arr = await call('/api/adoption-requests', { method: 'POST', body: '[1,2,3]' });
  assert.equal(arr.status, 400);
});

test('POST with broken JSON -> 400', async () => {
  const r = await call('/api/adoption-requests', { method: 'POST', body: '{"petId": 1, "name": ' });
  assert.equal(r.status, 400);
  assert.match(r.body.message, /Malformed JSON/);
});

test('POST with a huge body -> 413', async () => {
  const r = await call('/api/adoption-requests', { method: 'POST', body: goodRequest({ reason: 'x'.repeat(20000) }) });
  assert.equal(r.status, 413);
});

test('GET list, GET one, DELETE -> 204, then GET -> 404', async () => {
  const created = await call('/api/adoption-requests', { method: 'POST', body: goodRequest({ petId: 2 }) });
  const id = created.body.data.id;

  const list = await call('/api/adoption-requests?petId=2');
  assert.equal(list.status, 200);
  assert.ok(list.body.data.some(x => x.id === id));
  assert.equal((await call('/api/adoption-requests?petId=zero')).status, 400);

  assert.equal((await call(`/api/adoption-requests/${id}`)).status, 200);
  assert.equal((await call(`/api/adoption-requests/${id}`, { method: 'DELETE' })).status, 204);
  assert.equal((await call(`/api/adoption-requests/${id}`)).status, 404);
  assert.equal((await call(`/api/adoption-requests/${id}`, { method: 'DELETE' })).status, 404);
  assert.equal((await call('/api/adoption-requests/abc')).status, 400);
});

test('unknown route -> 404 JSON, wrong method -> 405 with Allow', async () => {
  const nf = await call('/api/unicorns');
  assert.equal(nf.status, 404);
  assert.equal(nf.body.error, 'Not Found');
  const na = await call('/api/pets', { method: 'DELETE' });
  assert.equal(na.status, 405);
  assert.equal(na.headers.get('allow'), 'GET');
});

test('every error has the same JSON shape', async () => {
  const r = await call('/api/pets/999');
  for (const key of ['status', 'error', 'message', 'path', 'timestamp']) assert.ok(key in r.body, `missing ${key}`);
});

test('rate limit: too many POSTs -> 429 with Retry-After', async () => {
  const app = createApp({ dataFile: null, rateLimitMax: 2, serveFrontend: false, logRequests: false });
  const s = await new Promise(r => { const x = app.listen(0, () => r(x)); });
  const url = `http://localhost:${s.address().port}/api/adoption-requests`;
  const post = () => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(goodRequest()) });
  assert.equal((await post()).status, 201);
  assert.equal((await post()).status, 201);
  const third = await post();
  assert.equal(third.status, 429);
  assert.ok(third.headers.get('retry-after'));
  s.close();
});
