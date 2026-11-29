/*
  Builds the product dataset from REAL products with their REAL photos and ingredient lists.
  Source: Open Beauty Facts (https://openbeautyfacts.org) — free, open database of cosmetics.
  Photos & data © Open Beauty Facts contributors, license CC BY-SA.

  Run once on a computer with internet (takes about 10–12 minutes):
      npm run fetch-real-products
  Result:
      src/seed/real-products.json          the 350 products (brand, name, type, ingredients, price, image)
      public/product-images/real/*.jpg      the real product photos
  Then start the server (npm run dev): the database switches to the real products automatically.

  Prices are not in Open Beauty Facts → if OPENAI_API_KEY is set the AI estimates the usual SAR price,
  otherwise a typical price for the product type is used.
*/
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { PRODUCT_TYPES, normalizeType, categoryOfType } = require('../services/productTypes');

const TOTAL = 350;
const OUT_JSON = path.join(__dirname, 'real-products.json');
const IMG_DIR = path.join(__dirname, '..', '..', 'public', 'product-images', 'real');
const BASE = 'https://world.openbeautyfacts.org';
const UA = 'Glowtive/1.0 (graduation project; contact: glowtive-app)';
const FIELDS = 'code,product_name,product_name_en,brands,image_front_url,image_url,ingredients_text_en,ingredients_text,labels_tags,categories_tags,lang';

// where to look for every product type: Open Beauty Facts categories + search words
const SOURCES = {
  Foundation: { tags: ['en:foundations'], terms: ['foundation'] },
  Concealer: { tags: ['en:concealers'], terms: ['concealer'] },
  Primer: { tags: ['en:primers', 'en:make-up-primers'], terms: ['primer'] },
  'Setting Powder': { tags: ['en:face-powders', 'en:powders'], terms: ['setting powder', 'face powder'] },
  'Setting Spray': { tags: ['en:setting-sprays', 'en:fixing-sprays'], terms: ['setting spray', 'fixing spray', 'makeup fixer'] },
  Blush: { tags: ['en:blushes'], terms: ['blush'] },
  Highlighter: { tags: ['en:highlighters'], terms: ['highlighter'] },
  Lipstick: { tags: ['en:lipsticks'], terms: ['lipstick'] },
  'Lip Gloss': { tags: ['en:lip-glosses'], terms: ['lip gloss'] },
  'Lip Tint': { tags: ['en:lip-tints', 'en:lip-stains'], terms: ['lip tint', 'lip stain', 'tinted lip'] },
  Mascara: { tags: ['en:mascaras'], terms: ['mascara'] },
  Eyeliner: { tags: ['en:eyeliners', 'en:eye-pencils'], terms: ['eyeliner', 'kohl'] },
  Eyeshadow: { tags: ['en:eyeshadows'], terms: ['eyeshadow', 'eye shadow'] },
  'Brow Gel': { tags: ['en:eyebrow-products'], terms: ['brow gel', 'eyebrow'] },
  Moisturizer: { tags: ['en:face-creams', 'en:moisturizers', 'en:day-creams'], terms: ['moisturizer', 'moisturising cream'] },
  Cleanser: { tags: ['en:facial-cleansers', 'en:face-cleansers'], terms: ['cleanser', 'face wash'] },
  Serum: { tags: ['en:serums', 'en:face-serums'], terms: ['serum'] },
  Sunscreen: { tags: ['en:sunscreens', 'en:sun-protection'], terms: ['sunscreen', 'spf 50'] },
  Toner: { tags: ['en:toners', 'en:facial-toners'], terms: ['toner'] },
  'Eye Cream': { tags: ['en:eye-creams', 'en:eye-contour-care'], terms: ['eye cream'] },
  'Face Mask': { tags: ['en:face-masks', 'en:masks'], terms: ['face mask', 'sheet mask'] },
  'Face Oil': { tags: ['en:face-oils', 'en:facial-oils'], terms: ['face oil', 'facial oil', 'rosehip oil'] },
  Exfoliator: { tags: ['en:scrubs', 'en:exfoliants', 'en:face-scrubs'], terms: ['scrub', 'exfoliant'] },
  'Lip Balm': { tags: ['en:lip-balms'], terms: ['lip balm'] },
  'Body Lotion': { tags: ['en:body-lotions', 'en:body-milks', 'en:body-creams'], terms: ['body lotion'] },
  'Hand Cream': { tags: ['en:hand-creams'], terms: ['hand cream'] },
};

