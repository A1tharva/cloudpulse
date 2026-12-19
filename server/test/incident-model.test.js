const test = require('node:test');
const assert = require('node:assert/strict');
const Incident = require('../src/models/Incident');

test('incident requires a title and service', async () => {
  const incident = new Incident({});
  await assert.rejects(incident.validate(), (error) => {
    assert.ok(error.errors.title); assert.ok(error.errors.service); return true;
  });
});
test('incident trims strings and applies safe defaults', () => {
  const incident = new Incident({ title: '  API latency  ', service: '  Payments  ' });
  assert.equal(incident.title, 'API latency'); assert.equal(incident.service, 'Payments');
  assert.equal(incident.severity, 'medium'); assert.equal(incident.status, 'open'); assert.equal(incident.description, '');
});
test('incident rejects unsupported severity and status values', async () => {
  const incident = new Incident({ title: 'Database outage', service: 'Database', severity: 'extreme', status: 'paused' });
  await assert.rejects(incident.validate(), (error) => { assert.ok(error.errors.severity); assert.ok(error.errors.status); return true; });
});
test('incident enforces title length', async () => {
  const incident = new Incident({ title: 'bad', service: 'API' });
  await assert.rejects(incident.validate(), (error) => Boolean(error.errors.title));
});
