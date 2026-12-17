const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const { z } = require('zod');
const User = require('../models/User');
const env = require('../config/env');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const cookieName = 'crewup_token';
const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};
const tokenLifetimeMs = 7 * 24 * 60 * 60 * 1000;

const registerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128),
  role: z.enum(['organizer', 'volunteer']),
  isAdult: z.boolean().optional(),
}).superRefine((data, context) => {
  if (data.role === 'volunteer' && data.isAdult !== true) {
    context.addIssue({
      code: 'custom',
      path: ['isAdult'],
      message: 'Volunteers must confirm they are 18 or older',
    });
  }
});

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => res.status(429).json({ error: { message: 'Too many login attempts. Try again later.' } }),
});

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    trustScore: user.trustScore,
  };
}

function setAuthCookie(res, user) {
  const token = jwt.sign({ sub: user._id.toString() }, env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: tokenLifetimeMs });
}

function validationError(error) {
  const validation = new Error('Invalid request data');
  validation.status = 400;
  validation.cause = error;
  return validation;
}

router.post('/register', async (req, res, next) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return next(validationError(parsed.error));

  const { name, email, password, role } = parsed.data;
  try {
    const normalizedEmail = email.toLowerCase();
    const existing = await User.exists({ email: normalizedEmail });
    if (existing) {
      const error = new Error('An account with this email already exists');
      error.status = 409;
      return next(error);
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email: normalizedEmail, passwordHash, role });
    setAuthCookie(res, user);
    return res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      error.status = 409;
      error.message = 'An account with this email already exists';
    }
    return next(error);
  }
});

router.post('/login', loginLimiter, async (req, res, next) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return next(validationError(parsed.error));

  try {
    const user = await User.findOne({ email: parsed.data.email.toLowerCase() }).select('+passwordHash');
    const validPassword = user && await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!validPassword) {
      const error = new Error('Invalid email or password');
      error.status = 401;
      return next(error);
    }
    setAuthCookie(res, user);
    return res.json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie(cookieName, cookieOptions);
  return res.json({ message: 'Logged out' });
});

router.get('/me', authenticate, (req, res) => res.json({ user: publicUser(req.user) }));

module.exports = router;
