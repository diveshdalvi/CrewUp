const express = require("express");
const Application = require("../models/Application");
const ScoreEvent = require("../models/ScoreEvent");
const {
  authenticate,
  requireRole,
  requireOnboarding,
} = require("../middleware/auth");
const { z } = require("zod");
const {
  getProfileCompletion,
  isAdult,
} = require("../services/profile-completion");
const { withPublicOrganizer } = require("../services/public-organizer");

const router = express.Router();

const profileUpdateSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    mobile: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/),
    city: z.string().trim().min(1).max(100),
    gender: z.enum(["woman", "man", "nonBinary", "preferNotToSay"]),
    dateOfBirth: z.iso.date(),
    skills: z.array(z.string().trim().min(1).max(40)).max(20),
    bio: z
      .string()
      .trim()
      .max(2000)
      .refine(
        (bio) => bio.split(/\s+/).filter(Boolean).length <= 100,
        "Bio must be 100 words or fewer",
      ),
  })
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one profile field",
  });

function profilePayload(user) {
  return {
    name: user.name,
    mobile: user.mobile,
    city: user.city,
    gender: user.gender,
    dateOfBirth: user.dateOfBirth,
    skills: user.skills,
    profilePhotoUrl: user.profilePhotoUrl,
    bio: user.bio,
    termsAcceptedAt: user.termsAcceptedAt,
    privacyAcceptedAt: user.privacyAcceptedAt,
  };
}

function invalidRequest(error) {
  const result = new Error("Invalid request data");
  result.status = 400;
  result.cause = error;
  return result;
}

router.get("/profile", authenticate, (req, res) => {
  return res.json({
    profile: profilePayload(req.user),
    ...getProfileCompletion(req.user),
  });
});

router.patch("/profile", authenticate, async (req, res, next) => {
  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) return next(invalidRequest(parsed.error));
  if (
    req.user.role === "organizer" &&
    (parsed.data.gender !== undefined || parsed.data.dateOfBirth !== undefined)
  ) {
    const error = new Error(
      "Gender and date of birth are volunteer-only profile fields",
    );
    error.status = 400;
    return next(error);
  }
  if (
    parsed.data.dateOfBirth !== undefined &&
    !isAdult(new Date(`${parsed.data.dateOfBirth}T00:00:00.000Z`))
  ) {
    const error = new Error("Volunteers must be at least 18 years old");
    error.status = 400;
    return next(error);
  }
  try {
    req.user.set(parsed.data);
    if (getProfileCompletion(req.user).profileCompletion === 100)
      req.user.onboardingCompletedAt ||= new Date();
    await req.user.save();
    return res.json({
      profile: profilePayload(req.user),
      ...getProfileCompletion(req.user),
    });
  } catch (error) {
    return next(error);
  }
});

router.use(authenticate, requireOnboarding, requireRole("volunteer"));

router.get("/applications", async (req, res, next) => {
  try {
    const applications = await Application.find({ volunteerId: req.user._id })
      .populate({
        path: "eventId",
        select: "title date city venue roleName pay perks organizerId",
        populate: { path: "organizerId", select: "name profilePhotoUrl" },
      })
      .sort({ createdAt: -1 });
    const publicApplications = applications.map((application) => {
      const result = application.toObject();
      if (result.eventId) result.eventId = withPublicOrganizer(result.eventId);
      return result;
    });
    return res.json({ applications: publicApplications });
  } catch (error) {
    return next(error);
  }
});

router.get("/score", async (req, res, next) => {
  try {
    const scoreEvents = await ScoreEvent.find({ volunteerId: req.user._id })
      .populate({
        path: "applicationId",
        select: "eventId",
        populate: { path: "eventId", select: "title date city" },
      })
      .sort({ createdAt: -1 });
    return res.json({ trustScore: req.user.trustScore, scoreEvents });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
