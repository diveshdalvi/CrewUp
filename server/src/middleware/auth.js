const jwt = require('jsonwebtoken');
const User = require('../models/User');
const env = require('../config/env');

async function authenticate(req, res, next) {
  const token = req.cookies?.crewup_token;
  if (!token) {
    const error = new Error('Authentication required');
    error.status = 401;
    return next(error);
  }

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch (error) {
    const authError = new Error('Authentication required');
    authError.status = 401;
    return next(authError);
  }

  try {
    const user = await User.findById(payload.sub);
    if (!user) {
      const error = new Error('Authentication required');
      error.status = 401;
      return next(error);
    }
    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      const error = new Error('Authentication required');
      error.status = 401;
      return next(error);
    }
    if (!roles.includes(req.user.role)) {
      const error = new Error('Forbidden');
      error.status = 403;
      return next(error);
    }
    return next();
  };
}

module.exports = { authenticate, requireRole };
