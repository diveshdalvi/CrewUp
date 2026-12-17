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
const app = require('../app.js');

let mongo;
let organizer;
let otherOrganizer;
let volunteer;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Promise.all([User.init(), Event.init()]);
});

beforeEach(async () => {
  await Promise.all([Event.deleteMany({}), User.deleteMany({})]);
  [organizer, otherOrganizer, volunteer] = await User.create([
    { name: 'Organizer', email: 'organizer@example.com', passwordHash: 'unused', role: 'organizer' },
    { name: 'Other Organizer', email: 'other@example.com', passwordHash: 'unused', role: 'organizer' },
    { name: 'Volunteer', email: 'volunteer@example.com', passwordHash: 'unused', role: 'volunteer' },
  ]);
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

function cookieFor(user) {
  const token = jwt.sign({ sub: user._id.toString() }, env.JWT_SECRET, { expiresIn: '1h' });
  return `crewup_token=${token}`;
}

function eventBody(overrides = {}) {
  return {
    title: 'Community Cleanup',
    description: 'Help clean the river walk.',
    city: 'Pune',
    venue: 'Riverside Park',
    date: '2030-06-01T10:00:00.000Z',
    roleName: 'Cleanup volunteer',
    headcount: 12,
    pay: 500,
    perks: ['Lunch'],
    ...overrides,
  };
}

describe('events API', () => {
  it('creates an event for the authenticated organizer with filledCount set by the server', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Cookie', cookieFor(organizer))
      .send(eventBody());

    expect(response.status).toBe(201);
    expect(response.body.event).toMatchObject({
      title: 'Community Cleanup',
      organizerId: organizer._id.toString(),
      headcount: 12,
      filledCount: 0,
      pay: 500,
      perks: ['Lunch'],
    });
  });

  it('validates event input and rejects client supplied ownership or filled count', async () => {
    const badValues = await request(app)
      .post('/api/events')
      .set('Cookie', cookieFor(organizer))
      .send(eventBody({ headcount: 0, pay: -1, date: 'not-a-date' }));
    expect(badValues.status).toBe(400);

    const protectedFields = await request(app)
      .post('/api/events')
      .set('Cookie', cookieFor(organizer))
      .send(eventBody({ organizerId: otherOrganizer._id.toString(), filledCount: 7 }));
    expect(protectedFields.status).toBe(400);
  });

  it('requires authentication and organizer role to create', async () => {
    await request(app).post('/api/events').send(eventBody()).expect(401);
    await request(app)
      .post('/api/events')
      .set('Cookie', cookieFor(volunteer))
      .send(eventBody())
      .expect(403);
  });

  it('lists events by date and returns a single event by id', async () => {
    const later = await Event.create({ ...eventBody({ date: '2031-06-01' }), organizerId: organizer._id });
    const earlier = await Event.create({ ...eventBody({ date: '2030-06-01' }), organizerId: organizer._id });

    const list = await request(app).get('/api/events').expect(200);
    expect(list.body.events.map((event) => event._id)).toEqual([earlier.id, later.id]);

    const detail = await request(app).get(`/api/events/${earlier.id}`).expect(200);
    expect(detail.body.event.title).toBe('Community Cleanup');
    await request(app).get('/api/events/not-an-id').expect(400);
    await request(app).get(`/api/events/${new mongoose.Types.ObjectId()}`).expect(404);
  });

  it('lists only the authenticated organizer’s events', async () => {
    await Event.create({ ...eventBody(), organizerId: organizer._id });
    await Event.create({ ...eventBody({ title: 'Other event' }), organizerId: otherOrganizer._id });

    const mine = await request(app)
      .get('/api/events/mine')
      .set('Cookie', cookieFor(organizer))
      .expect(200);
    expect(mine.body.events).toHaveLength(1);
    expect(mine.body.events[0].organizerId).toBe(organizer.id);
    await request(app).get('/api/events/mine').expect(401);
  });

  it('allows an organizer to edit their own event', async () => {
    const event = await Event.create({ ...eventBody(), organizerId: organizer._id });
    const response = await request(app)
      .patch(`/api/events/${event.id}`)
      .set('Cookie', cookieFor(organizer))
      .send({ title: 'Updated cleanup', headcount: 20 });

    expect(response.status).toBe(200);
    expect(response.body.event.title).toBe('Updated cleanup');
    expect(response.body.event.headcount).toBe(20);
  });

  it('prevents editing another organizer’s event and protects server managed fields', async () => {
    const event = await Event.create({ ...eventBody(), organizerId: otherOrganizer._id });
    await request(app)
      .patch(`/api/events/${event.id}`)
      .set('Cookie', cookieFor(organizer))
      .send({ title: 'Hijacked' })
      .expect(404);

    const protectedFields = await request(app)
      .patch(`/api/events/${event.id}`)
      .set('Cookie', cookieFor(otherOrganizer))
      .send({ organizerId: organizer._id.toString(), filledCount: 5 });
    expect(protectedFields.status).toBe(400);
  });

  it('rejects empty updates and headcounts below filled positions', async () => {
    const event = await Event.create({ ...eventBody(), organizerId: organizer._id, filledCount: 3 });
    await request(app)
      .patch(`/api/events/${event.id}`)
      .set('Cookie', cookieFor(organizer))
      .send({})
      .expect(400);

    const tooSmall = await request(app)
      .patch(`/api/events/${event.id}`)
      .set('Cookie', cookieFor(organizer))
      .send({ headcount: 2 });
    expect(tooSmall.status).toBe(400);
  });
});
