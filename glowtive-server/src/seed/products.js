// Product catalog / dataset: 250 products (fictional brands, realistic INCI ingredients, prices in SAR).
// 40 hand-written products here + 210 more in products-more.js
// The AI matches scanned products against this list, and alternatives come from here.
const W = 'Aqua (Water)';

const base = [
  // ───────── COSMETICS ─────────
  { brand: 'NourishCare', name: 'Blush Hour', type: 'Liquid Blush', variant: 'soft matte', category: 'cosmetics', organic: false, price: 45,
    ingredients: [W, 'Dimethicone', 'Glycerin', 'Methylparaben', 'Propylparaben', 'Mica', 'CI 77491 (Iron Oxides)', 'Parfum'] },
  { brand: 'PureBloom', name: 'Velvet Touch Liquid Blush', type: 'Liquid Blush', variant: 'medium glitter', category: 'cosmetics', organic: false, price: 29,
    ingredients: [W, 'Glycerin', 'Mica', 'Phenoxyethanol', 'CI 15850 (Red 7)', 'Tocopherol'] },
  { brand: 'GreenPetal', name: 'Organic Cheek Tint', type: 'Liquid Blush', variant: 'dewy', category: 'cosmetics', organic: true, price: 38,
    ingredients: ['Aloe Barbadensis Leaf Juice', 'Beta Vulgaris (Beet) Root Extract', 'Glycerin', 'Rosa Damascena Flower Water', 'Tocopherol'] },
  { brand: 'EarthMuse', name: 'Rose Petal Liquid Blush', type: 'Liquid Blush', variant: 'natural finish', category: 'cosmetics', organic: true, price: 34,
    ingredients: ['Rosa Damascena Flower Water', 'Aloe Barbadensis Leaf Juice', 'Glycerin', 'CI 77491 (Iron Oxides)', 'Xanthan Gum'] },
  { brand: 'Lumina', name: 'Soft Glow Blush Stick', type: 'Cream Blush', variant: 'satin', category: 'cosmetics', organic: false, price: 22,
    ingredients: ['Ricinus Communis (Castor) Seed Oil', 'Euphorbia Cerifera (Candelilla) Wax', 'Mica', 'CI 77491 (Iron Oxides)', 'Tocopherol'] },
  { brand: 'Basics', name: 'Everyday Powder Blush', type: 'Powder Blush', variant: 'matte', category: 'cosmetics', organic: false, price: 15,
    ingredients: ['Talc', 'Mica', 'Magnesium Stearate', 'Methylparaben', 'CI 77491 (Iron Oxides)'] },
  { brand: 'Velora', name: 'Silk Powder Blush', type: 'Powder Blush', variant: 'shimmer', category: 'cosmetics', organic: false, price: 49,
    ingredients: ['Mica', 'Talc', 'Zinc Stearate', 'Dimethicone', 'Parfum', 'CI 77891 (Titanium Dioxide)'] },
  { brand: 'GreenPetal', name: 'Mineral Pressed Blush', type: 'Powder Blush', variant: 'matte', category: 'cosmetics', organic: true, price: 42,
    ingredients: ['Mica', 'Zinc Oxide', 'Simmondsia Chinensis (Jojoba) Seed Oil', 'CI 77491 (Iron Oxides)'] },

  { brand: 'Velora', name: 'Velvet Matte Lipstick', type: 'Lipstick', variant: 'rosewood', category: 'cosmetics', organic: false, price: 65,
    ingredients: ['Isododecane', 'Dimethicone', 'Cera Microcristallina', 'Propylparaben', 'Parfum', 'CI 15850'] },
  { brand: 'PureBloom', name: 'Hydra Shine Lipstick', type: 'Lipstick', variant: 'nude pink', category: 'cosmetics', organic: false, price: 39,
    ingredients: ['Ricinus Communis Seed Oil', 'Cera Alba (Beeswax)', 'Shea Butter', 'Tocopherol', 'CI 77491'] },
  { brand: 'EarthMuse', name: 'Organic Tinted Lip Balm', type: 'Lip Tint', variant: 'berry', category: 'cosmetics', organic: true, price: 25,
    ingredients: ['Butyrospermum Parkii (Shea) Butter', 'Cocos Nucifera Oil', 'Cera Alba', 'Beta Vulgaris Root Powder'] },
  { brand: 'Basics', name: 'Long Wear Lip Tint', type: 'Lip Tint', variant: 'cherry', category: 'cosmetics', organic: false, price: 18,
    ingredients: [W, 'Alcohol Denat', 'Glycerin', 'Methylparaben', 'Parfum', 'CI 15985'] },

  { brand: 'Lumina', name: 'Skin Tint Foundation', type: 'Foundation', variant: 'SPF 15 · 30 ml', category: 'cosmetics', organic: false, price: 89,
    ingredients: [W, 'Cyclopentasiloxane', 'Titanium Dioxide', 'Glycerin', 'Phenoxyethanol', 'Parfum'] },
  { brand: 'GreenPetal', name: 'Botanical Serum Foundation', type: 'Foundation', variant: '30 ml', category: 'cosmetics', organic: true, price: 95,
    ingredients: ['Aloe Barbadensis Leaf Juice', 'Squalane', 'Zinc Oxide', 'Glycerin', 'Tocopherol'] },
  { brand: 'Basics', name: 'Full Cover Foundation', type: 'Foundation', variant: '30 ml', category: 'cosmetics', organic: false, price: 45,
    ingredients: [W, 'Dimethicone', 'Talc', 'Propylparaben', 'Methylparaben', 'Parfum'] },
  { brand: 'Velora', name: 'Second Skin Concealer', type: 'Concealer', variant: '6 ml', category: 'cosmetics', organic: false, price: 55,
    ingredients: [W, 'Cyclopentasiloxane', 'Glycerin', 'Phenoxyethanol', 'CI 77891'] },
  { brand: 'PureBloom', name: 'Brightening Concealer', type: 'Concealer', variant: '5 ml', category: 'cosmetics', organic: false, price: 32,
    ingredients: [W, 'Niacinamide', 'Glycerin', 'Ethylhexylglycerin', 'CI 77891'] },

  { brand: 'Lumina', name: 'Volume Boost Mascara', type: 'Mascara', variant: 'black', category: 'cosmetics', organic: false, price: 48,
    ingredients: [W, 'Cera Alba', 'Stearic Acid', 'Methylparaben', 'Propylparaben', 'CI 77499'] },
  { brand: 'EarthMuse', name: 'Natural Lengthening Mascara', type: 'Mascara', variant: 'black', category: 'cosmetics', organic: true, price: 52,
    ingredients: ['Aloe Barbadensis Leaf Juice', 'Copernicia Cerifera (Carnauba) Wax', 'Glycerin', 'CI 77499'] },
  { brand: 'Basics', name: 'Precision Liquid Eyeliner', type: 'Eyeliner', variant: 'black', category: 'cosmetics', organic: false, price: 20,
    ingredients: [W, 'Acrylates Copolymer', 'Butylene Glycol', 'Phenoxyethanol', 'CI 77266'] },
  { brand: 'Velora', name: 'Glow Drops Highlighter', type: 'Highlighter', variant: 'champagne', category: 'cosmetics', organic: false, price: 72,
    ingredients: [W, 'Mica', 'Glycerin', 'Parfum', 'Alcohol Denat', 'CI 77891'] },
  { brand: 'PureBloom', name: 'Soft Focus Setting Powder', type: 'Setting Powder', variant: 'translucent', category: 'cosmetics', organic: false, price: 44,
    ingredients: ['Silica', 'Mica', 'Dimethicone', 'Tocopherol'] },

  // ───────── SKINCARE ─────────
  { brand: 'GreenPetal', name: 'Hydra Calm Moisturizer', type: 'Moisturizer', variant: '50 ml', category: 'skincare', organic: true, price: 55,
    ingredients: ['Aloe Barbadensis Leaf Juice', 'Squalane', 'Niacinamide', 'Ceramide NP', 'Glycerin'] },
  { brand: 'Basics', name: 'Daily Moisture Cream', type: 'Moisturizer', variant: '75 ml', category: 'skincare', organic: false, price: 22,
    ingredients: [W, 'Paraffinum Liquidum', 'Glycerin', 'Methylparaben', 'Parfum'] },
  { brand: 'DermaPure', name: 'Barrier Repair Cream', type: 'Moisturizer', variant: '50 ml', category: 'skincare', organic: false, price: 69,
    ingredients: [W, 'Glycerin', 'Ceramide NP', 'Cholesterol', 'Panthenol', 'Phenoxyethanol'] },
  { brand: 'Lumina', name: 'Glow Gel Cream', type: 'Moisturizer', variant: '50 ml', category: 'skincare', organic: false, price: 79,
    ingredients: [W, 'Glycerin', 'Sodium Hyaluronate', 'Parfum', 'Linalool', 'Limonene'] },

  { brand: 'Basics', name: 'Daily Gentle Cleanser', type: 'Cleanser', variant: '150 ml', category: 'skincare', organic: false, price: 19,
    ingredients: [W, 'Sodium Laureth Sulfate', 'Cocamidopropyl Betaine', 'Parfum', 'Methylparaben'] },
  { brand: 'DermaPure', name: 'Hydrating Cream Cleanser', type: 'Cleanser', variant: '200 ml', category: 'skincare', organic: false, price: 45,
    ingredients: [W, 'Glycerin', 'Ceramide NP', 'Sodium Hyaluronate', 'Phenoxyethanol'] },
  { brand: 'EarthMuse', name: 'Green Tea Foaming Cleanser', type: 'Cleanser', variant: '150 ml', category: 'skincare', organic: true, price: 39,
    ingredients: [W, 'Camellia Sinensis Leaf Extract', 'Decyl Glucoside', 'Glycerin', 'Aloe Barbadensis Leaf Juice'] },

  { brand: 'EarthMuse', name: 'Pure Glow Vitamin C Serum', type: 'Serum', variant: '30 ml', category: 'skincare', organic: true, price: 62,
    ingredients: [W, 'Ascorbic Acid', 'Ferulic Acid', 'Camellia Sinensis Leaf Extract', 'Sodium Hyaluronate'] },
  { brand: 'DermaPure', name: 'Niacinamide 10% Serum', type: 'Serum', variant: '30 ml', category: 'skincare', organic: false, price: 35,
    ingredients: [W, 'Niacinamide', 'Zinc PCA', 'Glycerin', 'Phenoxyethanol'] },
  { brand: 'Velora', name: 'Retinol Night Serum', type: 'Serum', variant: '30 ml', category: 'skincare', organic: false, price: 120,
    ingredients: ['Squalane', 'Retinol', 'Tocopherol', 'Parfum', 'Linalool'] },
  { brand: 'GreenPetal', name: 'Hyaluronic Dew Serum', type: 'Serum', variant: '30 ml', category: 'skincare', organic: true, price: 58,
    ingredients: ['Aloe Barbadensis Leaf Juice', 'Sodium Hyaluronate', 'Panthenol', 'Glycerin'] },

  { brand: 'Lumina', name: 'Invisible Sun Fluid SPF 50', type: 'Sunscreen', variant: '50 ml', category: 'skincare', organic: false, price: 75,
    ingredients: [W, 'Homosalate', 'Ethylhexyl Salicylate', 'Alcohol Denat', 'Parfum'] },
  { brand: 'DermaPure', name: 'Mineral Sunscreen SPF 50', type: 'Sunscreen', variant: '50 ml', category: 'skincare', organic: false, price: 68,
    ingredients: [W, 'Zinc Oxide', 'Titanium Dioxide', 'Glycerin', 'Niacinamide'] },
  { brand: 'EarthMuse', name: 'Organic Sun Shield SPF 30', type: 'Sunscreen', variant: '50 ml', category: 'skincare', organic: true, price: 64,
    ingredients: ['Zinc Oxide', 'Butyrospermum Parkii Butter', 'Simmondsia Chinensis Seed Oil', 'Tocopherol'] },

  { brand: 'PureBloom', name: 'Rose Balance Toner', type: 'Toner', variant: '200 ml', category: 'skincare', organic: false, price: 33,
    ingredients: ['Rosa Damascena Flower Water', 'Alcohol Denat', 'Glycerin', 'Parfum'] },
  { brand: 'GreenPetal', name: 'Calming Cica Toner', type: 'Toner', variant: '200 ml', category: 'skincare', organic: true, price: 41,
    ingredients: ['Centella Asiatica Extract', 'Aloe Barbadensis Leaf Juice', 'Panthenol', 'Glycerin'] },
  { brand: 'DermaPure', name: 'Caffeine Eye Cream', type: 'Eye Cream', variant: '15 ml', category: 'skincare', organic: false, price: 49,
    ingredients: [W, 'Caffeine', 'Glycerin', 'Peptides', 'Phenoxyethanol'] },
  { brand: 'EarthMuse', name: 'Clay Detox Mask', type: 'Face Mask', variant: '75 ml', category: 'skincare', organic: true, price: 36,
    ingredients: ['Kaolin', 'Bentonite', 'Aloe Barbadensis Leaf Juice', 'Tea Tree Leaf Oil'] },
];

// every product gets one of the fixed product types (Liquid Blush → Blush, ...)
const fs = require('fs');
const path = require('path');
const { normalizeType } = require('../services/productTypes');

// REAL products (with real photos) from `npm run fetch-real-products` are used when they exist.
// Otherwise the demo dataset above is used.
const REAL = path.join(__dirname, 'real-products.json');
const dataset = fs.existsSync(REAL)
  ? JSON.parse(fs.readFileSync(REAL, 'utf8'))
  : [...base, ...require('./products-more')];

module.exports = dataset.map((p) => ({ ...p, type: normalizeType(p.type) }));
module.exports.isReal = fs.existsSync(REAL);
