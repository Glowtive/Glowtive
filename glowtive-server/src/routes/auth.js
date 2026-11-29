const express = require('express');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const User = require('../classes/User');
const { signToken } = require('../middleware/auth');
const { issueOtp, verifyOtp } = require('../services/otp');
const config = require('../config');
const HttpError = require('../utils/httpError');
const v = require('../utils/validation');

const router = express.Router();
router.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: Number(process.env.AUTH_RATE_LIMIT) || 100, standardHeaders: true, legacyHeaders: false,
  message: { error: 'rate_limited', message: 'Too many requests, please try again later' } }));

const authResponse = (user) => ({ token: signToken(user), user: user.toPublic() });
const PURPOSES = ['signup', 'signin', 'reset'];

// ── Sign up (FR-1.1, Table 15): name + phone + password → OTP → signed in ──
// POST /api/auth/signup { name, phone, password } → account created (not verified yet) + OTP sent
router.post('/signup', async (req, res) => {
  const { name, phone, password } = req.body || {};
  v.check([
    ['name', !!String(name || '').trim(), 'Please fill in all required fields'],
    ['phone', !!String(phone || '').trim(), 'Please fill in all required fields'],
    ['password', !!password, 'Please fill in all required fields'],
  ]);
  v.check([
    ['name', v.isValidName(name), 'Please enter your name (letters only)'],
    ['phone', v.isValidPhone(phone), 'Enter a valid Saudi mobile number (05XXXXXXXX)'],
    ['password', v.isStrongPassword(password), v.PASSWORD_MESSAGE],
  ]);
  const p = v.normalizePhone(phone);
  if (User.FindByPhone(p)?.Verified) throw new HttpError(409, 'phone_exists', 'This phone number already has an account');
  await User.SignUp({ name: name.trim(), phone: p, password });
  res.status(201).json({ otpRequired: true, phone: p, ...(await issueOtp(p, 'signup')) });
});

// ── Sign in (FR-1.2, Table 16): phone + password → OTP → signed in ─────────
// POST /api/auth/signin { phone, password } → sends OTP
router.post('/signin', async (req, res) => {
  const { phone, password } = req.body || {};
  v.check([
    ['phone', v.isValidPhone(phone), 'Enter a valid Saudi mobile number (05XXXXXXXX)'],
    ['password', typeof password === 'string' && password.length > 0, 'Please enter your password'],
  ]);
  const p = v.normalizePhone(phone);
  const user = User.FindByPhone(p);
  if (!user) throw new HttpError(404, 'not_found', 'You don’t have an account yet. Please sign up to continue');
  if (!(await user.SignIn(password))) throw new HttpError(401, 'wrong_password', 'Incorrect password');
  res.json({ otpRequired: true, phone: p, ...(await issueOtp(p, 'signin')) });
});

// POST /api/auth/verify-otp { phone, code, purpose: 'signup' | 'signin' | 'reset' }
router.post('/verify-otp', async (req, res) => {
  const { phone, code, purpose = 'signin' } = req.body || {};
  v.check([
    ['phone', v.isValidPhone(phone), 'Invalid phone number'],
    ['code', /^\d{4}$/.test(String(code || '')), 'Please enter the 4 digit code'],
    ['purpose', PURPOSES.includes(purpose), 'Invalid purpose'],
  ]);
  const p = v.normalizePhone(phone);
  const user = User.FindByPhone(p);
  if (!user) throw new HttpError(404, 'not_found', 'No account found with this phone number');

  await verifyOtp(p, purpose, code);

  if (purpose === 'signup' || purpose === 'signin') {
    user.MarkVerified(); // the phone number is confirmed
    return res.json(authResponse(user));
  }
  // reset: short-lived token that only allows setting a new password
  const resetToken = jwt.sign({ sub: String(user.UserID), purpose: 'reset' }, config.jwtSecret, { expiresIn: '15m' });
  res.json({ resetToken });
});

// POST /api/auth/resend-otp { phone, purpose }
router.post('/resend-otp', async (req, res) => {
  const { phone, purpose = 'signin' } = req.body || {};
  v.check([
    ['phone', v.isValidPhone(phone), 'Invalid phone number'],
    ['purpose', PURPOSES.includes(purpose), 'Invalid purpose'],
  ]);
  const p = v.normalizePhone(phone);
  if (!User.FindByPhone(p)) throw new HttpError(404, 'not_found', 'No account found with this phone number');
  res.json({ phone: p, ...(await issueOtp(p, purpose)) });
});

// ── Reset password (FR-1.4, Table 17): phone → OTP → new password ──────────
// POST /api/auth/forgot-password { phone }
router.post('/forgot-password', async (req, res) => {
  const { phone } = req.body || {};
  v.check([['phone', v.isValidPhone(phone), 'Enter a valid Saudi mobile number (05XXXXXXXX)']]);
  const p = v.normalizePhone(phone);
  if (!User.FindByPhone(p)) throw new HttpError(404, 'not_found', 'No account found with this phone number');
  res.json({ phone: p, ...(await issueOtp(p, 'reset')) });
});

// POST /api/auth/reset-password { resetToken, password }
router.post('/reset-password', async (req, res) => {
  const { resetToken, password } = req.body || {};
  v.check([['password', v.isStrongPassword(password), v.PASSWORD_MESSAGE]]);
  let payload;
  try {
    payload = jwt.verify(resetToken || '', config.jwtSecret);
  } catch {
    throw new HttpError(401, 'invalid_token', 'Reset link expired, please request a new code');
  }
  if (payload.purpose !== 'reset') throw new HttpError(401, 'invalid_token', 'Invalid reset token');
  const user = User.FindByID(payload.sub);
  if (!user) throw new HttpError(404, 'not_found', 'Account not found');
  await user.ResetPassword(password);
  res.json({ ok: true });
});

// ── Sign out (FR-1.3) ───────────────────────────────────────────────────────
// The token is deleted on the phone; this endpoint just confirms it.
router.post('/signout', (req, res) => res.json({ ok: true })); // User.SignOut(): the app deletes the token

module.exports = router;
