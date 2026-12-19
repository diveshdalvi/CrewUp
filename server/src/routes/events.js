const express = require("express");
const { z } = require("zod");
const Event = require("../models/Event");
const Application = require("../models/Application");
const {
  authenticate,
  requireRole,
  requireOnboarding,
  requireProfileCompletion,
} = require("../middleware/auth");
const recordScore = require("../services/score");
const { withPublicOrganizer } = require("../services/public-organizer");

const router = express.Router();
const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i);
const eventCities = ["Mumbai", "Delhi", "Bengaluru", "Chennai"];
const eventsQuerySchema = z
  .object({
    type: z.enum(["paid", "free"]).optional(),
    city: z.enum(eventCities).optional(),
    from: z.iso.date().optional(),
    to: z.iso.date().optional(),
    sort: z.enum(["date", "pay"]).optional(),
  })
  .strict()
  .refine((query) => !query.from || !query.to || query.from <= query.to, {
    message: "from must be on or before to",
    path: ["from"],
  });

const eventFields = {
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(5000),
  city: z.enum(eventCities),
  venue: z.string().trim().min(1).max(200),
  date: z
    .union([z.iso.datetime({ offset: true }), z.iso.date()])
    .transform((value) => new Date(value)),
  roleName: z.string().trim().min(1).max(120),
  headcount: z.number().int().min(1).max(100000),
  pay: z.number().min(0).default(0),
  perks: z.array(z.string().trim().min(1).max(120)).max(20).default([]),
};

const createEventSchema = z.object(eventFields).strict();
const updateEventSchema = z
  .object({
    title: eventFields.title,
    description: eventFields.description,
    city: eventFields.city,
    venue: eventFields.venue,
    date: eventFields.date,
    roleName: eventFields.roleName,
    headcount: eventFields.headcount,
    pay: z.number().min(0),
    perks: z.array(z.string().trim().min(1).max(120)).max(20),
  })
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });
const checkInSchema = z
  .object({
    code: z
      .string()
      .trim()
      .regex(/^[A-Fa-f\d]{8}$/),
  })
  .strict();

function invalidRequest(error) {
  const result = new Error("Invalid request data");
  result.status = 400;
  result.cause = error;
  return result;
}

function validateId(req, res, next) {
  const parsed = objectIdSchema.safeParse(req.params.id);
  if (!parsed.success) return next(invalidRequest(parsed.error));
  return next();
}

router.get("/", async (req, res, next) => {
  const parsed = eventsQuerySchema.safeParse(req.query);
  if (!parsed.success) return next(invalidRequest(parsed.error));
  const { type, city, from, to, sort = "date" } = parsed.data;
  const filter = {};
  if (type === "paid") filter.pay = { $gt: 0 };
  if (type === "free") filter.pay = 0;
  if (city) filter.city = city;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(`${from}T00:00:00.000+05:30`);
    if (to) filter.date.$lte = new Date(`${to}T23:59:59.999+05:30`);
  }
  const sortBy =
    sort === "pay" ? { pay: -1, date: 1, _id: 1 } : { date: 1, _id: 1 };
  try {
    const events = await Event.find(filter)
      .populate("organizerId", "name profilePhotoUrl")
      .sort(sortBy)
      .lean();
    return res.json({ events: events.map(withPublicOrganizer) });
  } catch (error) {
    return next(error);
  }
});

router.get(
  "/mine",
  authenticate,
  requireOnboarding,
  requireRole("organizer"),
  async (req, res, next) => {
    try {
      const events = await Event.find({ organizerId: req.user._id })
        .sort({ date: 1, _id: 1 })
        .lean();
      return res.json({ events });
    } catch (error) {
      return next(error);
    }
  },
);

router.post(
  "/:id/apply",
  authenticate,
  requireRole("volunteer"),
  requireProfileCompletion,
  validateId,
  async (req, res, next) => {
    try {
      const eventExists = await Event.exists({ _id: req.params.id });
      if (!eventExists) {
        const error = new Error("Event not found");
        error.status = 404;
        return next(error);
      }

      const application = await Application.create({
        eventId: req.params.id,
        volunteerId: req.user._id,
      });
      return res.status(201).json({ application });
    } catch (error) {
      if (error.code === 11000) {
        error.status = 409;
        error.message = "You have already applied to this event";
      }
      return next(error);
    }
  },
);

