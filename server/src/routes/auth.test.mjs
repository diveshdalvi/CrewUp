import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

process.env.JWT_SECRET = process.env.JWT_SECRET || 'crewup-test-secret-at-least-32-characters';
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/crewup-test';

const require = createRequire(import.meta.url);
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('../models/User.js');
const app = require('../app.js');

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await User.init();
});

beforeEach(async () => {
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

const organizer = {
  name: 'Casey Organizer',
  email: 'casey@example.com',
  password: 'strong-password',
  role: 'organizer',
};

describe('auth API', () => {
  it('registers an organizer, sets an httpOnly cookie, and omits passwordHash', async () => {
    const response = await request(app).post('/api/auth/register').send(organizer);
    expect(response.status).toBe(201);
    expect(response.body.user).toMatchObject({
      name: organizer.name,
      email: organizer.email,
      role: 'organizer',
      trustScore: 70,
    });
    expect(response.body.user).not.toHaveProperty('passwordHash');
    expect(response.headers['set-cookie'][0]).toMatch(/crewup_token=.*HttpOnly.*SameSite=Lax/i);
  });

  it('requires volunteers to confirm they are at least 18', async () => {
    const response = await request(app).post('/api/auth/register').send({ ...organizer, role: 'volunteer' });
    expect(response.status).toBe(400);
  });

  it('registers a volunteer when they confirm adulthood', async () => {
    const response = await request(app).post('/api/auth/register').send({
      ...organizer,
      role: 'volunteer',
      isAdult: true,
    });
    expect(response.status).toBe(201);
    expect(response.body.user.role).toBe('volunteer');
  });

  it('rejects duplicate emails case insensitively', async () => {
    await request(app).post('/api/auth/register').send(organizer).expect(201);
    const response = await request(app).post('/api/auth/register').send({ ...organizer, email: 'CASEY@example.com' });
    expect(response.status).toBe(409);
  });

  it('logs in and rejects invalid credentials', async () => {
    await request(app).post('/api/auth/register').send(organizer).expect(201);
    const success = await request(app).post('/api/auth/login').send({
      email: organizer.email.toUpperCase(),
      password: organizer.password,
    });
    expect(success.status).toBe(200);
    expect(success.headers['set-cookie'][0]).toMatch(/crewup_token=/);

    const failure = await request(app).post('/api/auth/login').send({
      email: organizer.email,
      password: 'wrong-password',
    });
    expect(failure.status).toBe(401);
  });

  it('returns the authenticated user and requires a valid cookie', async () => {
    const registered = await request(app).post('/api/auth/register').send(organizer).expect(201);
    const cookie = registered.headers['set-cookie'][0].split(';')[0];
    const me = await request(app).get('/api/auth/me').set('Cookie', cookie);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(organizer.email);
    expect(me.body.user).not.toHaveProperty('passwordHash');

    await request(app).get('/api/auth/me').expect(401);
  });

  it('clears the auth cookie on logout', async () => {
    const response = await request(app).post('/api/auth/logout');
    expect(response.status).toBe(200);
    expect(response.headers['set-cookie'][0]).toMatch(/crewup_token=.*Expires=/i);
  });

  it('limits repeated login attempts', async () => {
    const statuses = [];
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const response = await request(app).post('/api/auth/login').send({
        email: organizer.email,
        password: 'wrong-password',
      });
      statuses.push(response.status);
    }
    expect(statuses).toContain(429);
  });
});
