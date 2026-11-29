const { getDb } = require('../db');

const parse = (row) => row && {
  id: row.user_id,
  name: row.name,
  phone: row.phone_number,
  passwordHash: row.password_hash,
  verified: !!row.is_verified,
  allergySet: !!row.allergy_set,
  allergies: getDb().prepare('SELECT allergy_name FROM allergies WHERE user_id = ? ORDER BY allergy_id').all(row.user_id).map((a) => a.allergy_name),
  createdAt: row.created_at,
};

// what the app receives (never the password hash)
const toPublic = (u) => ({ id: String(u.id), name: u.name, phone: u.phone, allergies: u.allergies, createdAt: u.createdAt });

const findById = (id) => parse(getDb().prepare('SELECT * FROM users WHERE user_id = ?').get(Number(id)));
const findByPhone = (phone) => parse(getDb().prepare('SELECT * FROM users WHERE phone_number = ?').get(phone));

function create({ name, phone, passwordHash, verified = false }) {
  const { lastInsertRowid } = getDb()
    .prepare('INSERT INTO users (name, phone_number, password_hash, is_verified) VALUES (?, ?, ?, ?)')
    .run(name, phone, passwordHash, verified ? 1 : 0);
  return findById(lastInsertRowid);
}

// fields: name, phone, passwordHash
function update(id, fields) {
  const map = { name: 'name', phone: 'phone_number', passwordHash: 'password_hash' };
  const sets = [];
  const values = [];
  for (const [k, col] of Object.entries(map)) {
    if (fields[k] === undefined) continue;
    sets.push(`${col} = ?`);
    values.push(fields[k]);
  }
  if (sets.length) {
    getDb().prepare(`UPDATE users SET ${sets.join(', ')}, updated_at = datetime('now') WHERE user_id = ?`).run(...values, Number(id));
  }
  return findById(id);
}

const markVerified = (id) => getDb().prepare('UPDATE users SET is_verified = 1 WHERE user_id = ?').run(Number(id));

// replaces the user's allergy list (one row per allergy in the allergies table)
function setAllergies(id, allergies) {
  const db = getDb();
  db.exec('BEGIN');
  try {
    db.prepare('DELETE FROM allergies WHERE user_id = ?').run(Number(id));
    const insert = db.prepare('INSERT INTO allergies (user_id, allergy_name) VALUES (?, ?)');
    for (const a of allergies) insert.run(Number(id), a);
    db.prepare('UPDATE users SET allergy_set = 1 WHERE user_id = ?').run(Number(id));
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  return findById(id);
}

module.exports = { findById, findByPhone, create, update, markVerified, setAllergies, toPublic };
