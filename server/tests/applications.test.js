import { before, after, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import Application from '../src/models/Application.js';

let mongod;
const valid = { company: 'Ciena', role: 'Software Engineer', status: 'Applied' };

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});
after(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});
beforeEach(() => Application.deleteMany({}));

describe('POST /api/applications', () => {
  it('creates an application and persists it', async () => {
    const res = await request(app).post('/api/applications').send(valid);
    assert.equal(res.status, 201);
    assert.equal(res.body.company, 'Ciena');
    assert.equal(await Application.countDocuments(), 1);
  });

  it('rejects missing required fields with field errors', async () => {
    const res = await request(app).post('/api/applications').send({ status: 'Applied' });
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.company);
    assert.ok(res.body.errors.role);
  });

  it('rejects an invalid status and a bad URL', async () => {
    const res = await request(app).post('/api/applications').send({ ...valid, status: 'Ghosted', jobUrl: 'nope' });
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.status);
    assert.ok(res.body.errors.jobUrl);
  });

  it('ignores fields outside the whitelist', async () => {
    const res = await request(app).post('/api/applications').send({ ...valid, _id: '507f1f77bcf86cd799439011' });
    assert.notEqual(res.body._id, '507f1f77bcf86cd799439011');
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await request(app).post('/api/applications').set('Content-Type', 'application/json').send('{bad');
    assert.equal(res.status, 400);
  });
});

describe('GET /api/applications', () => {
  beforeEach(() =>
    Application.create([
      valid,
      { company: 'Google', role: 'SDE Intern', status: 'Interview' },
      { company: 'DRDO', role: 'Web Intern', status: 'Offer' },
    ])
  );

  it('lists all', async () => {
    const res = await request(app).get('/api/applications');
    assert.equal(res.body.length, 3);
  });
  it('filters by status', async () => {
    const res = await request(app).get('/api/applications?status=Interview');
    assert.deepEqual(res.body.map((a) => a.company), ['Google']);
  });
  it('searches company or role case-insensitively', async () => {
    const res = await request(app).get('/api/applications?search=intern');
    assert.equal(res.body.length, 2);
  });
  it('treats regex characters in search literally', async () => {
    const res = await request(app).get('/api/applications?search=.*');
    assert.equal(res.status, 200);
    assert.equal(res.body.length, 0);
  });
  it('rejects an unknown status filter', async () => {
    const res = await request(app).get('/api/applications?status=Nope');
    assert.equal(res.status, 400);
  });
  it('returns stats per status', async () => {
    const res = await request(app).get('/api/applications/stats');
    assert.equal(res.body.total, 3);
    assert.equal(res.body.Offer, 1);
    assert.equal(res.body.Rejected, 0);
  });
});

describe('GET/PUT/DELETE /api/applications/:id', () => {
  it('returns 400 for an invalid id and 404 for a missing one', async () => {
    assert.equal((await request(app).get('/api/applications/abc')).status, 400);
    assert.equal((await request(app).get('/api/applications/507f1f77bcf86cd799439011')).status, 404);
  });

  it('updates with validation', async () => {
    const { body } = await request(app).post('/api/applications').send(valid);
    const ok = await request(app).put(`/api/applications/${body._id}`).send({ status: 'Offer' });
    assert.equal(ok.body.status, 'Offer');
    const bad = await request(app).put(`/api/applications/${body._id}`).send({ company: '' });
    assert.equal(bad.status, 400);
  });

  it('deletes', async () => {
    const { body } = await request(app).post('/api/applications').send(valid);
    assert.equal((await request(app).delete(`/api/applications/${body._id}`)).status, 204);
    assert.equal(await Application.countDocuments(), 0);
  });
});
