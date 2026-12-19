const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const app = require('../src/app');

let server;
let baseUrl;

test.before(async () => {
  const uri = `mongodb://127.0.0.1:27017/cloudpulse_test_${process.pid}`;
  await mongoose.connect(uri);
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await new Promise((resolve) => server.close(resolve));
});

async function json(path, options) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const body = response.status === 204 ? null : await response.json();
  return { response, body };
}

test('health endpoint responds', async () => {
  const { response, body } = await json('/api/health');
  assert.equal(response.status, 200);
  assert.equal(body.status, 'ok');
});

test('incident CRUD, filtering, and validation work end to end', async () => {
  const headers = { 'content-type': 'application/json' };
  const invalid = await json('/api/incidents', { method: 'POST', headers, body: JSON.stringify({ service: 'Payments' }) });
  assert.equal(invalid.response.status, 400);
  const malformed = await json('/api/incidents', { method: 'POST', headers, body: '{not json' });
  assert.equal(malformed.response.status, 400);

  const created = await json('/api/incidents', { method: 'POST', headers, body: JSON.stringify({ title: 'Payment API latency', service: 'Payments API', severity: 'high', owner: 'A. Yadav' }) });
  assert.equal(created.response.status, 201);
  assert.equal(created.body.data.status, 'open');
  const id = created.body.data._id;

  const listed = await json('/api/incidents?q=Payments');
  assert.equal(listed.response.status, 200);
  assert.equal(listed.body.count, 1);
  assert.equal(listed.body.data[0]._id, id);
  const literalSearch = await json('/api/incidents?q=%5B');
  assert.equal(literalSearch.response.status, 200);
  assert.equal(literalSearch.body.count, 0);

  const updated = await json(`/api/incidents/${id}`, { method: 'PATCH', headers, body: JSON.stringify({ status: 'resolved' }) });
  assert.equal(updated.response.status, 200);
  assert.equal(updated.body.data.status, 'resolved');

  const deleted = await json(`/api/incidents/${id}`, { method: 'DELETE' });
  assert.equal(deleted.response.status, 204);
  const missing = await json(`/api/incidents/${id}`);
  assert.equal(missing.response.status, 404);
});
