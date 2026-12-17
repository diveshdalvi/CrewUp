import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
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
let otherOrganizer;
let volunteer;
let otherVolunteer;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Promise.all([User.init(), Event.init(), Application.init(), ScoreEvent.init()]);
});

beforeEach(async () => {
  await Promise.all([ScoreEvent.deleteMany({}), Application.deleteMany({}), Event.deleteMany({}), User.deleteMany({})]);
  [organizer, otherOrganizer, volunteer, otherVolunteer] = await User.create([
    { name: 'Organizer', email: 'organizer@example.com', passwordHash: 'unused', role: 'organizer', mobile: '9876543210', city: 'Pune', termsAcceptedAt: new Date(), privacyAcceptedAt: new Date(), onboardingCompletedAt: new Date() },
    { name: 'Other Organizer', email: 'other@example.com', passwordHash: 'unused', role: 'organizer', mobile: '9876543211', city: 'Pune', termsAcceptedAt: new Date(), privacyAcceptedAt: new Date(), onboardingCompletedAt: new Date() },
    { name: 'Volunteer', email: 'volunteer@example.com', passwordHash: 'unused', role: 'volunteer', mobile: '9876543212', city: 'Pune', gender: 'preferNotToSay', dateOfBirth: new Date('1990-01-01'), termsAcceptedAt: new Date(), privacyAcceptedAt: new Date(), onboardingCompletedAt: new Date() },
    { name: 'Other Volunteer', email: 'other-volunteer@example.com', passwordHash: 'unused', role: 'volunteer', mobile: '9876543213', city: 'Pune', gender: 'preferNotToSay', dateOfBirth: new Date('1990-01-01'), termsAcceptedAt: new Date(), privacyAcceptedAt: new Date(), onboardingCompletedAt: new Date() },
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

async function createEvent(overrides = {}) {
  return Event.create({
    organizerId: organizer._id,
    title: 'Community Cleanup',
    description: 'Help clean the river walk.',
    city: 'Pune',
    venue: 'Riverside Park',
    date: new Date('2030-06-01T10:00:00.000Z'),
    roleName: 'Cleanup volunteer',
    headcount: 3,
    filledCount: 0,
    pay: 0,
    perks: [],
    ...overrides,
  });
}

describe('applications API', () => {
  it('rejects event applications from volunteers whose profile is below 100%', async () => {
    const event = await createEvent();
    const incomplete = await User.create({ name: 'New member', email: 'incomplete@example.com', role: 'volunteer' });
    const response = await request(app).post(`/api/events/${event._id}/apply`).set('Cookie', cookieFor(incomplete)).expect(403);
    expect(response.body.error).toMatchObject({ code: 'PROFILE_INCOMPLETE', profileCompletion: 0 });
    expect(response.body.error.missingFields).toContain('privacyAcceptedAt');
    expect(await Application.countDocuments({ volunteerId: incomplete._id })).toBe(0);
  });

  it('allows volunteers to apply once and returns applications to the event owner', async () => {
    const event = await createEvent();
    const response = await request(app)
      .post(`/api/events/${event.id}/apply`)
      .set('Cookie', cookieFor(volunteer))
      .expect(201);

    expect(response.body.application).toMatchObject({
      eventId: event.id,
      volunteerId: volunteer.id,
      status: 'applied',
    });
    await request(app)
      .post(`/api/events/${event.id}/apply`)
      .set('Cookie', cookieFor(volunteer))
      .expect(409);
    await request(app)
      .post(`/api/events/${event.id}/apply`)
      .set('Cookie', cookieFor(organizer))
      .expect(403);

    const listing = await request(app)
      .get(`/api/events/${event.id}/applications`)
      .set('Cookie', cookieFor(organizer))
      .expect(200);
    expect(listing.body.applications).toHaveLength(1);
    expect(listing.body.applications[0].volunteerId).toMatchObject({ email: volunteer.email });

    await request(app)
      .get(`/api/events/${event.id}/applications`)
      .set('Cookie', cookieFor(otherOrganizer))
      .expect(404);
  });

  it('accepts an application, issues a check-in code, and claims one seat', async () => {
    const event = await createEvent();
    const applied = await request(app)
      .post(`/api/events/${event.id}/apply`)
      .set('Cookie', cookieFor(volunteer))
      .expect(201);

    const accepted = await request(app)
      .patch(`/api/applications/${applied.body.application._id}`)
      .set('Cookie', cookieFor(organizer))
      .send({ status: 'accepted' })
      .expect(200);

    expect(accepted.body.application.status).toBe('accepted');
    expect(accepted.body.application.checkInCode).toMatch(/^[A-F0-9]{8}$/);
    expect((await Event.findById(event.id)).filledCount).toBe(1);
  });

  it('rejects an application without claiming a seat', async () => {
    const event = await createEvent();
    const applied = await request(app)
      .post(`/api/events/${event.id}/apply`)
      .set('Cookie', cookieFor(volunteer))
      .expect(201);
    const rejected = await request(app)
      .patch(`/api/applications/${applied.body.application._id}`)
      .set('Cookie', cookieFor(organizer))
      .send({ status: 'rejected' })
      .expect(200);

    expect(rejected.body.application.status).toBe('rejected');
    expect((await Event.findById(event.id)).filledCount).toBe(0);
  });

  it('allows only one of two concurrent accepts to claim the last seat', async () => {
    const event = await createEvent({ headcount: 1 });
    const [first, second] = await Promise.all([
      Application.create({ eventId: event._id, volunteerId: volunteer._id }),
      Application.create({ eventId: event._id, volunteerId: otherVolunteer._id }),
    ]);

    const responses = await Promise.all([first, second].map((application) => request(app)
      .patch(`/api/applications/${application.id}`)
      .set('Cookie', cookieFor(organizer))
      .send({ status: 'accepted' })));

    expect(responses.map((response) => response.status).sort()).toEqual([200, 409]);
    const updatedEvent = await Event.findById(event.id);
    expect(updatedEvent.filledCount).toBe(1);
    expect(await Application.countDocuments({ eventId: event.id, status: 'accepted' })).toBe(1);
  });

  it('releases a claimed seat if the application cannot be updated', async () => {
    const event = await createEvent({ headcount: 1 });
    const application = await Application.create({ eventId: event._id, volunteerId: volunteer._id });
    const updateSpy = vi.spyOn(Application, 'findOneAndUpdate').mockResolvedValueOnce(null);

    try {
      await request(app)
        .patch(`/api/applications/${application.id}`)
        .set('Cookie', cookieFor(organizer))
        .send({ status: 'accepted' })
        .expect(409);
    } finally {
      updateSpy.mockRestore();
    }

    expect((await Event.findById(event.id)).filledCount).toBe(0);
    expect((await Application.findById(application.id)).status).toBe('applied');
  });

  it('requires an organizer who owns the event to accept or reject', async () => {
    const event = await createEvent();
    const application = await Application.create({ eventId: event._id, volunteerId: volunteer._id });
    await request(app)
      .patch(`/api/applications/${application.id}`)
      .set('Cookie', cookieFor(otherOrganizer))
      .send({ status: 'accepted' })
      .expect(404);
    await request(app)
      .patch(`/api/applications/${application.id}`)
      .set('Cookie', cookieFor(volunteer))
      .send({ status: 'rejected' })
      .expect(403);
    await request(app)
      .patch(`/api/applications/${application.id}`)
      .set('Cookie', cookieFor(organizer))
      .send({ status: 'noShow' })
      .expect(400);
  });

  it('checks in once, records the score event, and caps trustScore at 100', async () => {
    const event = await createEvent();
    await User.updateOne({ _id: volunteer._id }, { $set: { trustScore: 99 } });
    const application = await Application.create({
      eventId: event._id,
      volunteerId: volunteer._id,
      status: 'accepted',
      checkInCode: 'A1B2C3D4',
    });

    const result = await request(app)
      .post(`/api/events/${event.id}/checkin`)
      .set('Cookie', cookieFor(organizer))
      .send({ code: 'a1b2c3d4' })
      .expect(200);
    expect(result.body.application.status).toBe('attended');
    expect(result.body.application.checkedInAt).toBeTruthy();
    expect(await User.findById(volunteer.id).then((user) => user.trustScore)).toBe(100);
    expect(await ScoreEvent.countDocuments({ applicationId: application.id, delta: 3, reason: 'attended' })).toBe(1);

    await request(app)
      .post(`/api/events/${event.id}/checkin`)
      .set('Cookie', cookieFor(organizer))
      .send({ code: 'A1B2C3D4' })
      .expect(409);
    expect(await User.findById(volunteer.id).then((user) => user.trustScore)).toBe(100);
    expect(await ScoreEvent.countDocuments({ applicationId: application.id })).toBe(1);
  });

  it('marks an accepted application as no-show once and floors trustScore at 0', async () => {
    const event = await createEvent();
    await User.updateOne({ _id: volunteer._id }, { $set: { trustScore: 10 } });
    const application = await Application.create({
      eventId: event._id,
      volunteerId: volunteer._id,
      status: 'accepted',
      checkInCode: 'B2C3D4E5',
    });

    const result = await request(app)
      .post(`/api/applications/${application.id}/no-show`)
      .set('Cookie', cookieFor(organizer))
      .expect(200);
    expect(result.body.application.status).toBe('noShow');
    expect(await User.findById(volunteer.id).then((user) => user.trustScore)).toBe(0);
    expect(await ScoreEvent.countDocuments({ applicationId: application.id, delta: -20, reason: 'noShow' })).toBe(1);

    await request(app)
      .post(`/api/applications/${application.id}/no-show`)
      .set('Cookie', cookieFor(organizer))
      .expect(409);
    expect(await ScoreEvent.countDocuments({ applicationId: application.id })).toBe(1);
  });

  it('completes the organizer-to-volunteer event loop', async () => {
    const created = await request(app)
      .post('/api/events')
      .set('Cookie', cookieFor(organizer))
      .send({
        title: 'Neighborhood garden day',
        description: 'Plant a community garden.',
        city: 'Mumbai',
        venue: 'Garden Square',
        date: '2031-05-20T09:00:00.000Z',
        roleName: 'Gardener',
        headcount: 1,
        pay: 0,
        perks: ['Lunch'],
      })
      .expect(201);
    const eventId = created.body.event._id;

    const applied = await request(app)
      .post(`/api/events/${eventId}/apply`)
      .set('Cookie', cookieFor(volunteer))
      .expect(201);
    const accepted = await request(app)
      .patch(`/api/applications/${applied.body.application._id}`)
      .set('Cookie', cookieFor(organizer))
      .send({ status: 'accepted' })
      .expect(200);

    const myApplications = await request(app)
      .get('/api/me/applications')
      .set('Cookie', cookieFor(volunteer))
      .expect(200);
    expect(myApplications.body.applications[0].checkInCode).toBe(accepted.body.application.checkInCode);

    await request(app)
      .post(`/api/events/${eventId}/checkin`)
      .set('Cookie', cookieFor(organizer))
      .send({ code: accepted.body.application.checkInCode })
      .expect(200);

    const score = await request(app)
      .get('/api/me/score')
      .set('Cookie', cookieFor(volunteer))
      .expect(200);
    expect(score.body.trustScore).toBe(73);
    expect(score.body.scoreEvents).toHaveLength(1);
    expect(score.body.scoreEvents[0].reason).toBe('attended');
  });
});
