const config = require('./config');
const { connectDB } = require('./db');
const { seedIfEmpty } = require('./seed/seed');

try {
  connectDB();
  seedIfEmpty();
  const app = require('./app');
  app.listen(config.port, '0.0.0.0', () => {
    console.log(`🚀 Glowtive API running on http://localhost:${config.port}`);
    console.log('   Phone/Expo: same Wi-Fi, the app uses http://<this-computer-ip>:' + config.port);
  });
} catch (err) {
  console.error('❌ Could not start the server:', err.message);
  process.exit(1);
}
