const OpenAI = require('openai');
const config = require('../config');
const { ALL_TYPES, normalizeType, categoryOfType } = require('./productTypes');

const client = config.openaiKey ? new OpenAI({ apiKey: config.openaiKey }) : null;
if (!client) console.warn('⚠️  OPENAI_API_KEY is empty — AI runs in MOCK mode.');

// JSON shape the model must return (OpenAI Structured Outputs)
const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['is_product', 'reason', 'matched_product_id', 'brand', 'name', 'type', 'variant', 'category', 'organic', 'ingredients', 'ingredients_source', 'estimated_price_sar'],
  properties: {
    is_product: { type: 'boolean', description: 'true if a beauty / personal-care product is visible anywhere in the photo' },
    reason: { type: 'string', description: 'one short sentence explaining the decision' },
    matched_product_id: { type: ['string', 'null'], description: 'id from the catalog if it is the same product, otherwise null' },
    brand: { type: 'string' },
    name: { type: 'string' },
    type: { type: 'string', enum: ALL_TYPES, description: 'the product type, chosen from the list' },
    variant: { type: 'string', description: 'finish / size / shade if visible, else ""' },
    category: { type: 'string', enum: ['cosmetics', 'skincare', 'other'] },
    organic: { type: 'boolean' },
    ingredients: { type: 'array', items: { type: 'string' }, description: 'INCI ingredient list' },
    ingredients_source: { type: 'string', enum: ['label', 'knowledge', 'unknown'] },
    estimated_price_sar: { type: ['number', 'null'] },
  },
};

const SYSTEM_PROMPT = `You are the product-recognition engine of "Glowtive", a cosmetics & skincare app.
Decide if the user's photo shows a beauty or personal-care product (makeup, skincare, haircare, body care, sunscreen, lip care...).
Be generous: is_product=true whenever such a product is visible ANYWHERE in the photo, even when:
- the photo is of a phone/computer screen, an online store, a website or a printed picture,
- the product is partly cut off, blurry, dark, at an angle, or the label is in Arabic or another language,
- only the tube, jar, box or bottle is visible.
is_product=false ONLY when there is clearly no such product (furniture, food, keyboard, people only, random objects).
If it is a product:
- brand, name: read them from the packaging (or the screen).
- type: choose the closest type from the list. Face creams / moisturising creams / body-face creams → "Moisturizer". Lip balm only for lip care sticks.
- category: makeup → "cosmetics", skin/body care → "skincare".
- If the product is in the CATALOG below (same brand and product), return its id in matched_product_id.
- ingredients: copy them from the label if visible (ingredients_source="label"); otherwise ALWAYS give the full INCI list you know for this exact product (ingredients_source="knowledge"). Most products photographed from the front do not show the ingredients, so use your knowledge. Return [] with "unknown" only for a completely unknown brand.
- estimated_price_sar: typical retail price in Saudi Riyal (estimate from the usual price in other currencies if needed). Use null only for a completely unknown product.
Never invent a brand that is not visible or known.`;

async function ask(model, buffer, mime, catalogText, extraUserText = '') {
  const completion = await client.chat.completions.create({
    model,
    temperature: 0,
    response_format: { type: 'json_schema', json_schema: { name: 'product_recognition', strict: true, schema: SCHEMA } },
    messages: [
      { role: 'system', content: `${SYSTEM_PROMPT}\n\nCATALOG (id | brand | name | type):\n${catalogText}` },
      {
        role: 'user',
        content: [
          { type: 'text', text: `Identify this product.${extraUserText}` },
          { type: 'image_url', image_url: { url: `data:${mime};base64,${buffer.toString('base64')}`, detail: 'high' } },
        ],
      },
    ],
  });
  const msg = completion.choices[0].message;
  if (msg.refusal) return { is_product: false, reason: `refused: ${msg.refusal}` };
  return JSON.parse(msg.content);
}

