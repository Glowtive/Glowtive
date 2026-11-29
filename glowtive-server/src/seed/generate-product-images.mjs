// Generates one packshot image (PNG) for every product in the dataset → public/product-images/<key>.png
// The images are already included in the project, run this only if you change the dataset:
//   npm i -D playwright && npx playwright install chromium && node src/seed/generate-product-images.mjs
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const products = require('./products.js');
const { imageFileOf } = require('./images.js');
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'public', 'product-images');
mkdirSync(OUT, { recursive: true });

// ---------- colors ----------
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const PACK = ['#F6D5DC', '#E9DDF7', '#D9E8F6', '#FBE7D3', '#DDF1E7', '#F3F0EA', '#2E2A3B', '#C9B8E8', '#F7C9B6', '#BFD8D2', '#1F3B4D', '#E8C4C4'];
const ORGANIC = ['#DCEBD3', '#C7DDB5', '#EFE6D2', '#D6E4CF'];
const SHADES = ['#B4233C', '#D9576B', '#E78F8E', '#C46A5A', '#8E2C48', '#F0A8A0', '#A8574E', '#E4B49B', '#D8A07F', '#9B6247'];
const dark = (hex) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) < 110; };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// split a name into max 2 short lines
function lines(text, max = 14) {
  const words = text.split(' '); const out = [''];
  for (const w of words) {
    const cur = out[out.length - 1];
    if ((cur + ' ' + w).trim().length > max && cur && out.length < 3) out.push(w);
    else out[out.length - 1] = (cur + ' ' + w).trim();
  }
  return out.slice(0, 3);
}

// label text centered at (cx, y)
function label(p, cx, y, w, ink, size = 1) {
  const b = Math.min(22, (w / Math.max(p.brand.length, 5)) * 1.3) * size;
  const n = 12.5 * size;
  const ls = lines(p.name, Math.max(8, Math.round(w / (n * 0.58))));
  let t = `<text x="${cx}" y="${y}" font-size="${b}" font-weight="800" letter-spacing="1.5" fill="${ink}" text-anchor="middle">${esc(p.brand.toUpperCase())}</text>`;
  ls.forEach((l, i) => { t += `<text x="${cx}" y="${y + b * 0.4 + 6 + (i + 1) * n * 1.25}" font-size="${n}" fill="${ink}" opacity=".85" text-anchor="middle">${esc(l)}</text>`; });
  t += `<text x="${cx}" y="${y + b * 0.4 + 14 + (ls.length + 1) * n * 1.25}" font-size="${9 * size}" letter-spacing="2" fill="${ink}" opacity=".6" text-anchor="middle">${esc(p.type.toUpperCase())}</text>`;
  if (p.organic) t += `<g transform="translate(${cx - 30} ${y - b - 26})"><rect width="60" height="17" rx="8.5" fill="#3E7B3A"/><text x="30" y="12.3" font-size="9" font-weight="700" letter-spacing="1" fill="#fff" text-anchor="middle">ORGANIC</text></g>`;
  return t;
}
const shine = (x, y, h) => `<rect x="${x}" y="${y}" width="7" height="${h}" rx="3.5" fill="#fff" opacity=".35"/>`;

