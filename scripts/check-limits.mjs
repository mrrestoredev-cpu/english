/**
 * Free-plan safety check, runs automatically after `npm run build` (postbuild).
 *  - Cloudflare Workers static assets (Free): ≤ 20,000 files, ≤ 25 MiB per file
 *  - GitHub: files > 50 MiB warn, > 100 MiB are rejected on push
 * Fails the build before anything is deployed if a hard limit is exceeded.
 */
import { readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(import.meta.url), '../..');
const MiB = 1024 * 1024;
const LIMITS = { files: 20_000, warnFiles: 15_000, assetBytes: 25 * MiB, warnAssetBytes: 10 * MiB, gitWarnBytes: 50 * MiB };

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git') continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else out.push({ path: relative(root, p), size: st.size });
  }
  return out;
}

let failed = false;
const fmt = (b) => (b >= MiB ? `${(b / MiB).toFixed(1)} MiB` : `${(b / 1024).toFixed(0)} KiB`);

const dist = join(root, 'dist');
if (existsSync(dist)) {
  const files = walk(dist);
  const total = files.reduce((s, f) => s + f.size, 0);
  const biggest = files.reduce((a, b) => (b.size > a.size ? b : a), { size: 0, path: '-' });
  console.log(`[limits] dist: ${files.length} files (Cloudflare Free max ${LIMITS.files}), ${fmt(total)} total, largest ${fmt(biggest.size)} ${biggest.path}`);
  if (files.length > LIMITS.files) { console.error(`[limits] ✗ too many files for Cloudflare Free (${files.length} > ${LIMITS.files})`); failed = true; }
  else if (files.length > LIMITS.warnFiles) console.warn(`[limits] ⚠ ${files.length} files – getting close to the 20,000 limit`);
  for (const f of files) {
    if (f.size > LIMITS.assetBytes) { console.error(`[limits] ✗ ${f.path} is ${fmt(f.size)} (Cloudflare max 25 MiB per file)`); failed = true; }
    else if (f.size > LIMITS.warnAssetBytes) console.warn(`[limits] ⚠ ${f.path} is ${fmt(f.size)}`);
  }
}

// Source files that GitHub would warn about / reject.
for (const dir of ['public', 'src', 'scripts', 'tools']) {
  if (!existsSync(join(root, dir))) continue;
  for (const f of walk(join(root, dir))) {
    if (f.size > LIMITS.gitWarnBytes) { console.error(`[limits] ✗ ${f.path} is ${fmt(f.size)} – GitHub warns at 50 MiB and rejects 100 MiB`); failed = true; }
  }
}

if (failed) process.exit(1);
console.log('[limits] ✓ within GitHub Free + Cloudflare Free limits');
