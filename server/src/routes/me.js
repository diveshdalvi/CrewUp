const express = require('express');
const Application = require('../models/Application');
const ScoreEvent = require('../models/ScoreEvent');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, requireRole('volunteer'));

router.get('/applications', async (req, res, next) => {
  try {
    const applications = await Application.find({ volunteerId: req.user._id })
      .populate('eventId', 'title date city venue roleName pay perks')
      .sort({ createdAt: -1 });
    return res.json({ applications });
  } catch (error) {
    return next(error);
  }
});

router.get('/score', async (req, res, next) => {
  try {
    const scoreEvents = await ScoreEvent.find({ volunteerId: req.user._id })
      .populate({
        path: 'applicationId',
        select: 'eventId',
        populate: { path: 'eventId', select: 'title date city' },
      })
      .sort({ createdAt: -1 });
    return res.json({ trustScore: req.user.trustScore, scoreEvents });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