// typical price range (SAR) when the AI is not available
const PRICE_RANGE = {
  Foundation: [45, 190], Concealer: [35, 140], Primer: [40, 160], 'Setting Powder': [35, 170], 'Setting Spray': [35, 140],
  Blush: [30, 150], Highlighter: [35, 160], Lipstick: [30, 150], 'Lip Gloss': [25, 120], 'Lip Tint': [25, 100],
  Mascara: [30, 130], Eyeliner: [20, 100], Eyeshadow: [30, 220], 'Brow Gel': [25, 110],
  Moisturizer: [35, 220], Cleanser: [25, 120], Serum: [40, 260], Sunscreen: [40, 150], Toner: [30, 140], 'Eye Cream': [45, 230],
  'Face Mask': [15, 150], 'Face Oil': [45, 220], Exfoliator: [30, 140], 'Lip Balm': [10, 60], 'Body Lotion': [20, 90], 'Hand Cream': [15, 80],
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

async function getJson(url, tries = 3) {
  for (let i = 1; i <= tries; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(40000) });
      if (res.status === 429) { console.log('   …server busy, waiting 60s'); await sleep(60000); continue; }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (e) {
      if (i === tries) { console.log(`   ⚠️  ${e.message} (${url.slice(0, 90)}…)`); return null; }
      await sleep(5000 * i);
    }
  }
  return null;
}

// Open Beauty Facts allows ~10 searches per minute → wait between searches
let lastSearch = 0;
async function search(url) {
  const wait = 6500 - (Date.now() - lastSearch);
  if (wait > 0) await sleep(wait);
  lastSearch = Date.now();
  const data = await getJson(url);
  return data?.products || [];
}
const byTag = (tag) => search(`${BASE}/api/v2/search?categories_tags=${encodeURIComponent(tag)}&fields=${FIELDS}&page_size=100&sort_by=unique_scans_n`);
const byTerm = (term) => search(`${BASE}/cgi/search.pl?search_terms=${encodeURIComponent(term)}&search_simple=1&action=process&json=1&page_size=100&sort_by=unique_scans_n&fields=${FIELDS}`);

// ---------- cleaning ----------
const isLatin = (s) => s && [...s].filter((c) => c.charCodeAt(0) < 0x250).length / s.length > 0.95;
const titleCase = (s) => (s === s.toUpperCase() ? s.toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase()) : s);
const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();

function splitIngredients(text) {
  let t = clean(text).replace(/^(ingr[eé]dients?|ingrediënten|inci)\s*[:\-]\s*/i, '').replace(/\[.*?\]/g, '');
  t = t.replace(/\b(may contain|peut contenir|\+\/-).*$/i, '');
  const out = []; let depth = 0; let cur = '';
  for (const ch of t) {
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if ((ch === ',' || ch === ';' || ch === '•') && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur);
  return [...new Set(out
    .map((x) => titleCase(clean(x).replace(/^[*.\-\s]+|[*.\s]+$/g, '')))
    .filter((x) => x.length >= 2 && x.length <= 70 && /[a-z]/i.test(x)))];
}

function toCandidate(p, type, fromTag) {
  const brand = clean((p.brands || '').split(',')[0]);
  let name = clean(p.product_name_en || p.product_name);
  if (!brand || !name || !p.image_front_url && !p.image_url) return null;
  if (!isLatin(brand) || !isLatin(name)) return null;
  if (name.toLowerCase().startsWith(brand.toLowerCase())) name = clean(name.slice(brand.length)) || name;
  const text = p.ingredients_text_en || p.ingredients_text;
  if (!text || !isLatin(text)) return null;
  const ingredients = splitIngredients(text);
  if (ingredients.length < 4 || ingredients.length > 80) return null;

  // relevance: the product name must be this type (from a category search the name may also be neutral)
  const nameType = normalizeType(name);
  if (nameType !== type && !(fromTag && nameType === 'Other')) return null;

  const labels = (p.labels_tags || []).join(' ');
  return {
    code: String(p.code || hash(brand + name)),
    brand: titleCase(brand),
    name: name.length > 60 ? `${name.slice(0, 57)}…` : name,
    type,
    category: categoryOfType(type),
    organic: /organic|bio\b|-bio|ecocert|cosmos|natrue|usda/i.test(labels),
    ingredients,
    imageSource: p.image_front_url || p.image_url,
  };
}

// ---------- prices ----------
async function estimatePrices(products) {
  const key = process.env.OPENAI_API_KEY;
  if (key) {
    try {
      const OpenAI = require('openai');
      const client = new OpenAI({ apiKey: key });
      for (let i = 0; i < products.length; i += 50) {
        const chunk = products.slice(i, i + 50);
        const list = chunk.map((p, j) => `${j}. ${p.brand} ${p.name} (${p.type})`).join('\n');
        const r = await client.chat.completions.create({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          temperature: 0,
          response_format: { type: 'json_schema', json_schema: { name: 'prices', strict: true, schema: {
            type: 'object', additionalProperties: false, required: ['prices'],
            properties: { prices: { type: 'array', items: { type: 'number' } } },
          } } },
          messages: [
            { role: 'system', content: 'Give the typical retail price in Saudi Riyal (SAR) of each cosmetic product, as whole numbers, in the same order. If unsure, estimate from similar products of the brand.' },
            { role: 'user', content: list },
          ],
        });
        const prices = JSON.parse(r.choices[0].message.content).prices || [];
        chunk.forEach((p, j) => { if (prices[j] > 0) p.price = Math.round(prices[j]); });
        console.log(`   💰 prices ${Math.min(i + 50, products.length)}/${products.length}`);
      }
    } catch (e) {
      console.log(`   ⚠️  AI prices not available (${e.message}), using typical prices`);
    }
  }
  for (const p of products) {
    if (p.price > 0) continue;
    const [lo, hi] = PRICE_RANGE[p.type] || [30, 150];
    p.price = lo + (hash(p.brand + p.name) % (hi - lo + 1));
  }
}

async function download(url, file) {
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 2000) throw new Error('image too small');
      fs.writeFileSync(file, buf);
      return true;
    } catch { await sleep(2000); }
  }
  return false;
}

