const app = require('./app');
const connectDB = require('./config/db');
const env = require('./config/env');

async function startServer() {
  await connectDB();

  return app.listen(env.PORT, () => {
    console.log(`CrewUp server listening on port ${env.PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start CrewUp server:', error);
  process.exitCode = 1;
});
