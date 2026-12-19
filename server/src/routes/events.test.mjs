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
    { name: 'Organizer', email: 'organizer@example.com', passwordHash: 'unused', role: 'organizer', mobile: '9876543210', city: 'Pune', termsAcceptedAt: new Date(), privacyAcceptedAt: new Date(), onboardingCompletedAt: new Date() },
    { name: 'Other Organizer', email: 'other@example.com', passwordHash: 'unused', role: 'organizer', mobile: '9876543211', city: 'Pune', termsAcceptedAt: new Date(), privacyAcceptedAt: new Date(), onboardingCompletedAt: new Date() },
    { name: 'Volunteer', email: 'volunteer@example.com', passwordHash: 'unused', role: 'volunteer', mobile: '9876543212', city: 'Pune', gender: 'preferNotToSay', dateOfBirth: new Date('1990-01-01'), termsAcceptedAt: new Date(), privacyAcceptedAt: new Date(), onboardingCompletedAt: new Date() },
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
    city: 'Mumbai',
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
    await User.findByIdAndUpdate(organizer._id, { profilePhotoUrl: 'https://images.example/organizer.png' });

    const list = await request(app).get('/api/events').expect(200);
    expect(list.body.events.map((event) => event._id)).toEqual([earlier.id, later.id]);
    expect(list.body.events[0].organizer).toEqual({
      id: organizer.id,
      displayName: 'Organizer',
      photo: 'https://images.example/organizer.png',
    });
    for (const field of ['email', 'mobile', 'role', 'passwordHash', 'googleSub', 'trustScore']) {
      expect(list.body.events[0].organizer).not.toHaveProperty(field);
    }

    const detail = await request(app).get(`/api/events/${earlier.id}`).expect(200);
    expect(detail.body.event.title).toBe('Community Cleanup');
    expect(detail.body.event.organizer).toEqual(list.body.events[0].organizer);
    await request(app).get('/api/events/not-an-id').expect(400);
    await request(app).get(`/api/events/${new mongoose.Types.ObjectId()}`).expect(404);
  });

  it('returns a safe null organizer when an old event references a missing user', async () => {
    const event = await Event.create({ ...eventBody(), organizerId: new mongoose.Types.ObjectId() });
    const response = await request(app).get(`/api/events/${event.id}`).expect(200);
    expect(response.body.event.organizer).toBeNull();
  });

  it('filters by paid or free and supported city values', async () => {
    const paidMumbai = await Event.create({ ...eventBody({ title: 'Paid Mumbai', city: 'Mumbai', pay: 500 }), organizerId: organizer._id });
    await Event.create({ ...eventBody({ title: 'Free Mumbai', city: 'Mumbai', pay: 0 }), organizerId: organizer._id });
    await Event.create({ ...eventBody({ title: 'Paid Delhi', city: 'Delhi', pay: 800 }), organizerId: organizer._id });

    const paid = await request(app).get('/api/events?type=paid&city=Mumbai').expect(200);
    expect(paid.body.events.map((event) => event._id)).toEqual([paidMumbai.id]);
    const free = await request(app).get('/api/events?type=free&city=Mumbai').expect(200);
    expect(free.body.events).toHaveLength(1);
    expect(free.body.events[0].pay).toBe(0);
  });

  it('uses inclusive India-time date boundaries', async () => {
    const before = await Event.create({ ...eventBody({ title: 'Before IST day', date: '2026-05-31T18:29:59.999Z' }), organizerId: organizer._id });
    const start = await Event.create({ ...eventBody({ title: 'At IST start', date: '2026-05-31T18:30:00.000Z' }), organizerId: organizer._id });
    const end = await Event.create({ ...eventBody({ title: 'At IST end', date: '2026-06-01T18:29:59.999Z' }), organizerId: organizer._id });
    await Event.create({ ...eventBody({ title: 'After IST day', date: '2026-06-01T18:30:00.000Z' }), organizerId: organizer._id });

    const response = await request(app).get('/api/events?from=2026-06-01&to=2026-06-01').expect(200);
    expect(response.body.events.map((event) => event._id)).toEqual([start.id, end.id]);
    expect(response.body.events.map((event) => event._id)).not.toContain(before.id);
  });

  it('sorts by date or by descending pay', async () => {
    const lowPaySoon = await Event.create({ ...eventBody({ title: 'Low pay soon', pay: 100, date: '2030-01-01' }), organizerId: organizer._id });
    const highPayLater = await Event.create({ ...eventBody({ title: 'High pay later', pay: 900, date: '2031-01-01' }), organizerId: organizer._id });
    const dateSorted = await request(app).get('/api/events?sort=date').expect(200);
    expect(dateSorted.body.events.slice(0, 2).map((event) => event._id)).toEqual([lowPaySoon.id, highPayLater.id]);
    const paySorted = await request(app).get('/api/events?sort=pay').expect(200);
    expect(paySorted.body.events.slice(-2).map((event) => event._id)).toEqual([highPayLater.id, lowPaySoon.id]);
  });

  it('rejects unsupported filter values and reversed date ranges', async () => {
    await request(app).get('/api/events?type=volunteer').expect(400);
    await request(app).get('/api/events?city=Pune').expect(400);
    await request(app).get('/api/events?sort=title').expect(400);
    await request(app).get('/api/events?from=2026-02-30').expect(400);
    await request(app).get('/api/events?from=2026-06-02&to=2026-06-01').expect(400);
    await request(app).get('/api/events?unexpected=1').expect(400);
  });

  it('validates event creation city and has date, city-date, and pay-date indexes', async () => {
    await request(app).post('/api/events').set('Cookie', cookieFor(organizer)).send(eventBody({ city: 'Pune' })).expect(400);
    const indexes = Event.schema.indexes().map(([fields]) => Object.keys(fields).join(','));
    expect(indexes).toContain('date');
    expect(indexes).toContain('city,date');
    expect(indexes).toContain('pay,date');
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
