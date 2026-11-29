const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../classes/User');
const HttpError = require('../utils/httpError');

const signToken = (user) => jwt.sign({ sub: String(user.UserID) }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });

// Requires "Authorization: Bearer <token>" — puts the signed-in User (class) on req.user
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new HttpError(401, 'unauthorized', 'Please sign in');
  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    throw new HttpError(401, 'unauthorized', 'Session expired, please sign in again');
  }
  if (payload.purpose) throw new HttpError(401, 'unauthorized', 'Please sign in');
  const user = User.FindByID(payload.sub);
  if (!user) throw new HttpError(401, 'unauthorized', 'Please sign in');
  req.user = user;
  next();
}

module.exports = { requireAuth, signToken };
