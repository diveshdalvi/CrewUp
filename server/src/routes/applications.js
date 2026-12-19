const express = require("express");
const { randomBytes } = require("node:crypto");
const { z } = require("zod");
const Application = require("../models/Application");
const Event = require("../models/Event");
const {
  authenticate,
  requireRole,
  requireOnboarding,
} = require("../middleware/auth");
const recordScore = require("../services/score");

const router = express.Router();
const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i);
const decisionSchema = z
  .object({ status: z.enum(["accepted", "rejected"]) })
  .strict();

function invalidRequest(error) {
  const result = new Error("Invalid request data");
  result.status = 400;
  result.cause = error;
  return result;
}

function httpError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function validateId(req, res, next) {
  const parsed = objectIdSchema.safeParse(req.params.id);
  if (!parsed.success) return next(invalidRequest(parsed.error));
  return next();
}

router.patch(
  "/:id",
  authenticate,
  requireOnboarding,
  requireRole("organizer"),
  validateId,
  async (req, res, next) => {
    const parsed = decisionSchema.safeParse(req.body);
    if (!parsed.success) return next(invalidRequest(parsed.error));

    let claimedEventId;
    try {
      const application = await Application.findById(req.params.id);
      if (!application) return next(httpError("Application not found", 404));

      const event = await Event.findOne({
        _id: application.eventId,
        organizerId: req.user._id,
      });
      if (!event) return next(httpError("Application not found", 404));

      if (application.status !== "applied") {
        return next(httpError("Application is no longer pending", 409));
      }

      if (parsed.data.status === "rejected") {
        const rejected = await Application.findOneAndUpdate(
          { _id: application._id, status: "applied" },
          { $set: { status: "rejected" } },
          { returnDocument: "after", runValidators: true },
        );
        if (!rejected)
          return next(httpError("Application is no longer pending", 409));
        return res.json({ application: rejected });
      }

      const claimedEvent = await Event.findOneAndUpdate(
        {
          _id: application.eventId,
          $expr: { $lt: ["$filledCount", "$headcount"] },
        },
        { $inc: { filledCount: 1 } },
        { returnDocument: "after" },
      );
      if (!claimedEvent) {
        const exists = await Event.exists({ _id: application.eventId });
        return next(
          exists
            ? httpError("No seats are available", 409)
            : httpError("Event not found", 404),
        );
      }
      claimedEventId = claimedEvent._id;

      const accepted = await Application.findOneAndUpdate(
        { _id: application._id, status: "applied" },
        {
          $set: {
            status: "accepted",
            checkInCode: randomBytes(4).toString("hex").toUpperCase(),
          },
        },
        { returnDocument: "after", runValidators: true },
      );

      if (!accepted) {
        await Event.updateOne(
          { _id: claimedEventId },
          { $inc: { filledCount: -1 } },
        );
        claimedEventId = null;
        return next(httpError("Application is no longer pending", 409));
      }

      claimedEventId = null;
      return res.json({ application: accepted });
    } catch (error) {
      if (claimedEventId) {
        try {
          await Event.updateOne(
            { _id: claimedEventId },
            { $inc: { filledCount: -1 } },
          );
        } catch (releaseError) {
          console.error(
            "Failed to release event seat after application update error:",
            releaseError,
          );
        }
      }
      return next(error);
    }
  },
);

router.post(
  "/:id/no-show",
  authenticate,
  requireOnboarding,
  requireRole("organizer"),
  validateId,
  async (req, res, next) => {
    try {
      const application = await Application.findById(req.params.id);
      if (!application) return next(httpError("Application not found", 404));

      const event = await Event.findOne({
        _id: application.eventId,
        organizerId: req.user._id,
      });
      if (!event) return next(httpError("Application not found", 404));

      const updated = await Application.findOneAndUpdate(
        { _id: application._id, status: "accepted" },
        { $set: { status: "noShow" } },
        { returnDocument: "after", runValidators: true },
      );
      if (!updated)
        return next(
          httpError("Application is no longer eligible for no-show", 409),
        );

      await recordScore(updated, -20, "noShow");
      return res.json({ application: updated });
    } catch (error) {
      return next(error);
    }
  },
);

module.exports = router;
