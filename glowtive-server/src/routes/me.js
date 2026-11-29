const express = require('express');
const { Scans } = require('../repos');
const User = require('../classes/User');
const { requireAuth } = require('../middleware/auth');
const HttpError = require('../utils/httpError');
const v = require('../utils/validation');

const router = express.Router();
router.use(requireAuth);

// GET /api/me
router.get('/', (req, res) => res.json({ user: req.user.toPublic() }));

// PATCH /api/me { name?, phone? }  — Edit Account Information (Table 18)
router.patch('/', async (req, res) => {
  const { name, phone } = req.body || {};
  v.check([
    ['name', name === undefined || !!String(name).trim(), 'Please fill in all required fields'],
    ['phone', phone === undefined || !!String(phone).trim(), 'Please fill in all required fields'],
  ]);
  v.check([
    ['name', name === undefined || v.isValidName(name), 'Letters only, at least 2 characters'],
    ['phone', phone === undefined || v.isValidPhone(phone), 'Enter a valid Saudi mobile number'],
  ]);
  const changes = {};
  if (name !== undefined) changes.name = name.trim();
  if (phone !== undefined) {
    const p = v.normalizePhone(phone);
    const other = User.FindByPhone(p);
    if (other && other.UserID !== req.user.UserID) throw new HttpError(409, 'phone_exists', 'This phone number is used by another account');
    changes.phone = p;
  }
  await req.user.EditAccountInformation(changes);
  res.json({ user: req.user.toPublic() });
});

// POST /api/me/password { password, currentPassword? } — change password while signed in
router.post('/password', async (req, res) => {
  const { password, currentPassword } = req.body || {};
  v.check([['password', v.isStrongPassword(password), v.PASSWORD_MESSAGE]]);
  if (currentPassword !== undefined && !(await req.user.SignIn(currentPassword))) {
    throw new HttpError(401, 'wrong_password', 'Current password is incorrect');
  }
  await req.user.EditAccountInformation({ password });
  res.json({ ok: true });
});

// PUT /api/me/allergies { allergies: [...] }  — Set Allergy Information (FR-3.1, FR-3.2, Table 20)
router.put('/allergies', (req, res) => {
  const { allergies = [] } = req.body || {};
  v.check([
    ['allergies', Array.isArray(allergies) && allergies.length <= 50, 'Invalid allergy list'],
  ]);
  v.check([['allergies', allergies.every(v.isLettersOnly), 'Invalid data: please enter letters only']]);
  const clean = [...new Map(allergies.map((a) => [a.trim().toLowerCase(), a.trim()])).values()];
  req.user.SetAllergyInformation(clean);
  res.json({ user: req.user.toPublic(), message: 'Allergy information saved' });
});

// GET /api/me/scans — recent scan history
router.get('/scans', (req, res) => res.json({ scans: Scans.recentForUser(req.user.UserID) }));

module.exports = router;
