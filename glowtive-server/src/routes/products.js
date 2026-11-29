const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { Product, Alternatives, AI } = require('../classes');
const HttpError = require('../utils/httpError');

const router = express.Router();
router.use(requireAuth);

function getProduct(id) {
  const product = Product.FindByID(id);
  if (!product) throw new HttpError(404, 'not_found', 'Product not found');
  return product;
}

// GET /api/products/:id → product details + ingredient analysis for this user (FR-4, Provide Product Details)
router.get('/:id', (req, res) => {
  const product = getProduct(req.params.id);
  const ai = new AI();
  res.json({
    product: product.toPublic(),
    analysis: ai.Analysis(product, req.user.AllergyList),
    safety: ai.CheckProductSafety(product, req.user.AllergyList),
  });
});

const list = (v) => String(v || '').split(',').map((x) => x.trim()).filter(Boolean);

// GET /api/products/:id/alternatives?filter=cheaper,organic&sort=price_asc&page=1&limit=10   (FR-5, FR-6)
router.get('/:id/alternatives', (req, res) => {
  const product = getProduct(req.params.id);
  const filters = list(req.query.filter);
  const sort = req.query.sort || 'recommended';
  if (filters.some((f) => !['cheaper', 'organic'].includes(f))) throw new HttpError(400, 'validation_error', 'Invalid filter');
  if (!['recommended', 'price_asc', 'price_desc'].includes(sort)) throw new HttpError(400, 'validation_error', 'Invalid sort');
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

  // AI.GenerateAlternatives → Alternatives filters (class diagram)
  const ai = new AI();
  let alternatives = ai.GenerateAlternatives(product, req.user.AllergyList);
  alternatives = Alternatives.FilterByAllergy(alternatives, req.user.AllergyList, ai);   // FR-5.2
  if (filters.includes('cheaper')) alternatives = Alternatives.FilterByPrice(alternatives);   // FR-6.1
  if (filters.includes('organic')) alternatives = Alternatives.FilterByOrganic(alternatives); // FR-6.2
  const all = Alternatives.GetAlternativeDetails(Alternatives.Sort(alternatives, sort, filters.includes('cheaper')));

  res.json({
    count: all.length,
    page,
    hasMore: page * limit < all.length,
    type: product.Type,
    similarTypes: ai.SimilarTypes,
    referencePrice: alternatives[0]?.ReferencePrice ?? product.Price,
    results: all.slice((page - 1) * limit, page * limit),
  });
});

module.exports = router;