/**
 * Recognize the product in a photo.
 * 1) ask the main model;  2) if it says "not a product", ask once more (stronger model, second look)
 *    so a real product is not rejected by mistake.
 */
async function recognizeProduct(buffer, mime, catalog, chosenCategory) {
  if (!client) return mockRecognize(catalog, chosenCategory);
  const catalogText = catalog.map((p) => `${p.id} | ${p.brand} | ${p.name} | ${p.type}`).join('\n');

  let result = await ask(config.openaiModel, buffer, mime, catalogText);
  console.log(`🤖 AI (${config.openaiModel}): is_product=${result.is_product} · ${result.brand || '-'} ${result.name || ''} · ${result.type || ''} · ${result.reason}`);

  if (!result.is_product) {
    const second = await ask(config.openaiFallbackModel, buffer, mime, catalogText,
      ' Look carefully: if ANY cosmetic or skincare product (tube, jar, bottle, box, even on a screen) is visible, it IS a product.');
    console.log(`🤖 AI second look (${config.openaiFallbackModel}): is_product=${second.is_product} · ${second.brand || '-'} ${second.name || ''} · ${second.reason}`);
    if (second.is_product) result = second;
  }

  if (result.is_product) {
    result.type = normalizeType(result.type || result.name);
    if (result.category === 'other' || !result.category) result.category = categoryOfType(result.type);
  }
  return result;
}

// JSON shape for the "details" request (ingredients + price of a product we already know by name)
const DETAILS_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['brand', 'ingredients', 'estimated_price_sar'],
  properties: {
    brand: { type: ['string', 'null'], description: 'the brand that makes this product, or null if unknown' },
    ingredients: { type: 'array', items: { type: 'string' }, description: 'full INCI ingredient list, in label order' },
    estimated_price_sar: { type: ['number', 'null'] },
  },
};

/**
 * The photo usually shows the FRONT of the product (no ingredients list).
 * If the first answer has no ingredients or no price, ask the stronger model by brand + name.
 */
async function productDetails({ brand, name, type }) {
  if (!client) return null;
  try {
    const completion = await client.chat.completions.create({
      model: config.openaiFallbackModel,
      temperature: 0,
      response_format: { type: 'json_schema', json_schema: { name: 'product_details', strict: true, schema: DETAILS_SCHEMA } },
      messages: [
        { role: 'system', content: 'You are a cosmetics & skincare ingredients expert. Give the brand that makes the product (if the brand is missing or \"Unknown\", find it from the product name), the official INCI ingredient list of the product (in label order) and its typical retail price in Saudi Riyal (SAR). Always estimate a price. If you know the product line but not the exact variant, give the list of the closest variant. Return [] / null only if the brand is completely unknown.' },
        { role: 'user', content: `Product: ${brand} ${name} (${type})` },
      ],
    });
    const out = JSON.parse(completion.choices[0].message.content || '{}');
    console.log(`🤖 AI details (${config.openaiFallbackModel}): ${brand} ${name} → ${out.ingredients?.length || 0} ingredients, price ${out.estimated_price_sar ?? '-'} SAR`);
    return out;
  } catch (e) {
    console.error('AI details error:', e.message);
    return null;
  }
}

// ---- MOCK (no API key): returns a random dataset product (no real recognition) ----
function mockRecognize(catalog, chosenCategory) {
  console.warn('⚠️  MOCK mode: no OPENAI_API_KEY in .env, returning a random product');
  const pool = chosenCategory ? catalog.filter((p) => categoryOfType(p.type) === chosenCategory) : catalog;
  if (!pool.length) return { is_product: false, reason: 'Mock mode: dataset is empty.' };
  const p = pool[Math.floor(Math.random() * pool.length)];
  return { is_product: true, reason: 'Mock mode', matched_product_id: String(p.id), ingredients_source: 'knowledge' };
}

module.exports = { recognizeProduct, isMock: !client, productDetails };
