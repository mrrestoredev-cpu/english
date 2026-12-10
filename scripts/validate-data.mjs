/**
 * Validates vocabulary + category data.  npm run validate
 * Checks: required fields, unique ids, unique English words, known categories,
 * image files exist, minimum counts.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const categories = JSON.parse(readFileSync(join(root, 'src/data/categories.json'), 'utf8'));
const slugs = new Set(categories.map((c) => c.slug));
const required = ['id', 'english', 'vietnamese', 'phonetic', 'example', 'exampleTranslation', 'image', 'category'];
const errors = [];
const warnings = [];
const ids = new Set();
const words = new Set();
let total = 0;
const perCat = {};

for (const file of readdirSync(join(root, 'src/data/vocabulary')).filter((f) => f.endsWith('.json'))) {
  const items = JSON.parse(readFileSync(join(root, 'src/data/vocabulary', file), 'utf8'));
  for (const w of items) {
    total++;
    for (const k of required) if (!w[k] || typeof w[k] !== 'string') errors.push(`${file}: ${w.id ?? '?'} missing "${k}"`);
    if (ids.has(w.id)) errors.push(`Duplicate id ${w.id}`);
    ids.add(w.id);
    const key = w.english?.toLowerCase();
    if (words.has(key)) errors.push(`Duplicate English word "${w.english}"`);
    words.add(key);
    if (!slugs.has(w.category)) errors.push(`${w.id}: unknown category ${w.category}`);
    if (file !== `${w.category}.json`) errors.push(`${w.id}: category "${w.category}" stored in ${file}`);
    if (!/^\/.+\/$/.test(w.phonetic ?? '')) errors.push(`${w.id}: phonetic should look like /.../`);
    if (!existsSync(join(root, 'public', w.image))) errors.push(`${w.id}: image not found ${w.image} (run npm run images)`);
    const slug = w.english.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    for (const a of [`audio/${w.category}/${slug}.mp3`, `audio/${w.category}/${slug}-example.mp3`]) {
      if (!existsSync(join(root, 'public', a))) warnings.push(`${w.id}: audio missing /${a} (cd tools/tts && npm run generate) – browser voice will be used`);
    }
    perCat[w.category] = (perCat[w.category] ?? 0) + 1;
  }
}
for (const c of categories) if ((perCat[c.slug] ?? 0) < 10) errors.push(`Category ${c.slug} has fewer than 10 words`);
if (total < 100) errors.push(`Only ${total} words (minimum 100)`);

if (warnings.length) console.warn(`⚠ ${warnings.length} audio file(s) missing:\n` + warnings.slice(0, 10).join('\n'));
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`✔ ${total} words in ${categories.length} categories — all valid.`);
console.table(perCat);
