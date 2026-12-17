import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';

process.env.JWT_SECRET = process.env.JWT_SECRET || 'crewup-test-secret-at-least-32-characters';

const require = createRequire(import.meta.url);
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('./models/User.js');
const Event = require('./models/Event.js');

let mongo;
let seedDemo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri();
  seedDemo = require('./seed.js');
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

describe('demo seed script', () => {
  it('creates demo accounts and events idempotently', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    try {
      await seedDemo();
      await seedDemo();
    } finally {
      log.mockRestore();
    }

    expect(await User.countDocuments({})).toBe(2);
    expect(await Event.countDocuments({})).toBe(2);
    const organizer = await User.findOne({ email: 'organizer@crewup.demo' }).select('+passwordHash');
    expect(organizer.role).toBe('organizer');
    expect(await bcrypt.compare('CrewUpDemo2026!', organizer.passwordHash)).toBe(true);
    const seededEvents = await Event.find({ organizerId: organizer._id }).select('headcount filledCount').lean();
    expect(seededEvents.map(({ headcount, filledCount }) => ({ headcount, filledCount })).sort((a, b) => a.headcount - b.headcount)).toEqual([
      { headcount: 8, filledCount: 0 },
      { headcount: 12, filledCount: 0 },
    ]);
  });
});
