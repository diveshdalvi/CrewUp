import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

process.env.JWT_SECRET = process.env.JWT_SECRET || 'crewup-test-secret-at-least-32-characters';
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/crewup-test';

const require = createRequire(import.meta.url);
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const env = require('../config/env.js');
const User = require('../models/User.js');
const Event = require('../models/Event.js');
const Application = require('../models/Application.js');
const ScoreEvent = require('../models/ScoreEvent.js');
const app = require('../app.js');

let mongo;
let organizer;
let volunteer;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Promise.all([User.init(), Event.init(), Application.init(), ScoreEvent.init()]);
});

beforeEach(async () => {
  await Promise.all([ScoreEvent.deleteMany({}), Application.deleteMany({}), Event.deleteMany({}), User.deleteMany({})]);
  [organizer, volunteer] = await User.create([
    { name: 'Organizer', email: 'organizer@example.com', passwordHash: 'unused', role: 'organizer' },
    { name: 'Volunteer', email: 'volunteer@example.com', passwordHash: 'unused', role: 'volunteer', trustScore: 83 },
  ]);
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

function cookieFor(user) {
  return `crewup_token=${jwt.sign({ sub: user.id }, env.JWT_SECRET, { expiresIn: '1h' })}`;
}

async function setupApplication() {
  const event = await Event.create({
    organizerId: organizer._id,
    title: 'Park planting day',
    description: 'Plant native trees in the park.',
    city: 'Pune',
    venue: 'Central Park',
    date: new Date('2030-07-01T09:00:00.000Z'),
    roleName: 'Gardener',
    headcount: 5,
    filledCount: 1,
    pay: 0,
    perks: ['Lunch'],
  });
  const application = await Application.create({
    eventId: event._id,
    volunteerId: volunteer._id,
    status: 'attended',
    checkInCode: '0123ABCD',
    checkedInAt: new Date('2030-07-01T09:00:00.000Z'),
  });
  await ScoreEvent.create({ volunteerId: volunteer._id, applicationId: application._id, delta: 3, reason: 'attended' });
  return { event, application };
}

describe('volunteer self-service API', () => {
  it('returns the volunteer’s applications with event details and check-in code', async () => {
    const { event, application } = await setupApplication();
    const response = await request(app)
      .get('/api/me/applications')
      .set('Cookie', cookieFor(volunteer))
      .expect(200);

    expect(response.body.applications).toHaveLength(1);
    expect(response.body.applications[0]).toMatchObject({
      _id: application.id,
      status: 'attended',
      checkInCode: '0123ABCD',
      eventId: { _id: event.id, title: 'Park planting day', city: 'Pune' },
    });
    expect(response.body.applications[0].eventId).not.toHaveProperty('organizerId');
  });

  it('returns trust score and score history with event context', async () => {
    const { event, application } = await setupApplication();
    const response = await request(app)
      .get('/api/me/score')
      .set('Cookie', cookieFor(volunteer))
      .expect(200);

    expect(response.body.trustScore).toBe(83);
    expect(response.body.scoreEvents).toHaveLength(1);
    expect(response.body.scoreEvents[0]).toMatchObject({
      applicationId: { _id: application.id, eventId: { _id: event.id, title: 'Park planting day' } },
      delta: 3,
      reason: 'attended',
    });
  });

  it('requires volunteer authentication', async () => {
    await request(app).get('/api/me/applications').expect(401);
    await request(app).get('/api/me/score').set('Cookie', cookieFor(organizer)).expect(403);
  });
});
