const fs = require('fs');
const path = require('path');

// every dataset product has a packshot image in public/product-images/<brand-name>.png
const IMAGE_DIR = path.join(__dirname, '..', '..', 'public', 'product-images');
const imageFileOf = (p) => `${`${p.brand} ${p.name}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.png`;
function imageUrlOf(p) {
  if (p.image && fs.existsSync(path.join(IMAGE_DIR, p.image))) return `/product-images/${p.image}`; // real photo
  return fs.existsSync(path.join(IMAGE_DIR, imageFileOf(p))) ? `/product-images/${imageFileOf(p)}` : null;
}

module.exports = { IMAGE_DIR, imageFileOf, imageUrlOf };
