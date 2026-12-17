const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, required: true, enum: ['organizer', 'volunteer'] },
  trustScore: { type: Number, default: 70, min: 0, max: 100 },
}, { timestamps: true });

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
