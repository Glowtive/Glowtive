const { Products } = require('../repos');
const products = require('./products');
const { imageUrlOf } = require('./images');

function seedProducts({ reset = false } = {}) {
  if (reset) Products.deleteSeed();
  // the dataset changed (e.g. switched to the real products) → remove products that are not in it anymore
  const removed = Products.deleteSeedNotIn(products.map((p) => Products.makeKey(p.brand, p.name)));
  if (removed) console.log(`🧹 Removed ${removed} old dataset products`);
  let added = 0;
  for (const p of products) {
    // skip products already in the database
    const existing = Products.findByKeyIfSeed(Products.makeKey(p.brand, p.name));
    const imageUrl = imageUrlOf(p);
    if (existing) {
      // older databases: give the product its image if it has none
      // always the dataset photo (never a photo taken by a user)
      if (imageUrl && existing.image_url !== imageUrl) Products.setImage(existing.product_id, imageUrl);
      continue;
    }
    Products.create({ ...p, imageUrl, source: 'seed' });
    added += 1;
  }
  if (added) console.log(`🌱 Added ${added} products (dataset: ${Products.countSeed()} ${products.isReal ? 'REAL products with real photos' : 'demo products'})`);
}

// runs on every server start: adds any dataset product that is missing
function seedIfEmpty() {
  seedProducts();
}

module.exports = { seedProducts, seedIfEmpty };

// `npm run seed` → wipe & re-insert the dataset
if (require.main === module) {
  require('../db').connectDB();
  seedProducts({ reset: true });
}
