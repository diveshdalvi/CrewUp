const jwt = require("jsonwebtoken");
const User = require("../models/User");
const env = require("../config/env");
const { getProfileCompletion } = require("../services/profile-completion");

async function authenticate(req, res, next) {
  const token = req.cookies?.crewup_token;
  if (!token) {
    const error = new Error("Authentication required");
    error.status = 401;
    return next(error);
  }

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch (error) {
    const authError = new Error("Authentication required");
    authError.status = 401;
    return next(authError);
  }

  try {
    const user = await User.findById(payload.sub);
    if (!user) {
      const error = new Error("Authentication required");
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
      const error = new Error("Authentication required");
      error.status = 401;
      return next(error);
    }
    if (!roles.includes(req.user.role)) {
      const error = new Error("Forbidden");
      error.status = 403;
      return next(error);
    }
    return next();
  };
}

function requireOnboarding(req, res, next) {
  const complete =
    req.user && getProfileCompletion(req.user).profileCompletion === 100;
  if (!req.user?.onboardingCompletedAt || !complete) {
    const error = new Error("Complete your profile before continuing");
    error.status = 403;
    error.code = "ONBOARDING_REQUIRED";
    return next(error);
  }
  return next();
}

function requireProfileCompletion(req, res, next) {
  const progress = getProfileCompletion(req.user || {});
  if (progress.profileCompletion < 100) {
    const error = new Error(
      "Complete your profile before applying to an event",
    );
    error.status = 403;
    error.code = "PROFILE_INCOMPLETE";
    error.profileCompletion = progress.profileCompletion;
    error.missingFields = progress.missingFields;
    return next(error);
  }
  return next();
}

module.exports = {
  authenticate,
  requireRole,
  requireOnboarding,
  requireProfileCompletion,
};
