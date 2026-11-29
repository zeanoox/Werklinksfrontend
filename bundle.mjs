// Packs dist/ into site.json, which the werklinks-web Worker (worker/index.js) serves.
// Usage: node build.mjs && node bundle.mjs
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon'
};
const TEXT = new Set(['.html', '.css', '.js', '.svg', '.xml', '.txt']);

const files = {};
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    const rel = '/' + p.slice('dist/'.length).split('\\').join('/');
    if (rel === '/_headers') continue;
    const ext = extname(p);
    if (!TYPES[ext]) continue;
    const buf = readFileSync(p);
    files[rel] = TEXT.has(ext) ? { t: TYPES[ext], s: buf.toString('utf8') } : { t: TYPES[ext], b: buf.toString('base64') };
  }
})('dist');

writeFileSync('site.json', JSON.stringify(files));
console.log(`Wrote site.json: ${Object.keys(files).length} files, ${(JSON.stringify(files).length / 1024).toFixed(0)} KB`);
