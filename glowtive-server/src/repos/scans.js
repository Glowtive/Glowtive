const { getDb } = require('../db');
const products = require('./products');

// one row in "searches" for every scan the user makes
const create = ({ userId, productId = null, category = null, imageUrl = null, result, aiReason = '' }) =>
  getDb().prepare('INSERT INTO searches (user_id, product_id, category, image_url, result, ai_reason) VALUES (?, ?, ?, ?, ?, ?)')
    .run(Number(userId), productId == null ? null : Number(productId), category, imageUrl, result, aiReason);

// recent product scans with their product (JOIN)
function recentForUser(userId, limit = 20) {
  return getDb().prepare(`
    SELECT s.search_id, s.image_url AS scan_image, s.created_at AS scanned_at, p.product_id
    FROM searches s JOIN products p ON p.product_id = s.product_id
    WHERE s.user_id = ? AND s.result = 'product'
    ORDER BY s.search_id DESC LIMIT ?`).all(Number(userId), limit)
    .map((r) => ({
      id: String(r.search_id),
      createdAt: r.scanned_at,
      imageUrl: r.scan_image,
      product: products.toPublic(products.findById(r.product_id)),
    }));
}

module.exports = { create, recentForUser };
