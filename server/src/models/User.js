const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: false, select: false },
    googleSub: { type: String, sparse: true, unique: true, select: false },
    role: { type: String, required: true, enum: ["organizer", "volunteer"] },
    trustScore: { type: Number, default: 70, min: 0, max: 100 },
    mobile: { type: String, default: "" },
    gender: {
      type: String,
      enum: ["woman", "man", "nonBinary", "preferNotToSay", ""],
      default: "",
    },
    city: { type: String, default: "" },
    dateOfBirth: { type: Date, default: null },
    termsAcceptedAt: { type: Date, default: null },
    privacyAcceptedAt: { type: Date, default: null },
    skills: { type: [String], default: [] },
    profilePhotoUrl: { type: String, default: "" },
    bio: { type: String, default: "" },
    onboardingCompletedAt: { type: Date, default: null },
    passwordResetTokenHash: { type: String, default: null, select: false },
    passwordResetExpiresAt: { type: Date, default: null, select: false },
  },
  { timestamps: true },
);

userSchema.index({ passwordResetTokenHash: 1, passwordResetExpiresAt: 1 });

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
