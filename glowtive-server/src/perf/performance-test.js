/*
  Glowtive performance test (report section 7.3)
      npm run perf
  Starts the server inside this script with a temporary database, then measures:
    - response time of every main API request (average, fastest, slowest, 95th percentile)
    - many users at the same time (load test)
    - CPU and memory used by the server
  If OPENAI_API_KEY is in .env, the product scan (AI) is measured too
  (replace src/perf/sample-product.png with a photo of a real product for the most realistic result).
  Results are printed and saved in perf-results.json
*/
require('dotenv').config();
const fs = require('fs');
const os = require('os');
const path = require('path');

const TMP_DB = path.join(os.tmpdir(), `glowtive-perf-${Date.now()}.db`);
process.env.DB_PATH = TMP_DB;
process.env.OTP_DEV_MODE = 'true';
process.env.AUTH_RATE_LIMIT = '100000'; // the test creates many accounts quickly

const { connectDB } = require('../db');
const { seedIfEmpty } = require('../seed/seed');
const app = require('../app');

const PORT = 4099;
const BASE = `http://localhost:${PORT}/api`;
const SAMPLE_IMAGE = path.join(__dirname, 'sample-product.png');

async function call(method, url, body, token) {
  const t0 = performance.now();
  const res = await fetch(BASE + url, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => null);
  return { ms: performance.now() - t0, status: res.status, json };
}

const stats = (arr) => {
  const s = [...arr].sort((a, b) => a - b);
  const avg = s.reduce((a, b) => a + b, 0) / s.length;
  return { avg: +avg.toFixed(1), min: +s[0].toFixed(1), max: +s[s.length - 1].toFixed(1), p95: +s[Math.floor(s.length * 0.95) - 1 || 0].toFixed(1) };
};

async function measure(name, times, fn) {
  const ms = [];
  for (let i = 0; i < times; i++) {
    const r = await fn(i);
    if (r.status >= 400) throw new Error(`${name} failed: ${r.status} ${JSON.stringify(r.json)}`);
    ms.push(r.ms);
  }
  const s = stats(ms);
  console.log(`  ${name.padEnd(38)} avg ${String(s.avg).padStart(7)} ms   min ${String(s.min).padStart(6)}   max ${String(s.max).padStart(7)}   p95 ${String(s.p95).padStart(7)}   (${times}x)`);
  return { name, times, ...s };
}

async function newUser(i) {
  const phone = `05${String(10000000 + Math.floor(Math.random() * 89999999))}`;
  const su = await call('POST', '/auth/signup', { name: 'Perf Tester', phone, password: 'Glow@1234' });
  const v = await call('POST', '/auth/verify-otp', { phone, code: su.json.devCode, purpose: 'signup' });
  return { phone, token: v.json.token, i };
}

async function main() {
  connectDB();
  seedIfEmpty();
  const server = app.listen(PORT);
  await new Promise((r) => server.once('listening', r));
  const cpu0 = process.cpuUsage();
  const t0 = Date.now();
  const mem0 = process.memoryUsage().rss;
  let memPeak = mem0;
  const memTimer = setInterval(() => { memPeak = Math.max(memPeak, process.memoryUsage().rss); }, 50);

  console.log('\n⏱️  Glowtive performance test\n');
  console.log('1) Response time of each request');
  const results = [];
  const u = await newUser(0);
  const product = (await call('GET', '/products/1', null, u.token)).json.product;

  results.push(await measure('Sign up (create account)', 20, async () => {
    const phone = `05${String(10000000 + Math.floor(Math.random() * 89999999))}`;
    return call('POST', '/auth/signup', { name: 'Perf Tester', phone, password: 'Glow@1234' });
  }));
  results.push(await measure('Sign in (check password + send OTP)', 20, async (i) => {
    const x = await newUser(i);
    return call('POST', '/auth/signin', { phone: x.phone, password: 'Glow@1234' });
  }));
  results.push(await measure('Save allergy information', 50, () => call('PUT', '/me/allergies', { allergies: ['Parabens', 'Fragrance'] }, u.token)));
  results.push(await measure('Product analysis (allergy check)', 100, () => call('GET', `/products/${product.id}`, null, u.token)));
  results.push(await measure('Find alternatives', 100, () => call('GET', `/products/${product.id}/alternatives`, null, u.token)));
  results.push(await measure('Filter cheaper + organic', 100, () => call('GET', `/products/${product.id}/alternatives?filter=cheaper,organic`, null, u.token)));
  results.push(await measure('Sort by price + load more (page 2)', 100, () => call('GET', `/products/${product.id}/alternatives?sort=price_asc&page=2`, null, u.token)));

  const aiMode = !!process.env.OPENAI_API_KEY;
  if (fs.existsSync(SAMPLE_IMAGE)) {
    const imageBase64 = fs.readFileSync(SAMPLE_IMAGE).toString('base64');
    const times = aiMode ? 5 : 20;
    results.push(await measure(`Scan product image (${aiMode ? 'real AI' : 'mock AI'})`, times,
      () => call('POST', '/scan', { imageBase64, mimeType: 'image/png', category: 'skincare' }, u.token)));
  }

  console.log('\n2) Load test: many users at the same time');
  const load = [];
  for (const users of [10, 50, 100]) {
    const tokens = await Promise.all(Array.from({ length: Math.min(users, 20) }, (_, i) => newUser(i)));
    const start = performance.now();
    const all = await Promise.all(Array.from({ length: users }, (_, i) =>
      call('GET', `/products/${product.id}/alternatives?filter=cheaper`, null, tokens[i % tokens.length].token)));
    const total = performance.now() - start;
    const s = stats(all.map((r) => r.ms));
    const failed = all.filter((r) => r.status >= 400).length;
    load.push({ users, totalMs: +total.toFixed(0), ...s, failed });
    console.log(`  ${String(users).padStart(3)} users at once → all answered in ${total.toFixed(0)} ms (avg ${s.avg} ms, slowest ${s.max} ms, errors: ${failed})`);
  }

  clearInterval(memTimer);
  const cpu = process.cpuUsage(cpu0);
  const seconds = (Date.now() - t0) / 1000;
  const resources = {
    durationSeconds: +seconds.toFixed(1),
    cpuPercent: +(((cpu.user + cpu.system) / 1e6 / seconds) * 100).toFixed(1),
    memoryStartMB: +(mem0 / 1048576).toFixed(1),
    memoryPeakMB: +(memPeak / 1048576).toFixed(1),
    cpuCores: os.cpus().length,
    machine: `${os.type()} ${os.arch()}, Node ${process.version}`,
  };
  console.log('\n3) Server resources during the test');
  console.log(`  CPU used: ${resources.cpuPercent}% of one core   memory: ${resources.memoryStartMB} MB → peak ${resources.memoryPeakMB} MB   (${resources.durationSeconds}s)`);

  const out = { date: new Date().toISOString(), aiMode, results, load, resources };
  fs.writeFileSync(path.join(process.cwd(), 'perf-results.json'), JSON.stringify(out, null, 2));
  console.log('\n✅ Saved → perf-results.json\n');
  server.close();
  for (const f of [TMP_DB, `${TMP_DB}-wal`, `${TMP_DB}-shm`]) fs.rmSync(f, { force: true });
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
