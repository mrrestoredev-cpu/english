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

const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
/** One or more emoji; several are laid out side by side and scaled down. */
function emojiArt(e) {
  const glyphs = [...segmenter.segment(e)].map((g) => g.segment).filter((g) => g.trim());
  if (glyphs.length <= 1) {
    return `<text x="120" y="128" font-size="104" text-anchor="middle" dominant-baseline="central" font-family="${EMOJI_FONT}">${e}</text>`;
  }
  const n = Math.min(glyphs.length, 4);
  const size = n === 2 ? 78 : n === 3 ? 58 : 46;
  const gap = size * 1.08;
  return glyphs
    .slice(0, 4)
    .map((g, i) => `<text x="${(120 + (i - (n - 1) / 2) * gap).toFixed(1)}" y="128" font-size="${size}" text-anchor="middle" dominant-baseline="central" font-family="${EMOJI_FONT}">${g}</text>`)
    .join('');
}

/** Simple geometric shapes, drawn (no emoji). */
function shapeArt(name, accent) {
  const f = `fill="${accent}"`;
  const st = `stroke="${accent}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"`;
  const poly = (sides, r = 62, rot = -90) =>
    Array.from({ length: sides }, (_, i) => {
      const a = ((rot + (360 / sides) * i) * Math.PI) / 180;
      return `${(120 + r * Math.cos(a)).toFixed(1)},${(124 + r * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
  switch (name) {
    case 'circle': return `<circle cx="120" cy="124" r="60" ${f}/>`;
    case 'square': return `<rect x="66" y="70" width="108" height="108" rx="8" ${f}/>`;
    case 'triangle': return `<polygon points="120,58 186,178 54,178" ${f} stroke="${accent}" stroke-width="6" stroke-linejoin="round"/>`;
    case 'rectangle': return `<rect x="44" y="88" width="152" height="74" rx="8" ${f}/>`;
    case 'oval': return `<ellipse cx="120" cy="124" rx="46" ry="64" ${f}/>`;
    case 'diamond': return `<polygon points="120,52 176,124 120,196 64,124" ${f}/>`;
    case 'pentagon': return `<polygon points="${poly(5)}" ${f}/>`;
    case 'hexagon': return `<polygon points="${poly(6, 62, 0)}" ${f}/>`;
    case 'line': return `<line x1="52" y1="124" x2="188" y2="124" ${st}/>`;
    case 'dot': return `<circle cx="120" cy="124" r="22" ${f}/>`;
    case 'arrow': return `<path d="M54 124 H176 M140 88 L180 124 L140 160" ${st}/>`;
    case 'cross': return `<path d="M76 80 L164 168 M164 80 L76 168" stroke="${accent}" stroke-width="18" stroke-linecap="round" fill="none"/>`;
    case 'crescent': return `<path d="M150 64 A62 62 0 1 0 150 184 A48 48 0 1 1 150 64 Z" ${f}/>`;
    case 'semicircle': return `<path d="M56 150 A64 64 0 0 1 184 150 Z" ${f}/>`;
    case 'cube':
      return `<polygon points="120,58 176,88 120,118 64,88" fill="${accent}" fill-opacity=".55"/>
<polygon points="64,88 120,118 120,186 64,156" fill="${accent}"/>
<polygon points="176,88 120,118 120,186 176,156" fill="${accent}" fill-opacity=".8"/>`;
    case 'shapes':
      return `<circle cx="82" cy="94" r="30" fill="#EF4444"/><rect x="128" y="66" width="56" height="56" rx="6" fill="#3B82F6"/>
<polygon points="120,124 158,188 82,188" fill="#22C55E"/>`;
    default: throw new Error(`Unknown shape ${name}`);
  }
}

/** Calendar page with a short label (Vietnamese, so it doesn't give the English answer away). */
function calendarArt(label, accent) {
  const size = label.length <= 6 ? 34 : label.length <= 8 ? 29 : 25;
  return `<rect x="50" y="56" width="140" height="132" rx="16" fill="#fff" stroke="${accent}" stroke-width="4"/>
<path d="M50 72 a16 16 0 0 1 16 -16 h108 a16 16 0 0 1 16 16 v24 h-140 z" fill="${accent}"/>
<rect x="82" y="44" width="10" height="26" rx="5" fill="#334155"/><rect x="148" y="44" width="10" height="26" rx="5" fill="#334155"/>
<text x="120" y="144" font-size="${size}" font-weight="800" text-anchor="middle" dominant-baseline="central" font-family="'Nunito','Arial Rounded MT Bold','Segoe UI',sans-serif" fill="#0F172A">${esc(label)}</text>`;
}

function swatchArt(hex) {
  const stroke = hex.toUpperCase() === '#FFFFFF' ? ' stroke="#CBD5E1" stroke-width="3"' : '';
  return `<path d="M120 54c30 0 46 14 56 30 10 17 12 36 2 54-9 17-23 32-46 36-23 5-46-3-60-19s-16-41-7-61c10-24 29-40 55-40z" fill="${hex}"${stroke}/>
<circle cx="186" cy="160" r="11" fill="${hex}"${stroke}/>
<circle cx="62" cy="76" r="8" fill="${hex}"${stroke}/>
<ellipse cx="98" cy="92" rx="16" ry="10" fill="#fff" fill-opacity=".45" transform="rotate(-30 98 92)"/>`;
}

function numberArt(n, accent) {
  if (n > 10 || n === 0) {
    const str = String(n);
    const size = str.length <= 2 ? 96 : str.length === 3 ? 76 : 60;
    return `<text x="120" y="124" font-size="${size}" font-weight="800" text-anchor="middle" dominant-baseline="central" font-family="'Nunito','Arial Rounded MT Bold','Segoe UI',sans-serif" fill="${accent}">${str}</text>`;
  }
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
    else if (art.type === 'shape') inner = shapeArt(art.value, cat.accent);
    else if (art.type === 'calendar') inner = calendarArt(art.value, cat.accent);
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

/* ---------- Grammar scenes (recipes live in src/data/grammar.ts) ---------- */
function text(e, x, y, size) {
  return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central" font-family="${EMOJI_FONT}">${e}</text>`;
}
const COUNT_LAYOUT = {
  1: { size: 104, pts: [[120, 126]] },
  2: { size: 80, pts: [[74, 126], [166, 126]] },
  3: { size: 62, pts: [[58, 126], [120, 126], [182, 126]] },
  4: { size: 60, pts: [[82, 88], [158, 88], [82, 166], [158, 166]] },
  5: { size: 52, pts: [[58, 90], [120, 90], [182, 90], [88, 166], [152, 166]] },
};
function sceneArt(sc, accent) {
  switch (sc.kind) {
    case 'emoji':
      return emojiArt(sc.emoji);
    case 'count': {
      const l = COUNT_LAYOUT[Math.min(5, Math.max(1, sc.n))];
      return l.pts.map(([x, y]) => text(sc.emoji, x, y, l.size)).join('');
    }
    case 'place':
      if (sc.pos === 'on') return text(sc.ref, 120, 172, 100) + text(sc.obj, 120, 78, 62);
      if (sc.pos === 'in' && sc.ref === '📦') {
        // Open cardboard box drawn as shapes: back wall → object → front panel.
        return `<path d="M58 132 L74 104 L166 104 L182 132 Z" fill="#92400E"/>` +
          text(sc.obj, 120, 112, 66) +
          `<path d="M58 132 L32 104" stroke="#B45309" stroke-width="12" stroke-linecap="round"/>
<path d="M182 132 L208 104" stroke="#B45309" stroke-width="12" stroke-linecap="round"/>
<rect x="56" y="128" width="128" height="76" rx="6" fill="#D97706"/>
<rect x="108" y="128" width="24" height="76" fill="#FCD34D" fill-opacity=".55"/>`;
      }
      if (sc.pos === 'in') return text(sc.obj, 120, 104, 72) + text(sc.ref, 120, 160, 108);
      return text(sc.ref, 120, 88, 104) + text(sc.obj, 120, 196, 52);
    case 'point': {
      const n = Math.min(3, sc.n);
      if (sc.far) {
        const xs = [[176], [160, 196], [146, 178, 210]][n - 1];
        return `<path d="M0 196 Q120 168 240 190 L240 240 L0 240 Z" fill="#BBF7D0"/>
<path d="M78 150 L150 84" stroke="${accent}" stroke-width="3" stroke-dasharray="6 6" stroke-linecap="round"/>` +
          xs.map((x) => text(sc.emoji, x, 64, 34)).join('') + text('👉', 50, 168, 56);
      }
      const near = [{ size: 92, xs: [150] }, { size: 66, xs: [124, 186] }, { size: 50, xs: [110, 156, 202] }][n - 1];
      return near.xs.map((x) => text(sc.emoji, x, 122, near.size)).join('') + text('👉', 44, 124, 50);
    }
    case 'ability': {
      const badge = sc.ok
        ? `<circle cx="182" cy="182" r="24" fill="#22C55E"/><path d="M170 182l8 8 16-17" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<circle cx="182" cy="182" r="24" fill="#EF4444"/><path d="M172 172l20 20M192 172l-20 20" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
      return text(sc.emoji, 116, 116, 104) + badge;
    }
    case 'pair':
      return text(sc.a, 82, 126, 86) + text(sc.b, 170, 146, 62);
    default:
      throw new Error(`Unknown scene ${JSON.stringify(sc)}`);
  }
}
try {
  const grammar = await import('../src/data/grammar.ts');
  const scenes = grammar.allGrammarScenes();
  mkdirSync(join(pub, 'images/grammar'), { recursive: true });
  for (const { scene, src, accent, tint } of scenes) {
    writeFileSync(join(pub, src), frame(tint, accent, sceneArt(scene, accent), scene.kind));
  }
  console.log(`Generated ${scenes.length} grammar scene images.`);
} catch (err) {
  console.error('Grammar scenes failed (needs Node 22.18+ for .ts imports):', err.message);
  process.exitCode = 1;
}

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
