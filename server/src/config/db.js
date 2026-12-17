const mongoose = require('mongoose');
const env = require('./env');

async function connectDB() {
  return mongoose.connect(env.MONGODB_URI);
}

module.exports = connectDB;
