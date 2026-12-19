const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { rateLimit } = require("express-rate-limit");
const { z } = require("zod");
const { randomBytes, createHash } = require("node:crypto");
const { OAuth2Client } = require("google-auth-library");
const multer = require("multer");
const { v2: cloudinary } = require("cloudinary");
const User = require("../models/User");
const env = require("../config/env");
const { authenticate } = require("../middleware/auth");
const { sendPasswordResetEmail } = require("../services/brevo");

const router = express.Router();
const cookieName = "crewup_token";
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};
const tokenLifetimeMs = 7 * 24 * 60 * 60 * 1000;
const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID);
let verifyGoogleIdToken = (options) => googleClient.verifyIdToken(options);
let uploadProfilePhotoToCloudinary = (file, options) =>
  cloudinary.uploader.upload(file, options);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, done) => {
    if (!["image/jpeg", "image/png"].includes(file.mimetype)) {
      const error = new Error("Profile photo must be a JPG or PNG image");
      error.status = 400;
      return done(error);
    }
    return done(null, true);
  },
});

const registerSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    email: z.string().trim().email().max(254),
    password: z.string().min(8).max(128),
    role: z.enum(["organizer", "volunteer"]),
  })
  .strict();

const googleSchema = z
  .object({
    idToken: z.string().min(1).max(10000),
    role: z.enum(["organizer", "volunteer"]).optional(),
  })
  .strict();

const onboardingSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    mobile: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
    city: z.string().trim().min(1).max(100),
    gender: z.enum(["woman", "man", "nonBinary", "preferNotToSay"]).optional(),
    dateOfBirth: z.iso.date().optional(),
    acceptTerms: z.literal(true),
    acceptPrivacy: z.literal(true),
    skills: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
    bio: z
      .string()
      .trim()
      .max(2000)
      .default("")
      .refine(
        (bio) => bio.split(/\s+/).filter(Boolean).length <= 100,
        "Bio must be 100 words or fewer",
      ),
  })
  .strict();

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});
const forgotPasswordSchema = z
  .object({ email: z.string().trim().email().max(254) })
  .strict();
const resetPasswordSchema = z
  .object({
    token: z.string().regex(/^[a-f\d]{64}$/i),
    password: z.string().min(8).max(128),
  })
  .strict();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) =>
    res
      .status(429)
      .json({
        error: { message: "Too many login attempts. Try again later." },
      }),
});
const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) =>
    res
      .status(429)
      .json({
        error: {
          message: "Too many password reset requests. Try again later.",
        },
      }),
});
const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) =>
    res
      .status(429)
      .json({
        error: {
          message: "Too many password reset attempts. Try again later.",
        },
      }),
});

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    trustScore: user.trustScore,
    onboardingCompleted: Boolean(user.onboardingCompletedAt),
    onboarding: user.onboardingCompletedAt
      ? undefined
      : {
          name: user.name,
          mobile: user.mobile,
          city: user.city,
          gender: user.gender,
          dateOfBirth: user.dateOfBirth,
          skills: user.skills,
          profilePhotoUrl: user.profilePhotoUrl,
          bio: user.bio,
        },
  };
}

function setAuthCookie(res, user) {
  const token = jwt.sign({ sub: user._id.toString() }, env.JWT_SECRET, {
    expiresIn: "7d",
  });
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: tokenLifetimeMs });
}

function validationError(error) {
  const validation = new Error("Invalid request data");
  validation.status = 400;
  validation.cause = error;
  return validation;
}

router.post("/register", async (req, res, next) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return next(validationError(parsed.error));

  const { name, email, password, role } = parsed.data;
  try {
    const normalizedEmail = email.toLowerCase();
    const existing = await User.exists({ email: normalizedEmail });
    if (existing) {
      const error = new Error("An account with this email already exists");
      error.status = 409;
      return next(error);
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name || "New member",
      email: normalizedEmail,
      passwordHash,
      role,
    });
    setAuthCookie(res, user);
    return res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      error.status = 409;
      error.message = "An account with this email already exists";
    }
    return next(error);
  }
});

