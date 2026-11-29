// Fixed list of product types. Every product in the database has exactly one of these types,
// and the AI must answer with one of them. Alternatives are always the SAME type as the scanned
// product (a face cream → other face creams, never a lip balm).
const PRODUCT_TYPES = {
  cosmetics: [
    'Foundation', 'Concealer', 'Primer', 'Setting Powder', 'Setting Spray', 'Blush', 'Highlighter',
    'Lipstick', 'Lip Gloss', 'Lip Tint', 'Mascara', 'Eyeliner', 'Eyeshadow', 'Brow Gel',
  ],
  skincare: [
    'Moisturizer', 'Cleanser', 'Serum', 'Sunscreen', 'Toner', 'Eye Cream', 'Face Mask', 'Face Oil',
    'Exfoliator', 'Lip Balm', 'Body Lotion', 'Hand Cream',
  ],
};
const ALL_TYPES = [...PRODUCT_TYPES.cosmetics, ...PRODUCT_TYPES.skincare, 'Other'];

const categoryOfType = (type) =>
  PRODUCT_TYPES.cosmetics.includes(type) ? 'cosmetics' : PRODUCT_TYPES.skincare.includes(type) ? 'skincare' : 'other';

// Free text ("Liquid Blush", "Face Cream", "كريم مرطب") → one of the fixed types
const SYNONYMS = [
  [/blush|rouge|cheek/i, 'Blush'],
  [/lip\s*balm|chapstick|مرطب شفا/i, 'Lip Balm'],
  [/lip\s*gloss/i, 'Lip Gloss'],
  [/lip\s*(tint|stain)/i, 'Lip Tint'],
  [/lipstick|lip\s*color|احمر شفا|روج/i, 'Lipstick'],
  [/eye\s*(cream|gel)|under.?eye/i, 'Eye Cream'],
  [/sun\s*(screen|block|cream)|spf|واقي/i, 'Sunscreen'],
  [/cleans|face\s*wash|foam|غسول/i, 'Cleanser'],
  [/serum|ampoule|essence|سيروم/i, 'Serum'],
  [/toner|tonic|mist(?!.*setting)|تونر/i, 'Toner'],
  [/mask|ماسك/i, 'Face Mask'],
  [/face\s*oil|facial\s*oil|زيت/i, 'Face Oil'],
  [/scrub|exfoli|peel|aha|bha/i, 'Exfoliator'],
  [/body\s*(lotion|cream|butter|milk)|لوشن/i, 'Body Lotion'],
  [/hand\s*cream/i, 'Hand Cream'],
  [/moistur|cream|lotion|gel cream|emulsion|balm|baume|كريم|مرطب/i, 'Moisturizer'],
  [/foundation|bb\s*cream|cc\s*cream|skin\s*tint|كريم اساس|فاونديشن/i, 'Foundation'],
  [/conceal|كونسيلر/i, 'Concealer'],
  [/primer|برايمر/i, 'Primer'],
  [/setting\s*spray|fixing/i, 'Setting Spray'],
  [/powder|بودرة/i, 'Setting Powder'],
  [/highlight|illuminat/i, 'Highlighter'],
  [/mascara|ماسكارا/i, 'Mascara'],
  [/liner|kohl|كحل/i, 'Eyeliner'],
  [/shadow|palette|ظلال/i, 'Eyeshadow'],
  [/brow/i, 'Brow Gel'],
];

function normalizeType(text = '') {
  const t = String(text).trim();
  const exact = ALL_TYPES.find((x) => x.toLowerCase() === t.toLowerCase());
  if (exact) return exact;
  // check makeup words like "foundation cream" before the generic "cream"
  const order = [...SYNONYMS].sort((a, b) => (a[1] === 'Moisturizer') - (b[1] === 'Moisturizer'));
  const hit = order.find(([re]) => re.test(t));
  return hit ? hit[1] : 'Other';
}

// Very close product types. Used only when the scanned type has too few safe alternatives
// (e.g. a lip tint → lip glosses and lipsticks). Never mixes face / lips / eyes / body.
const RELATED_GROUPS = [
  ['Lipstick', 'Lip Gloss', 'Lip Tint'],
  ['Foundation', 'Concealer'],
  ['Primer', 'Setting Powder', 'Setting Spray'],
  ['Blush', 'Highlighter'],
  ['Mascara', 'Brow Gel'],
  ['Eyeliner', 'Eyeshadow'],
  ['Moisturizer', 'Face Oil'],
  ['Serum', 'Face Oil'],
  ['Cleanser', 'Exfoliator'],
  ['Toner', 'Serum'],
  ['Body Lotion', 'Hand Cream'],
];
const relatedTypes = (type) => [...new Set(RELATED_GROUPS.filter((g) => g.includes(type)).flat())].filter((t) => t !== type);

module.exports = { PRODUCT_TYPES, ALL_TYPES, categoryOfType, normalizeType, relatedTypes };
