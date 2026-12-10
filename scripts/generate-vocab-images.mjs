/**
 * Generates local SVG illustrations for every vocabulary item and category.
 *   npm run images
 * Output: public/images/vocabulary/<category>/<word>.svg
 *         public/images/illustrations/category-<slug>.svg
 * The SVGs are small (≈1 KB), need no network and are safe to commit.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = join(root, 'src/data');
const pub = join(root, 'public');

const categories = JSON.parse(readFileSync(join(dataDir, 'categories.json'), 'utf8'));
const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));

const EMOJI_FONT = "'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji','Twemoji Mozilla',sans-serif";
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function frame(tint, accent, inner, label) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240" role="img" aria-label="${esc(label)}">
<rect width="240" height="240" rx="36" fill="${tint}"/>
<circle cx="204" cy="40" r="26" fill="${accent}" fill-opacity=".14"/>
<circle cx="34" cy="206" r="18" fill="${accent}" fill-opacity=".12"/>
<circle cx="214" cy="196" r="8" fill="${accent}" fill-opacity=".22"/>
<circle cx="120" cy="124" r="78" fill="#fff" fill-opacity=".7"/>
${inner}
</svg>
`;
}

function emojiArt(e) {
  return `<text x="120" y="128" font-size="104" text-anchor="middle" dominant-baseline="central" font-family="${EMOJI_FONT}">${e}</text>`;
}

function swatchArt(hex) {
  const stroke = hex.toUpperCase() === '#FFFFFF' ? ' stroke="#CBD5E1" stroke-width="3"' : '';
  return `<path d="M120 54c30 0 46 14 56 30 10 17 12 36 2 54-9 17-23 32-46 36-23 5-46-3-60-19s-16-41-7-61c10-24 29-40 55-40z" fill="${hex}"${stroke}/>
<circle cx="186" cy="160" r="11" fill="${hex}"${stroke}/>
<circle cx="62" cy="76" r="8" fill="${hex}"${stroke}/>
<ellipse cx="98" cy="92" rx="16" ry="10" fill="#fff" fill-opacity=".45" transform="rotate(-30 98 92)"/>`;
}

function numberArt(n, accent) {
  const dots = [];
  const perRow = 5;
  const rows = Math.ceil(n / perRow);
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / perRow);
    const inRow = row === rows - 1 ? n - row * perRow : perRow;
    const col = i % perRow;
    const x = 120 + (col - (inRow - 1) / 2) * 24;
    const y = 160 + row * 24;
    dots.push(`<circle cx="${x}" cy="${y}" r="9" fill="${accent}"/>`);
  }
  return `<text x="120" y="104" font-size="86" font-weight="800" text-anchor="middle" dominant-baseline="central" font-family="'Nunito','Arial Rounded MT Bold','Segoe UI',sans-serif" fill="${accent}">${n}</text>
${dots.join('\n')}`;
}

let count = 0;
const vocabDir = join(dataDir, 'vocabulary');
for (const file of readdirSync(vocabDir).filter((f) => f.endsWith('.json'))) {
  const items = JSON.parse(readFileSync(join(vocabDir, file), 'utf8'));
  for (const w of items) {
    const cat = catBySlug[w.category];
    if (!cat) throw new Error(`Unknown category "${w.category}" for ${w.id}`);
    const out = join(pub, w.image);
    // No `art` + an existing file = custom artwork: never overwrite it.
    if (!w.art && existsSync(out)) continue;
    const art = w.art ?? { type: 'emoji', value: cat.icon };
    let inner;
    if (art.type === 'swatch') inner = swatchArt(art.value);
    else if (art.type === 'number') inner = numberArt(art.value, cat.accent);
    else inner = emojiArt(art.value);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, frame(cat.tint, cat.accent, inner, w.english));
    count++;
  }
}

mkdirSync(join(pub, 'images/illustrations'), { recursive: true });
for (const c of categories) {
  writeFileSync(join(pub, `images/illustrations/category-${c.slug}.svg`), frame(c.tint, c.accent, emojiArt(c.icon), c.name.en));
}
console.log(`Generated ${count} vocabulary images and ${categories.length} category images.`);

/* ---------- Social preview + touch icon (PNG, needs `sharp`, bundled with Astro) ---------- */
try {
  const { default: sharp } = await import('sharp');
  const hero = readFileSync(join(pub, 'images/illustrations/hero.svg'), 'utf8')
    .replace(/^<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '');
  const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#ffffff"/>
<rect x="0" y="0" width="1200" height="630" fill="#EFF6FF"/>
<circle cx="1120" cy="80" r="160" fill="#DCFCE7"/>
<circle cx="80" cy="600" r="120" fill="#FEF9C3"/>
<g transform="translate(70 150)">
  <rect width="96" height="96" rx="24" fill="#2563EB"/>
  <text x="48" y="50" text-anchor="middle" dominant-baseline="central" font-family="Arial Rounded MT Bold,Arial,sans-serif" font-weight="800" font-size="40" fill="#fff">Ab</text>
</g>
<text x="70" y="330" font-family="Arial Rounded MT Bold,Arial,sans-serif" font-weight="800" font-size="76" fill="#0F172A">English <tspan fill="#2563EB">Kids</tspan></text>
<text x="70" y="400" font-family="Arial,sans-serif" font-weight="700" font-size="36" fill="#334155">Learn English the Fun Way!</text>
<text x="70" y="452" font-family="Arial,sans-serif" font-weight="600" font-size="30" fill="#64748B">Học tiếng Anh mỗi ngày theo cách vui nhộn.</text>
<svg x="640" y="70" width="540" height="480" viewBox="0 0 520 460">${hero}</svg>
</svg>`;
  await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile(join(pub, 'images/og-image.png'));
  await sharp(readFileSync(join(pub, 'favicon.svg'))).resize(180, 180).png().toFile(join(pub, 'images/apple-touch-icon.png'));
  console.log('Generated og-image.png and apple-touch-icon.png');
} catch (err) {
  console.warn('Skipped PNG generation (sharp unavailable):', err.message);
}
