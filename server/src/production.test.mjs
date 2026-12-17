import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

process.env.NODE_ENV = 'production';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'crewup-test-secret-at-least-32-characters';
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/crewup-test';

const require = createRequire(import.meta.url);
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('./app.js');

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

describe('production client serving', () => {
  it('serves built client files and falls back for client routes', async () => {
    const home = await request(app).get('/').expect(200);
    expect(home.text).toContain('CrewUp — Community starts here');

    const route = await request(app).get('/my-applications').expect(200);
    expect(route.text).toContain('id="root"');
  });

  it('keeps unknown API paths in the JSON API error handler', async () => {
    const response = await request(app).get('/api/does-not-exist').expect(404);
    expect(response.body.error.message).toContain('Route not found');
  });
});
