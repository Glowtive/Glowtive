const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { Otps } = require('../repos');
const config = require('../config');
const HttpError = require('../utils/httpError');

const RESEND_COOLDOWN_SECONDS = 30;

// Hook for a real SMS provider (Twilio, Unifonic, Taqnyat...). In dev mode we only log the code.
async function sendSms(phone, text) {
  console.log(`📱 SMS to +966${phone}: ${text}`);
}

// Creates a new 4-digit code (replaces any previous one). Returns devCode only in OTP_DEV_MODE.
async function issueOtp(phone, purpose) {
  Otps.purgeExpired();
  const existing = Otps.find(phone, purpose);
  if (existing && Date.now() - existing.createdAt < RESEND_COOLDOWN_SECONDS * 1000) {
    const wait = Math.ceil(RESEND_COOLDOWN_SECONDS - (Date.now() - existing.createdAt) / 1000);
    throw new HttpError(429, 'otp_cooldown', `Please wait ${wait}s before requesting a new code`);
  }
  Otps.remove(phone, purpose);

  const code = String(crypto.randomInt(0, 10000)).padStart(4, '0');
  Otps.create({
    phone,
    purpose,
    codeHash: await bcrypt.hash(code, 8),
    expiresAt: Date.now() + config.otpTtlMinutes * 60 * 1000,
  });

  await sendSms(phone, `Your Glowtive code is ${code}`);
  return config.otpDevMode ? { devCode: code } : {};
}

// Throws on wrong / expired / too many attempts. Deletes the code when it is used.
async function verifyOtp(phone, purpose, code) {
  const otp = Otps.find(phone, purpose);
  if (!otp || otp.expiresAt < Date.now()) throw new HttpError(400, 'code_expired', 'The code has expired. Please request a new one');
  if (otp.attempts >= config.otpMaxAttempts) throw new HttpError(429, 'too_many_attempts', 'Too many wrong attempts. Please request a new code');

  if (!(await bcrypt.compare(String(code), otp.codeHash))) {
    Otps.addAttempt(otp.id);
    throw new HttpError(400, 'invalid_code', 'The code is incorrect');
  }
  Otps.remove(phone, purpose);
}

module.exports = { issueOtp, verifyOtp, sendSms };