async function main() {
  const types = [...PRODUCT_TYPES.cosmetics, ...PRODUCT_TYPES.skincare];
  console.log(`🔎 Searching Open Beauty Facts for ${types.length} product types (about 10–12 minutes)…`);
  const pools = {};
  const seen = new Set();
  for (const type of types) {
    const pool = [];
    const add = (list, fromTag) => {
      for (const p of list) {
        const c = toCandidate(p, type, fromTag);
        const k = c && `${c.brand} ${c.name}`.toLowerCase();
        if (c && !seen.has(k)) { seen.add(k); pool.push(c); }
      }
    };
    for (const tag of SOURCES[type].tags) { if (pool.length >= 28) break; add(await byTag(tag), true); }
    for (const term of SOURCES[type].terms) { if (pool.length >= 28) break; add(await byTerm(term), false); }
    // organic first so every type has organic options, then the rest
    pools[type] = [...pool.filter((p) => p.organic), ...pool.filter((p) => !p.organic)];
    console.log(`   ${type.padEnd(15)} ${pool.length} real products found`);
  }

  // download photos, then choose exactly 250 spread over the types
  fs.mkdirSync(IMG_DIR, { recursive: true });
  console.log('🖼️  Downloading product photos…');
  const ready = {};
  for (const type of types) {
    ready[type] = [];
    for (const c of pools[type].slice(0, 28)) {
      const file = `${c.code.replace(/[^0-9a-z]/gi, '')}.jpg`;
      const ok = fs.existsSync(path.join(IMG_DIR, file)) || await download(c.imageSource, path.join(IMG_DIR, file));
      if (ok) ready[type].push({ ...c, image: `real/${file}` });
    }
  }

  const chosen = [];
  const base = Math.floor(TOTAL / types.length);
  for (const type of types) chosen.push(...ready[type].splice(0, base));
  // fill up to 250 with the types that have more products
  while (chosen.length < TOTAL && types.some((t) => ready[t].length)) {
    for (const t of types) { if (chosen.length < TOTAL && ready[t].length) chosen.push(ready[t].shift()); }
  }

  console.log('💰 Estimating prices…');
  await estimatePrices(chosen);

  const out = chosen.map(({ imageSource, code, ...p }) => ({ ...p, barcode: code, variant: '' }));
  fs.writeFileSync(OUT_JSON, JSON.stringify(out, null, 1));
  const perType = types.map((t) => `${t}: ${out.filter((p) => p.type === t).length}`).join(' · ');
  console.log(`\n✅ ${out.length} real products saved → src/seed/real-products.json`);
  console.log(`   ${perType}`);
  if (out.length < TOTAL) console.log(`⚠️  Only ${out.length} products found with photo + ingredients (run again later to try for more).`);
  console.log('Now start the server: npm run dev');
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { splitIngredients, toCandidate };
