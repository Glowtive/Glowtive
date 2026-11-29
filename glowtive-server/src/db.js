// SQLite database (built into Node 22.13+ / 24 — nothing to install).
// The whole database is one file: data/glowtive.db
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const config = require('./config');

let db;

// Tables follow the report's database schema (Table 46):
// USER → users, Allergy → allergies, Alternative/Product → products, Ingredient → ingredients,
// "search" relationship → searches. otps holds the one-time codes.
const SCHEMA = `
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS users (
  user_id       INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT    NOT NULL,
  phone_number  TEXT    NOT NULL UNIQUE,          -- 5XXXXXXXX
  password_hash TEXT    NOT NULL,                 -- bcrypt hash, never the real password
  is_verified   INTEGER NOT NULL DEFAULT 0,       -- 1 after the sign-up OTP is entered
  allergy_set   INTEGER NOT NULL DEFAULT 0,       -- 1 after the user answered the allergy page once
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS allergies (
  allergy_id    INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id       INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  allergy_name  TEXT    NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_allergies_user ON allergies(user_id);

CREATE TABLE IF NOT EXISTS products (
  product_id  INTEGER PRIMARY KEY AUTOINCREMENT,
  brand       TEXT    NOT NULL,
  name        TEXT    NOT NULL,
  type        TEXT    NOT NULL DEFAULT 'Other',   -- one of the fixed types (Moisturizer, Lipstick, ...)
  variant     TEXT    NOT NULL DEFAULT '',
  category    TEXT    NOT NULL DEFAULT 'other' CHECK (category IN ('cosmetics','skincare','other')),
  is_organic  INTEGER NOT NULL DEFAULT 0,
  price       REAL,                               -- SAR, NULL = unknown
  image_url   TEXT,
  source      TEXT    NOT NULL DEFAULT 'seed' CHECK (source IN ('seed','ai')),
  key         TEXT    NOT NULL,                   -- normalized brand + name (de-duplication)
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_products_key ON products(key);
CREATE INDEX IF NOT EXISTS idx_products_type ON products(type);

CREATE TABLE IF NOT EXISTS ingredients (
  ingredient_id   INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id      INTEGER NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
  ingredient_name TEXT    NOT NULL,
  position        INTEGER NOT NULL DEFAULT 0      -- order on the label
);
CREATE INDEX IF NOT EXISTS idx_ingredients_product ON ingredients(product_id);

CREATE TABLE IF NOT EXISTS searches (
  search_id   INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  product_id  INTEGER REFERENCES products(product_id) ON DELETE SET NULL,
  category    TEXT,                               -- category the user chose before scanning
  image_url   TEXT,
  result      TEXT    NOT NULL CHECK (result IN ('product','not_product')),
  ai_reason   TEXT    NOT NULL DEFAULT '',
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_searches_user ON searches(user_id, created_at);

CREATE TABLE IF NOT EXISTS otps (
  otp_id      INTEGER PRIMARY KEY AUTOINCREMENT,
  phone       TEXT    NOT NULL,
  purpose     TEXT    NOT NULL CHECK (purpose IN ('signup','signin','reset')),
  code_hash   TEXT    NOT NULL,
  attempts    INTEGER NOT NULL DEFAULT 0,
  expires_at  INTEGER NOT NULL,                   -- unix ms
  created_at  INTEGER NOT NULL                    -- unix ms
);
CREATE INDEX IF NOT EXISTS idx_otps_phone ON otps(phone, purpose);
`;

function connectDB(file = config.dbPath) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  db = new DatabaseSync(file);
  // an old database from an earlier version (different tables) → start a fresh file
  const old = db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='scans'").get();
  if (old) {
    db.close();
    const backup = `${file}.old-${Date.now()}`;
    fs.renameSync(file, backup);
    for (const ext of ['-wal', '-shm']) if (fs.existsSync(file + ext)) fs.rmSync(file + ext);
    console.log(`ℹ️  Old database moved to ${backup}, creating the new one`);
    db = new DatabaseSync(file);
  }
  // upgrade a database from the previous version (sign-up OTP added)
  const otpSql = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='otps'").get();
  if (otpSql && !otpSql.sql.includes("'signup'")) db.exec('DROP TABLE otps'); // codes are temporary, safe to drop
  const hasUsers = db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='users'").get();
  if (hasUsers && !db.prepare('PRAGMA table_info(users)').all().some((c) => c.name === 'is_verified')) {
    db.exec('ALTER TABLE users ADD COLUMN is_verified INTEGER NOT NULL DEFAULT 1'); // existing accounts stay valid
  }
  if (hasUsers && !db.prepare('PRAGMA table_info(users)').all().some((c) => c.name === 'allergy_set')) {
    db.exec('ALTER TABLE users ADD COLUMN allergy_set INTEGER NOT NULL DEFAULT 0');
    db.exec('UPDATE users SET allergy_set = 1 WHERE user_id IN (SELECT user_id FROM allergies)');
  }
  db.exec(SCHEMA);
  console.log(`✅ SQLite database ready (${file})`);
  return db;
}

const getDb = () => {
  if (!db) throw new Error('Database not connected');
  return db;
};

module.exports = { connectDB, getDb };
