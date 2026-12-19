const ScoreEvent = require("../models/ScoreEvent");
const User = require("../models/User");

async function recordScore(application, delta, reason) {
  await ScoreEvent.create({
    volunteerId: application.volunteerId,
    applicationId: application._id,
    delta,
    reason,
  });

  await User.updateOne(
    { _id: application.volunteerId },
    [
      {
        $set: {
          trustScore: {
            $min: [
              100,
              {
                $max: [0, { $add: [{ $ifNull: ["$trustScore", 70] }, delta] }],
              },
            ],
          },
        },
      },
    ],
    { updatePipeline: true },
  );
}

module.exports = recordScore;
