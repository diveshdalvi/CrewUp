const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    volunteerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: ["applied", "accepted", "rejected", "attended", "noShow"],
      default: "applied",
    },
    checkInCode: { type: String, default: null },
    checkedInAt: { type: Date, default: null },
  },
  { timestamps: true },
);

applicationSchema.index({ eventId: 1, volunteerId: 1 }, { unique: true });

module.exports =
  mongoose.models.Application ||
  mongoose.model("Application", applicationSchema);
