import fs from 'node:fs';
import path from 'node:path';
import { SEED_PINS } from './server/seed-data.js';

const OUT = path.resolve('public/seed');
fs.mkdirSync(OUT, { recursive: true });

const attribution = [];

async function openverseQuery(q) {
  const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&license_type=commercial,modification&page_size=5&mature=false`;
  const res = await fetch(url, { headers: { 'User-Agent': 'Pinora-Seed-Script (https://localhost; contact pinora@example.com)' } });
  if (!res.ok) throw new Error('openverse ' + res.status);
  const json = await res.json();
  return json.results || [];
}

async function downloadImage(url, dest) {
  const res = await fetch(url, { headers: { 'User-Agent': 'Pinora-Seed-Script' }, redirect: 'follow' });
  if (!res.ok) throw new Error('download ' + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 1000) throw new Error('too small');
  // sniff jpeg/png/webp
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8;
  const isPng = buf[0] === 0x89 && buf[1] === 0x50;
  const isWebp = buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
  if (!isJpeg && !isPng && !isWebp) throw new Error('not an image');
  fs.writeFileSync(dest, buf);
  return buf.length;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let ok = 0; let fail = 0;
for (const pin of SEED_PINS) {
  const dest = path.join(OUT, pin.id + '.jpg');
  if (fs.existsSync(dest)) { ok++; continue; }
  let saved = false;
  try {
    const results = await openverseQuery(pin.picQuery);
    for (const r of results) {
      try {
        await downloadImage(r.url, dest);
        attribution.push({ id: pin.id, query: pin.picQuery, title: r.title || '', creator: r.creator || '', source: r.source || '', license: r.license || '', license_url: r.license_url || '', source_url: r.foreign_landing_url || r.url, attribution: r.attribution || '', provider: 'openverse' });
        saved = true; break;
      } catch { /* try next result */ }
    }
  } catch (e) { /* fall through to picsum */ }
  if (!saved) {
    try {
      const w = 800; const h = 1000;
      await downloadImage(`https://picsum.photos/seed/${encodeURIComponent(pin.id)}/${w}/${h}`, dest);
      attribution.push({ id: pin.id, query: pin.picQuery, title: '', creator: '', source: 'picsum.photos (Unsplash-licensed)', license: 'unsplash', source_url: `https://picsum.photos/seed/${pin.id}/${w}/${h}`, attribution: 'Photo via Lorem Picsum (Unsplash License)', provider: 'picsum' });
      saved = true;
    } catch { /* */ }
  }
  if (saved) ok++; else { fail++; console.log('FAILED', pin.id); }
  await sleep(400); // polite
}

const attrMd = [
  '# Sample image attribution',
  '',
  'Pinora sample content images. **Not Pinterest content.** Fetched once from openly-licensed sources; no copyrighted assets copied.',
  '',
  'Primary source: **Openverse** (https://openverse.org) aggregating Creative Commons / public-domain images, filtered to `commercial,modification`. Fallback: **Lorem Picsum** (https://picsum.photos) serving Unsplash-licensed photos. Unsplash License + CC licenses permit commercial use and modification; **attribution is provided below** (and CC-BY requires it).',
  '',
  'If you reuse these images, keep this attribution and verify each license.',
  '',
  '| Pin | Query | Title | Creator | Source | License | Source URL |',
  '| --- | --- | --- | --- | --- | --- | --- |',
  ...attribution.map((a) => `| ${a.id} | ${esc(a.query)} | ${esc(a.title)} | ${esc(a.creator)} | ${esc(a.source)} | ${esc(a.license)} | ${a.source_url} |`),
  '',
].join('\n');
fs.writeFileSync(path.join(OUT, 'ATTRIBUTION.md'), attrMd);
// machine-readable
fs.writeFileSync(path.join(OUT, 'attribution.json'), JSON.stringify(attribution, null, 2));

console.log('done ok=' + ok + ' fail=' + fail + ' total=' + SEED_PINS.length);
function esc(s) { return String(s || '').replace(/\|/g, '\\|').replace(/\n/g, ' ').slice(0, 80); }
