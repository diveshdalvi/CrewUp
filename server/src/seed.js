const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const Event = require("./models/Event");

const demoPassword = "CrewUpDemo2026!";

async function seed() {
  await connectDB();
  const passwordHash = await bcrypt.hash(demoPassword, 12);

  const organizer = await User.findOneAndUpdate(
    { email: "organizer@crewup.demo" },
    {
      $set: {
        name: "Maya Organizer",
        email: "organizer@crewup.demo",
        passwordHash,
        role: "organizer",
      },
      $setOnInsert: { trustScore: 70 },
    },
    { upsert: true, returnDocument: "after", runValidators: true },
  );
  const volunteer = await User.findOneAndUpdate(
    { email: "volunteer@crewup.demo" },
    {
      $set: {
        name: "Aarav Volunteer",
        email: "volunteer@crewup.demo",
        passwordHash,
        role: "volunteer",
      },
      $setOnInsert: { trustScore: 70 },
    },
    { upsert: true, returnDocument: "after", runValidators: true },
  );

  const startDate = new Date();
  startDate.setDate(startDate.getDate() + 7);
  startDate.setHours(9, 0, 0, 0);
  const secondDate = new Date(startDate);
  secondDate.setDate(secondDate.getDate() + 4);

  const demoEvents = [
    {
      title: "Riverside Cleanup Morning",
      description:
        "Help neighbors clean the river path and sort recyclables. All supplies are provided.",
      city: "Pune",
      venue: "Riverside Garden Gate",
      date: startDate,
      roleName: "Cleanup volunteer",
      headcount: 12,
      pay: 0,
      perks: ["Gloves and supplies", "Breakfast"],
    },
    {
      title: "Community Garden Planting",
      description:
        "Plant seasonal vegetables and prepare new beds for the neighborhood garden.",
      city: "Pune",
      venue: "Aundh Community Garden",
      date: secondDate,
      roleName: "Garden helper",
      headcount: 8,
      pay: 300,
      perks: ["Lunch", "Travel support"],
    },
  ];

  for (const demoEvent of demoEvents) {
    await Event.findOneAndUpdate(
      { organizerId: organizer._id, title: demoEvent.title },
      {
        $setOnInsert: {
          ...demoEvent,
          organizerId: organizer._id,
          filledCount: 0,
        },
      },
      { upsert: true, returnDocument: "after", runValidators: true },
    );
  }

  console.log("CrewUp demo data is ready.");
  console.log(`Organizer: organizer@crewup.demo / ${demoPassword}`);
  console.log(`Volunteer: volunteer@crewup.demo / ${demoPassword}`);
  console.log(
    `Created or verified 2 events for ${organizer.name}; volunteer account: ${volunteer.name}.`,
  );
  return { organizer, volunteer };
}

if (require.main === module) {
  seed()
    .catch((error) => {
      console.error("Failed to seed CrewUp demo data:", error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await mongoose.disconnect();
    });
}

module.exports = seed;