router.post("/login", loginLimiter, async (req, res, next) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return next(validationError(parsed.error));

  try {
    const user = await User.findOne({
      email: parsed.data.email.toLowerCase(),
    }).select("+passwordHash");
    const validPassword =
      user?.passwordHash &&
      (await bcrypt.compare(parsed.data.password, user.passwordHash));
    if (!validPassword) {
      const error = new Error("Invalid email or password");
      error.status = 401;
      return next(error);
    }
    setAuthCookie(res, user);
    return res.json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

const forgotPasswordResponse = {
  message:
    "If an account exists for that email, a password reset link has been sent.",
};

router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  async (req, res, next) => {
    const parsed = forgotPasswordSchema.safeParse(req.body);
    if (!parsed.success) return next(validationError(parsed.error));
    try {
      const user = await User.findOne({
        email: parsed.data.email.toLowerCase(),
      });
      if (user) {
        const token = randomBytes(32).toString("hex");
        const tokenHash = createHash("sha256").update(token).digest("hex");
        user.passwordResetTokenHash = tokenHash;
        user.passwordResetExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
        await user.save();
        try {
          await sendPasswordResetEmail({ email: user.email, token });
        } catch (emailError) {
          await User.updateOne(
            { _id: user._id },
            {
              $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 },
            },
          );
          console.error(
            "Could not send password reset email:",
            emailError.message,
          );
        }
      }
    } catch (error) {
      console.error("Could not process password reset request:", error.message);
    }
    return res.json(forgotPasswordResponse);
  },
);

router.post("/reset-password", resetPasswordLimiter, async (req, res, next) => {
  const parsed = resetPasswordSchema.safeParse(req.body);
  if (!parsed.success) return next(validationError(parsed.error));
  const tokenHash = createHash("sha256")
    .update(parsed.data.token)
    .digest("hex");
  try {
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const user = await User.findOneAndUpdate(
      {
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: { $gt: new Date() },
      },
      {
        $set: { passwordHash },
        $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 },
      },
      { returnDocument: "after", runValidators: true },
    );
    if (!user) {
      const error = new Error(
        "This password reset link is invalid or has expired. Request a new one.",
      );
      error.status = 400;
      return next(error);
    }
    return res.json({
      message: "Your password has been reset. You can now sign in.",
    });
  } catch (error) {
    return next(error);
  }
});

router.post("/google", loginLimiter, async (req, res, next) => {
  const parsed = googleSchema.safeParse(req.body);
  if (!parsed.success) return next(validationError(parsed.error));
  if (!env.GOOGLE_CLIENT_ID) {
    const error = new Error("Google sign-in is not configured");
    error.status = 503;
    return next(error);
  }
  try {
    const ticket = await verifyGoogleIdToken({
      idToken: parsed.data.idToken,
      audience: env.GOOGLE_CLIENT_ID,
    });
    const claims = ticket.getPayload();
    if (!claims?.sub || !claims.email || claims.email_verified !== true) {
      const error = new Error("Google account email must be verified");
      error.status = 401;
      return next(error);
    }
    const email = claims.email.toLowerCase();
    let user = await User.findOne({ email }).select("+googleSub +passwordHash");
    if (user) {
      if (user.googleSub && user.googleSub !== claims.sub) {
        const error = new Error(
          "This email is linked to a different Google account",
        );
        error.status = 409;
        return next(error);
      }
      user.googleSub = claims.sub;
      user.passwordHash = undefined;
      await user.save();
    } else {
      user = await User.create({
        name: String(claims.name || claims.given_name || "New member").slice(
          0,
          100,
        ),
        email,
        googleSub: claims.sub,
        role: parsed.data.role || "volunteer",
      });
    }
    setAuthCookie(res, user);
    return res.json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      error.status = 409;
      error.message = "This Google account is already linked";
    }
    if (!error.status) {
      error.status = 401;
      error.message = "Google sign-in could not be verified";
    }
    return next(error);
  }
});

