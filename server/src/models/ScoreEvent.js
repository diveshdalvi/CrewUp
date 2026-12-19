const mongoose = require("mongoose");

const scoreEventSchema = new mongoose.Schema(
  {
    volunteerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
      unique: true,
    },
    delta: { type: Number, required: true },
    reason: { type: String, required: true, enum: ["attended", "noShow"] },
  },
  { timestamps: true },
);

module.exports =
  mongoose.models.ScoreEvent || mongoose.model("ScoreEvent", scoreEventSchema);
