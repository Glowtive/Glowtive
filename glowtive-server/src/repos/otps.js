const { getDb } = require('../db');

const find = (phone, purpose) => {
  const r = getDb().prepare('SELECT * FROM otps WHERE phone = ? AND purpose = ? ORDER BY otp_id DESC LIMIT 1').get(phone, purpose);
  return r && { id: r.otp_id, codeHash: r.code_hash, attempts: r.attempts, expiresAt: r.expires_at, createdAt: r.created_at };
};
const remove = (phone, purpose) => getDb().prepare('DELETE FROM otps WHERE phone = ? AND purpose = ?').run(phone, purpose);
const create = ({ phone, purpose, codeHash, expiresAt }) =>
  getDb().prepare('INSERT INTO otps (phone, purpose, code_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(phone, purpose, codeHash, expiresAt, Date.now());
const addAttempt = (id) => getDb().prepare('UPDATE otps SET attempts = attempts + 1 WHERE otp_id = ?').run(id);
const purgeExpired = () => getDb().prepare('DELETE FROM otps WHERE expires_at < ?').run(Date.now());

module.exports = { find, remove, create, addAttempt, purgeExpired };
