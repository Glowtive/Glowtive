const { getDb } = require('../db');

const makeKey = (brand = '', name = '') => `${brand} ${name}`.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const ingredientsOf = (productId) =>
  getDb().prepare('SELECT ingredient_name FROM ingredients WHERE product_id = ? ORDER BY position').all(productId).map((r) => r.ingredient_name);

const parse = (r) => r && {
  id: r.product_id,
  brand: r.brand,
  name: r.name,
  type: r.type,
  variant: r.variant,
  category: r.category,
  organic: !!r.is_organic,
  price: r.price,
  ingredients: ingredientsOf(r.product_id),
  imageUrl: r.image_url,
  source: r.source,
};

const toPublic = (p) => ({ ...p, id: String(p.id), currency: 'SAR' });

const findById = (id) => {
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) return null;
  return parse(getDb().prepare('SELECT * FROM products WHERE product_id = ?').get(n));
};
const findByKey = (key) => parse(getDb().prepare('SELECT * FROM products WHERE key = ? LIMIT 1').get(key));
const findByKeyIfSeed = (key) => getDb().prepare("SELECT product_id, image_url FROM products WHERE key = ? AND source = 'seed'").get(key);
const catalog = () => getDb().prepare("SELECT product_id AS id, brand, name, type FROM products WHERE source = 'seed'").all();
const countSeed = () => getDb().prepare("SELECT COUNT(*) AS n FROM products WHERE source = 'seed'").get().n;
function deleteSeedNotIn(keys) {
  const keep = new Set(keys);
  const db = getDb();
  const old = db.prepare("SELECT product_id, key FROM products WHERE source = 'seed'").all().filter((r) => !keep.has(r.key));
  for (const r of old) db.prepare('DELETE FROM products WHERE product_id = ?').run(r.product_id);
  return old.length;
}
const deleteSeed = () => getDb().prepare("DELETE FROM products WHERE source = 'seed'").run();

// alternatives = DATASET products (never products added by users' scans) of the SAME type, with a price,
// not the scanned product itself
const sameTypeExcept = (type, excludeId) =>
  getDb().prepare("SELECT * FROM products WHERE source = 'seed' AND type = ? AND price IS NOT NULL AND product_id <> ?")
    .all(type, Number(excludeId)).map(parse);

// products of several types (related types), with a price, not the scanned product
const typesExcept = (types, excludeId) => (types.length
  ? getDb().prepare(`SELECT * FROM products WHERE source = 'seed' AND type IN (${types.map(() => '?').join(',')}) AND price IS NOT NULL AND product_id <> ?`)
    .all(...types, Number(excludeId)).map(parse)
  : []);

// usual price of a product type (median), used when the scanned product's price is unknown
function typicalPrice(types) {
  const rows = getDb().prepare(`SELECT price FROM products WHERE source = 'seed' AND type IN (${types.map(() => '?').join(',')}) AND price IS NOT NULL ORDER BY price`).all(...types);
  return rows.length ? rows[Math.floor(rows.length / 2)].price : null;
}

function create(p) {
  const db = getDb();
  db.exec('BEGIN');
  try {
    const { lastInsertRowid } = db.prepare(`
      INSERT INTO products (brand, name, type, variant, category, is_organic, price, image_url, source, key)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      p.brand, p.name, p.type || 'Other', p.variant || '', p.category || 'other', p.organic ? 1 : 0,
      p.price ?? null, p.imageUrl ?? null, p.source || 'seed', makeKey(p.brand, p.name),
    );
    const insert = db.prepare('INSERT INTO ingredients (product_id, ingredient_name, position) VALUES (?, ?, ?)');
    (p.ingredients || []).forEach((name, i) => insert.run(lastInsertRowid, name, i));
    db.exec('COMMIT');
    return findById(lastInsertRowid);
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

// fill in missing ingredients / price of a product found by the AI
function setDetails(id, { ingredients, price, brand }) {
  const db = getDb();
  db.exec('BEGIN');
  try {
    if (Array.isArray(ingredients) && ingredients.length) {
      db.prepare('DELETE FROM ingredients WHERE product_id = ?').run(Number(id));
      const insert = db.prepare('INSERT INTO ingredients (product_id, ingredient_name, position) VALUES (?, ?, ?)');
      ingredients.forEach((n, i) => insert.run(Number(id), n, i));
    }
    if (brand) db.prepare('UPDATE products SET brand = ?, key = ? WHERE product_id = ?').run(brand, makeKey(brand, findById(id).name), Number(id));
    if (typeof price === 'number' && price > 0) db.prepare('UPDATE products SET price = ? WHERE product_id = ?').run(Math.round(price), Number(id));
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  return findById(id);
}

const setImage = (id, imageUrl) => getDb().prepare('UPDATE products SET image_url = ? WHERE product_id = ?').run(imageUrl, Number(id));

module.exports = { makeKey, findById, findByKey, findByKeyIfSeed, catalog, countSeed, deleteSeed, deleteSeedNotIn, sameTypeExcept, typesExcept, typicalPrice, create, setImage, setDetails, toPublic };
