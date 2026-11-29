const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const config = {
  port: Number(process.env.PORT) || 4000,
  dbPath: process.env.DB_PATH || path.join(__dirname, '..', 'data', 'glowtive.db'),
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '30d',
  otpDevMode: (process.env.OTP_DEV_MODE ?? 'true') === 'true',
  otpTtlMinutes: 5,
  otpMaxAttempts: 5,
  openaiKey: process.env.OPENAI_API_KEY || '',
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  openaiFallbackModel: process.env.OPENAI_FALLBACK_MODEL || 'gpt-4o', // second look when the first model says "not a product"
};

if (config.jwtSecret === 'dev-only-secret-change-me') {
  console.warn('⚠️  JWT_SECRET is not set — using an insecure dev secret.');
}

module.exports = config;
