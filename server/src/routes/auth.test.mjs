import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';

const claimsState = { payload: null };

process.env.JWT_SECRET = process.env.JWT_SECRET || 'crewup-test-secret-at-least-32-characters';
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/crewup-test';
process.env.GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || 'crewup-test-google-client.apps.googleusercontent.com';
process.env.BREVO_API_KEY = process.env.BREVO_API_KEY || 'test-brevo-api-key';
process.env.BREVO_SENDER_EMAIL = process.env.BREVO_SENDER_EMAIL || 'no-reply@example.com';

const require = createRequire(import.meta.url);
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('../models/User.js');
const app = require('../app.js');
const authRouter = require('./auth.js');

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await User.init();
});

beforeEach(async () => {
  await User.deleteMany({});
  authRouter.resetForgotPasswordLimiterForTests();
  authRouter.setGoogleTokenVerifier(async (options) => {
    expect(options.audience).toBe(process.env.GOOGLE_CLIENT_ID);
    expect(options.idToken).toBe('signed-id-token');
    return { getPayload: () => claimsState.payload };
  });
});

afterEach(() => {
  authRouter.resetProfilePhotoUploaderForTests();
  vi.restoreAllMocks();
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

  it('creates an incomplete volunteer account before collecting onboarding details', async () => {
    const response = await request(app).post('/api/auth/register').send({ ...organizer, role: 'volunteer' });
    expect(response.status).toBe(201);
    expect(response.body.user.onboardingCompleted).toBe(false);
  });

  it('checks volunteer age on the server and records both policy acceptance times', async () => {
    const registered = await request(app).post('/api/auth/register').send({ ...organizer, role: 'volunteer' }).expect(201);
    const cookie = registered.headers['set-cookie'][0].split(';')[0];
    const base = { name: 'Casey Volunteer', mobile: '9876543210', city: 'Pune', gender: 'preferNotToSay', acceptTerms: true, acceptPrivacy: true };
    await request(app).post('/api/auth/onboarding').set('Cookie', cookie).send({ ...base, dateOfBirth: '2010-06-01' }).expect(400);
    const complete = await request(app).post('/api/auth/onboarding').set('Cookie', cookie).send({ ...base, dateOfBirth: '1990-06-01', bio: 'A community volunteer.' }).expect(200);
    expect(complete.body.user.onboardingCompleted).toBe(true);
    const stored = await User.findOne({ email: organizer.email });
    expect(stored.termsAcceptedAt).toBeInstanceOf(Date);
    expect(stored.privacyAcceptedAt).toBeInstanceOf(Date);
    expect(stored.dateOfBirth.toISOString().slice(0, 10)).toBe('1990-06-01');
  });

  it('blocks protected actions until onboarding is complete', async () => {
    const registered = await request(app).post('/api/auth/register').send(organizer).expect(201);
    const cookie = registered.headers['set-cookie'][0].split(';')[0];
    const response = await request(app).post('/api/events').set('Cookie', cookie).send({});
    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe('ONBOARDING_REQUIRED');
  });

  it('allows organizers to complete the non-volunteer onboarding fields', async () => {
    const registered = await request(app).post('/api/auth/register').send(organizer).expect(201);
    const cookie = registered.headers['set-cookie'][0].split(';')[0];
    const response = await request(app).post('/api/auth/onboarding').set('Cookie', cookie).send({
      name: organizer.name, mobile: '9876543210', city: 'Pune', acceptTerms: true, acceptPrivacy: true,
    });
    expect(response.status).toBe(200);
    expect(response.body.user.onboardingCompleted).toBe(true);
  });

  it('rejects invalid Indian mobile numbers and bios over 100 words', async () => {
    const registered = await request(app).post('/api/auth/register').send({ ...organizer, role: 'volunteer' }).expect(201);
    const cookie = registered.headers['set-cookie'][0].split(';')[0];
    const base = { name: 'Casey Volunteer', city: 'Pune', gender: 'woman', dateOfBirth: '1990-06-01', acceptTerms: true, acceptPrivacy: true };
    await request(app).post('/api/auth/onboarding').set('Cookie', cookie).send({ ...base, mobile: '12345' }).expect(400);
    const longBio = Array.from({ length: 101 }, () => 'word').join(' ');
    await request(app).post('/api/auth/onboarding').set('Cookie', cookie).send({ ...base, mobile: '9876543210', bio: longBio }).expect(400);
  });

  it('rejects profile photo data that is not a valid image', async () => {
    const registered = await request(app).post('/api/auth/register').send(organizer).expect(201);
    const cookie = registered.headers['set-cookie'][0].split(';')[0];
    const response = await request(app).post('/api/auth/profile-photo').set('Cookie', cookie)
      .attach('photo', Buffer.from('not an image'), { filename: 'photo.png', contentType: 'image/png' });
    expect(response.status).toBe(400);
  });

  it('uploads the validated image buffer and saves the returned Cloudinary URL', async () => {
    const registered = await request(app).post('/api/auth/register').send(organizer).expect(201);
    const cookie = registered.headers['set-cookie'][0].split(';')[0];
    const photoBuffer = Buffer.from([0xff, 0xd8, 0xff, 0x00, 0x01]);
    const uploader = vi.fn().mockResolvedValue({ secure_url: 'https://res.cloudinary.com/example/image/upload/profile.jpg' });
    authRouter.setProfilePhotoUploaderForTests(uploader);

    const response = await request(app).post('/api/auth/profile-photo').set('Cookie', cookie)
      .attach('photo', photoBuffer, { filename: 'photo.jpg', contentType: 'image/jpeg' })
      .expect(200);

    expect(uploader).toHaveBeenCalledOnce();
    const [dataUri, options] = uploader.mock.calls[0];
    expect(dataUri).toBe(`data:image/jpeg;base64,${photoBuffer.toString('base64')}`);
    expect(options).toMatchObject({ folder: 'crewup/profile-photos', resource_type: 'image', allowed_formats: ['jpg', 'png'] });
    expect(response.body.profilePhotoUrl).toBe('https://res.cloudinary.com/example/image/upload/profile.jpg');
    const savedUser = await User.findOne({ email: organizer.email });
    expect(savedUser.profilePhotoUrl).toBe(response.body.profilePhotoUrl);
  });

  it('returns Cloudinary rejection details as a gateway error without exposing request data', async () => {
    const registered = await request(app).post('/api/auth/register').send(organizer).expect(201);
    const cookie = registered.headers['set-cookie'][0].split(';')[0];
    authRouter.setProfilePhotoUploaderForTests(vi.fn().mockRejectedValue({
      name: 'Error', http_code: 403, message: 'Upload preset is restricted for this account',
      request_options: { auth: 'must-not-be-logged' }, query_params: 'private-payload',
    }));
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});

    const response = await request(app).post('/api/auth/profile-photo').set('Cookie', cookie)
      .attach('photo', Buffer.from([0xff, 0xd8, 0xff]), { filename: 'photo.jpg', contentType: 'image/jpeg' })
      .expect(502);

    expect(response.body.error.message).toBe('Upload preset is restricted for this account');
    expect(log).toHaveBeenCalledWith('Cloudinary profile photo upload rejected', expect.objectContaining({ httpCode: 403 }));
    expect(JSON.stringify(log.mock.calls)).not.toContain('must-not-be-logged');
    expect(JSON.stringify(log.mock.calls)).not.toContain('private-payload');
  });

  it('verifies Google credentials and creates an incomplete account', async () => {
    claimsState.payload = { sub: 'google-sub-1', email: 'new.google@example.com', email_verified: true, name: 'Google Person' };
    const response = await request(app).post('/api/auth/google').send({ idToken: 'signed-id-token', role: 'organizer' });
    expect(response.status).toBe(200);
    expect(response.body.user).toMatchObject({ email: 'new.google@example.com', role: 'organizer', onboardingCompleted: false });
    expect(response.headers['set-cookie'][0]).toMatch(/crewup_token=.*HttpOnly/i);
  });

  it('links a verified Google email to an existing account and removes its password', async () => {
    await request(app).post('/api/auth/register').send(organizer).expect(201);
    claimsState.payload = { sub: 'google-sub-2', email: organizer.email, email_verified: true, name: 'Casey Organizer' };
    const response = await request(app).post('/api/auth/google').send({ idToken: 'signed-id-token' });
    expect(response.status).toBe(200);
    const stored = await User.findOne({ email: organizer.email }).select('+passwordHash +googleSub');
    expect(stored.googleSub).toBe('google-sub-2');
    expect(stored.passwordHash).toBeUndefined();
  });

  it('rejects an unverified Google email', async () => {
    claimsState.payload = { sub: 'google-sub-3', email: 'unverified@example.com', email_verified: false };
    const response = await request(app).post('/api/auth/google').send({ idToken: 'signed-id-token' });
    expect(response.status).toBe(401);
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

  it('returns the same forgot-password response for existing and unknown emails and stores only a short-lived hash', async () => {
    await request(app).post('/api/auth/register').send(organizer).expect(201);
    const emailRequest = vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, status: 201 });
    const existing = await request(app).post('/api/auth/forgot-password').send({ email: organizer.email });
    const unknown = await request(app).post('/api/auth/forgot-password').send({ email: 'missing@example.com' });
    expect(existing.status).toBe(200);
    expect(unknown.status).toBe(existing.status);
    expect(unknown.body).toEqual(existing.body);
    expect(emailRequest).toHaveBeenCalledTimes(1);
    expect(emailRequest.mock.calls[0][0]).toBe('https://api.brevo.com/v3/smtp/email');
    expect(emailRequest.mock.calls[0][1].headers['api-key']).toBe(process.env.BREVO_API_KEY);
    const mailBody = JSON.parse(emailRequest.mock.calls[0][1].body);
    const link = new URL(mailBody.textContent.match(/https?:\/\/\S+/)[0]);
    const rawToken = link.searchParams.get('token');
    expect(rawToken).toMatch(/^[a-f\d]{64}$/i);
    const stored = await User.findOne({ email: organizer.email }).select('+passwordResetTokenHash +passwordResetExpiresAt');
    expect(stored.passwordResetTokenHash).toBe(createHash('sha256').update(rawToken).digest('hex'));
    expect(stored.passwordResetTokenHash).not.toBe(rawToken);
    expect(stored.passwordResetExpiresAt.getTime()).toBeGreaterThan(Date.now() + 14 * 60 * 1000);
    expect(stored.passwordResetExpiresAt.getTime()).toBeLessThanOrEqual(Date.now() + 15 * 60 * 1000);
  });

  it('resets a password once, expires its token, and accepts the new password', async () => {
    await request(app).post('/api/auth/register').send(organizer).expect(201);
    const emailRequest = vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, status: 201 });
    await request(app).post('/api/auth/forgot-password').send({ email: organizer.email }).expect(200);
    const mailBody = JSON.parse(emailRequest.mock.calls[0][1].body);
    const token = new URL(mailBody.textContent.match(/https?:\/\/\S+/)[0]).searchParams.get('token');
    const saved = await User.findOne({ email: organizer.email }).select('+passwordResetTokenHash');
    expect(saved.passwordResetTokenHash).toBe(createHash('sha256').update(token).digest('hex'));

    await request(app).post('/api/auth/reset-password').send({ token, password: 'brand-new-password' }).expect(200);
    await request(app).post('/api/auth/reset-password').send({ token, password: 'another-password' }).expect(400);
    await request(app).post('/api/auth/login').send({ email: organizer.email, password: 'brand-new-password' }).expect(200);
    await request(app).post('/api/auth/login').send({ email: organizer.email, password: organizer.password }).expect(401);
    const resetUser = await User.findOne({ email: organizer.email }).select('+passwordResetTokenHash +passwordResetExpiresAt');
    expect(resetUser.passwordResetTokenHash).toBeNull();
    expect(resetUser.passwordResetExpiresAt).toBeNull();
  });

  it('rejects an expired reset token', async () => {
    await request(app).post('/api/auth/register').send(organizer).expect(201);
    const emailRequest = vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, status: 201 });
    await request(app).post('/api/auth/forgot-password').send({ email: organizer.email }).expect(200);
    const mailBody = JSON.parse(emailRequest.mock.calls[0][1].body);
    const token = new URL(mailBody.textContent.match(/https?:\/\/\S+/)[0]).searchParams.get('token');
    await User.updateOne({ email: organizer.email }, { $set: { passwordResetExpiresAt: new Date(Date.now() - 1) } });
    await request(app).post('/api/auth/reset-password').send({ token, password: 'brand-new-password' }).expect(400);
    await request(app).post('/api/auth/login').send({ email: organizer.email, password: organizer.password }).expect(200);
  });

  it('keeps the generic response and clears the token when Brevo rejects the request', async () => {
    await request(app).post('/api/auth/register').send(organizer).expect(201);
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 503 });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const response = await request(app).post('/api/auth/forgot-password').send({ email: organizer.email });
    expect(response.status).toBe(200);
    expect(response.body.message).toMatch(/If an account exists/);
    const stored = await User.findOne({ email: organizer.email }).select('+passwordResetTokenHash +passwordResetExpiresAt');
    expect(stored.passwordResetTokenHash).toBeNull();
    expect(stored.passwordResetExpiresAt).toBeNull();
  });

  it('rate limits repeated forgot-password requests', async () => {
    const statuses = [];
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const response = await request(app).post('/api/auth/forgot-password').send({ email: `nobody-${attempt}@example.com` });
      statuses.push(response.status);
    }
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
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