// ---------- packaging shapes (400 x 400) ----------
const SHAPES = {
  tube: (p, c, ink) => `
    <path d="M128 52 h144 l-6 238 q-2 14 -16 14 h-100 q-14 0 -16 -14 z" fill="${c}"/>
    <rect x="122" y="40" width="156" height="16" rx="3" fill="${c}" opacity=".85"/>
    <line x1="130" y1="48" x2="270" y2="48" stroke="#000" opacity=".08" stroke-width="2" stroke-dasharray="3 3"/>
    <rect x="160" y="304" width="80" height="50" rx="8" fill="${p.accent}"/>
    ${shine(140, 70, 200)}${label(p, 200, 150, 120, ink)}`,
  jar: (p, c, ink) => `
    <rect x="95" y="120" width="210" height="44" rx="10" fill="${p.accent}"/>
    <rect x="88" y="160" width="224" height="170" rx="26" fill="${c}"/>
    ${shine(104, 180, 120)}${label(p, 200, 228, 170, ink)}`,
  dropper: (p, c, ink) => `
    <path d="M186 40 q14 -14 28 0 v40 h-28 z" fill="#2B2B2B"/>
    <rect x="174" y="78" width="52" height="40" rx="6" fill="${p.accent}"/>
    <rect x="132" y="116" width="136" height="232" rx="22" fill="${c}"/>
    ${shine(146, 132, 190)}${label(p, 200, 206, 110, ink)}`,
  pump: (p, c, ink) => `
    <path d="M196 40 h48 v12 h-36 v28 h-12 z" fill="${p.accent}"/>
    <rect x="178" y="78" width="44" height="34" rx="5" fill="${p.accent}"/>
    <rect x="130" y="110" width="140" height="240" rx="28" fill="${c}"/>
    ${shine(146, 128, 196)}${label(p, 200, 204, 115, ink)}`,
  spray: (p, c, ink) => `
    <rect x="182" y="40" width="36" height="26" rx="6" fill="${p.accent}"/>
    <rect x="172" y="64" width="56" height="36" rx="6" fill="#DDD"/>
    <rect x="140" y="98" width="120" height="252" rx="20" fill="${c}"/>
    ${shine(154, 116, 210)}${label(p, 200, 200, 100, ink)}`,
  wand: (p, c, ink) => `
    <rect x="168" y="36" width="64" height="120" rx="12" fill="${p.accent}"/>
    <rect x="160" y="150" width="80" height="10" rx="3" fill="#000" opacity=".15"/>
    <rect x="164" y="158" width="72" height="196" rx="16" fill="${c}"/>
    ${shine(174, 170, 160)}${label(p, 200, 220, 66, ink, 0.8)}`,
  lipstick: (p, c, ink) => `
    <path d="M176 120 v-46 q0 -28 24 -40 q24 6 24 30 v56 z" fill="${p.shade}"/>
    <rect x="166" y="116" width="68" height="60" rx="5" fill="#D8C08A"/>
    <rect x="152" y="172" width="96" height="180" rx="10" fill="${c}"/>
    ${shine(162, 186, 150)}${label(p, 200, 236, 86, ink, 0.85)}`,
  compact: (p, c, ink) => `
    <ellipse cx="200" cy="120" rx="128" ry="72" fill="${c}" opacity=".75"/>
    <ellipse cx="200" cy="120" rx="110" ry="58" fill="#fff" opacity=".35"/>
    <ellipse cx="200" cy="262" rx="140" ry="82" fill="${c}"/>
    <ellipse cx="200" cy="252" rx="112" ry="60" fill="${p.shade}"/>
    <ellipse cx="170" cy="238" rx="40" ry="14" fill="#fff" opacity=".25"/>
    <text x="200" y="128" font-size="20" font-weight="800" letter-spacing="2" fill="${ink}" text-anchor="middle">${esc(p.brand.toUpperCase())}</text>
    <text x="200" y="368" font-size="13" fill="#333" text-anchor="middle">${esc(p.name)}</text>
    ${p.organic ? '<g transform="translate(170 72)"><rect width="60" height="17" rx="8.5" fill="#3E7B3A"/><text x="30" y="12.3" font-size="9" font-weight="700" letter-spacing="1" fill="#fff" text-anchor="middle">ORGANIC</text></g>' : ''}`,
  pencil: (p, c, ink) => `
    <g transform="rotate(-35 200 200)">
      <rect x="70" y="182" width="230" height="36" rx="6" fill="${c}"/>
      <path d="M300 182 l50 18 l-50 18 z" fill="#E6CFA8"/><path d="M336 195 l14 5 l-14 5 z" fill="${p.shade === '#fff' ? '#222' : '#222'}"/>
      <rect x="50" y="182" width="26" height="36" rx="5" fill="${p.accent}"/>
      <text x="185" y="205" font-size="13" font-weight="800" letter-spacing="1.5" fill="${ink}" text-anchor="middle">${esc(p.brand.toUpperCase())}</text>
    </g>
    <text x="200" y="350" font-size="14" fill="#333" text-anchor="middle">${esc(p.name)}</text>`,
  stick: (p, c, ink) => `
    <rect x="170" y="44" width="60" height="70" rx="10" fill="${p.accent}"/>
    <rect x="164" y="110" width="72" height="240" rx="12" fill="${c}"/>
    ${shine(174, 124, 200)}${label(p, 200, 196, 66, ink, 0.8)}`,
  bottle: (p, c, ink) => `
    <rect x="166" y="40" width="68" height="62" rx="8" fill="${p.accent}"/>
    <rect x="124" y="100" width="152" height="250" rx="18" fill="${c}"/>
    ${shine(138, 118, 210)}${label(p, 200, 200, 125, ink)}`,
};

const SHAPE_OF = {
  Foundation: 'pump', Concealer: 'wand', Primer: 'tube', 'Setting Powder': 'compact', 'Setting Spray': 'spray',
  Blush: 'compact', Highlighter: 'compact', Lipstick: 'lipstick', 'Lip Gloss': 'wand', 'Lip Tint': 'wand',
  Mascara: 'wand', Eyeliner: 'pencil', Eyeshadow: 'compact', 'Brow Gel': 'wand',
  Moisturizer: 'jar', Cleanser: 'tube', Serum: 'dropper', Sunscreen: 'tube', Toner: 'bottle', 'Eye Cream': 'jar',
  'Face Mask': 'jar', 'Face Oil': 'dropper', Exfoliator: 'tube', 'Lip Balm': 'stick', 'Body Lotion': 'pump', 'Hand Cream': 'tube',
};

function svg(p) {
  const h = hash(p.brand + p.name);
  const c = p.organic ? ORGANIC[h % ORGANIC.length] : PACK[h % PACK.length];
  const ink = dark(c) ? '#FFFFFF' : '#2A2433';
  const shade = SHADES[(h >>> 4) % SHADES.length];
  const accent = p.organic ? '#8A6A45' : ['#2B2B2B', '#D8C08A', '#FFFFFF', '#B9B9C3'][(h >>> 8) % 4];
  const bg = p.organic ? ['#F3F7EE', '#E4EEDB'] : [['#FBF7FF', '#ECE6F8'], ['#FFF8F5', '#F6E6E1'], ['#F6FAFD', '#E3EDF5']][(h >>> 2) % 3];
  const q = { ...p, shade, accent };
  const shape = (SHAPES[SHAPE_OF[p.type]] || SHAPES.bottle)(q, c, ink);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400" font-family="Helvetica, Arial, sans-serif">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient></defs>
    <rect width="400" height="400" fill="url(#g)"/>
    <ellipse cx="200" cy="362" rx="120" ry="12" fill="#000" opacity=".07"/>
    ${shape}</svg>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 400, height: 400 } });
for (const p of products) {
  await page.setContent(`<html><body style="margin:0">${svg(p)}</body></html>`);
  await page.locator('svg').screenshot({ path: path.join(OUT, imageFileOf(p)) });
}
await browser.close();
console.log(`🖼️  ${products.length} product images → ${OUT}`);
