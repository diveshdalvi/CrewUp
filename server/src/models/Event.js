const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    organizerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    roleName: { type: String, required: true, trim: true },
    headcount: { type: Number, required: true, min: 1 },
    filledCount: { type: Number, required: true, min: 0, default: 0 },
    pay: { type: Number, required: true, min: 0, default: 0 },
    perks: { type: [String], required: true, default: [] },
  },
  { timestamps: true },
);

eventSchema.index({ date: 1 });
eventSchema.index({ city: 1, date: 1 });
eventSchema.index({ pay: -1, date: 1 });

module.exports = mongoose.models.Event || mongoose.model("Event", eventSchema);