router.post("/onboarding", authenticate, async (req, res, next) => {
  const parsed = onboardingSchema.safeParse(req.body);
  if (!parsed.success) return next(validationError(parsed.error));
  const { name, mobile, city, gender, dateOfBirth, skills, bio } = parsed.data;
  const updates = {
    name,
    mobile,
    city,
    skills,
    bio,
    termsAcceptedAt: new Date(),
    privacyAcceptedAt: new Date(),
  };
  if (req.user.role === "volunteer") {
    if (!gender || !dateOfBirth) {
      const error = new Error(
        "Volunteers must provide gender and date of birth",
      );
      error.status = 400;
      return next(error);
    }
    const birth = new Date(`${dateOfBirth}T00:00:00.000Z`);
    const today = new Date();
    let age = today.getUTCFullYear() - birth.getUTCFullYear();
    const monthDelta = today.getUTCMonth() - birth.getUTCMonth();
    if (
      monthDelta < 0 ||
      (monthDelta === 0 && today.getUTCDate() < birth.getUTCDate())
    )
      age -= 1;
    if (birth > today || age < 18) {
      const error = new Error("Volunteers must be at least 18 years old");
      error.status = 400;
      return next(error);
    }
    updates.gender = gender;
    updates.dateOfBirth = birth;
  }
  try {
    req.user.set({ ...updates, onboardingCompletedAt: new Date() });
    await req.user.save();
    return res.json({ user: publicUser(req.user) });
  } catch (error) {
    return next(error);
  }
});

router.post(
  "/profile-photo",
  authenticate,
  upload.single("photo"),
  async (req, res, next) => {
    if (!req.file) {
      const error = new Error("Choose a JPG or PNG image no larger than 2 MB");
      error.status = 400;
      return next(error);
    }
    const bytes = req.file.buffer;
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const isPng =
      bytes.length >= 8 &&
      bytes
        .subarray(0, 8)
        .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    if (!isJpeg && !isPng) {
      const error = new Error("Profile photo must be a valid JPG or PNG image");
      error.status = 400;
      return next(error);
    }
    if (
      !env.CLOUDINARY_CLOUD_NAME ||
      !env.CLOUDINARY_API_KEY ||
      !env.CLOUDINARY_API_SECRET
    ) {
      const error = new Error("Profile photo uploads are not configured");
      error.status = 503;
      return next(error);
    }
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
    });
    try {
      const format = isPng ? "png" : "jpeg";
      const dataUri = `data:image/${format};base64,${bytes.toString("base64")}`;
      const result = await uploadProfilePhotoToCloudinary(dataUri, {
        folder: "crewup/profile-photos",
        resource_type: "image",
        allowed_formats: ["jpg", "png"],
        transformation: [{ width: 512, height: 512, crop: "limit" }],
      });
      req.user.profilePhotoUrl = result.secure_url;
      await req.user.save();
      return res.json({ profilePhotoUrl: result.secure_url });
    } catch (error) {
      // Cloudinary SDK errors can include request options and upload payloads. Log
      // only the API's human-readable rejection and status, never the whole error.
      const cloudinaryMessage =
        typeof error?.message === "string" ? error.message : "";
      const safeCloudinaryMessage = cloudinaryMessage
        .replace(
          /(api[_ -]?key|api[_ -]?secret|authorization|signature)\s*[:=]\s*[^\s,;]+/gi,
          "$1=[redacted]",
        )
        .slice(0, 500);
      console.error("Cloudinary profile photo upload rejected", {
        httpCode: Number.isInteger(error?.http_code)
          ? error.http_code
          : undefined,
        name: typeof error?.name === "string" ? error.name : undefined,
        message:
          safeCloudinaryMessage ||
          "Cloudinary returned an unspecified upload error",
        requestId:
          typeof error?.request_id === "string" ? error.request_id : undefined,
      });
      const upstreamError = new Error(
        safeCloudinaryMessage || "Cloudinary rejected the profile photo upload",
      );
      upstreamError.status = 502;
      upstreamError.code = "CLOUDINARY_UPLOAD_FAILED";
      return next(upstreamError);
    }
  },
);

router.post("/logout", (req, res) => {
  res.clearCookie(cookieName, cookieOptions);
  return res.json({ message: "Logged out" });
});

router.get("/me", authenticate, (req, res) =>
  res.json({ user: publicUser(req.user) }),
);

module.exports = router;
module.exports.setGoogleTokenVerifier = (verifier) => {
  verifyGoogleIdToken = verifier;
};
module.exports.setProfilePhotoUploaderForTests = (uploader) => {
  uploadProfilePhotoToCloudinary = uploader;
};
module.exports.resetProfilePhotoUploaderForTests = () => {
  uploadProfilePhotoToCloudinary = (file, options) =>
    cloudinary.uploader.upload(file, options);
};
module.exports.resetForgotPasswordLimiterForTests = () => {
  forgotPasswordLimiter.resetKey("::ffff:127.0.0.1");
  forgotPasswordLimiter.resetKey("127.0.0.1");
};