router.get(
  "/:id/applications",
  authenticate,
  requireOnboarding,
  requireRole("organizer"),
  validateId,
  async (req, res, next) => {
    try {
      const event = await Event.findOne({
        _id: req.params.id,
        organizerId: req.user._id,
      });
      if (!event) {
        const error = new Error("Event not found");
        error.status = 404;
        return next(error);
      }

      const applications = await Application.find({ eventId: event._id })
        .populate("volunteerId", "name email role trustScore")
        .sort({ createdAt: 1 });
      return res.json({ applications });
    } catch (error) {
      return next(error);
    }
  },
);

router.get("/:id", validateId, async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate("organizerId", "name profilePhotoUrl")
      .lean();
    if (!event) {
      const error = new Error("Event not found");
      error.status = 404;
      return next(error);
    }
    return res.json({ event: withPublicOrganizer(event) });
  } catch (error) {
    return next(error);
  }
});

router.post(
  "/:id/checkin",
  authenticate,
  requireOnboarding,
  requireRole("organizer"),
  validateId,
  async (req, res, next) => {
    const parsed = checkInSchema.safeParse(req.body);
    if (!parsed.success) return next(invalidRequest(parsed.error));

    try {
      const event = await Event.findOne({
        _id: req.params.id,
        organizerId: req.user._id,
      });
      if (!event) {
        const error = new Error("Event not found");
        error.status = 404;
        return next(error);
      }

      const application = await Application.findOneAndUpdate(
        {
          eventId: event._id,
          checkInCode: parsed.data.code.toUpperCase(),
          status: "accepted",
        },
        { $set: { status: "attended", checkedInAt: new Date() } },
        { returnDocument: "after", runValidators: true },
      );
      if (!application) {
        const prior = await Application.exists({
          eventId: event._id,
          checkInCode: parsed.data.code.toUpperCase(),
        });
        const error = new Error(
          prior
            ? "Application is no longer eligible for check-in"
            : "Invalid check-in code",
        );
        error.status = prior ? 409 : 404;
        return next(error);
      }

      await recordScore(application, 3, "attended");
      return res.json({ application });
    } catch (error) {
      return next(error);
    }
  },
);

router.post(
  "/",
  authenticate,
  requireOnboarding,
  requireRole("organizer"),
  async (req, res, next) => {
    const parsed = createEventSchema.safeParse(req.body);
    if (!parsed.success) return next(invalidRequest(parsed.error));

    try {
      const event = await Event.create({
        ...parsed.data,
        organizerId: req.user._id,
        filledCount: 0,
      });
      return res.status(201).json({ event });
    } catch (error) {
      return next(error);
    }
  },
);

router.patch(
  "/:id",
  authenticate,
  requireOnboarding,
  requireRole("organizer"),
  validateId,
  async (req, res, next) => {
    const parsed = updateEventSchema.safeParse(req.body);
    if (!parsed.success) return next(invalidRequest(parsed.error));

    try {
      const event = await Event.findOne({
        _id: req.params.id,
        organizerId: req.user._id,
      });
      if (!event) {
        const error = new Error("Event not found");
        error.status = 404;
        return next(error);
      }

      if (parsed.data.headcount !== undefined) {
        const updated = await Event.findOneAndUpdate(
          {
            _id: event._id,
            organizerId: req.user._id,
            $expr: { $lte: ["$filledCount", parsed.data.headcount] },
          },
          { $set: parsed.data },
          { returnDocument: "after", runValidators: true },
        );
        if (!updated) {
          const error = new Error(
            "Headcount cannot be lower than the number of filled positions",
          );
          error.status = 400;
          return next(error);
        }
        return res.json({ event: updated });
      }

      event.set(parsed.data);
      await event.save();
      return res.json({ event });
    } catch (error) {
      return next(error);
    }
  },
);

module.exports = router;
