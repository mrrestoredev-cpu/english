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
    const slug = w.english.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    for (const a of [`audio/${w.category}/${slug}.mp3`, `audio/${w.category}/${slug}-example.mp3`]) {
      if (!existsSync(join(root, 'public', a))) warnings.push(`${w.id}: audio missing /${a} (cd tools/tts && npm run generate) – browser voice will be used`);
    }
    perCat[w.category] = (perCat[w.category] ?? 0) + 1;
  }
}
for (const c of categories) if ((perCat[c.slug] ?? 0) < 10) errors.push(`Category ${c.slug} has fewer than 10 words`);
if (total < 100) errors.push(`Only ${total} words (minimum 100)`);

/* ---------- Grammar lessons ---------- */
const grammar = await import('../src/data/grammar.ts');
const slugs2 = new Set();
let exCount = 0;
for (const l of grammar.grammarLessons) {
  if (slugs2.has(l.slug)) errors.push(`Duplicate grammar slug ${l.slug}`);
  slugs2.add(l.slug);
  if (l.examples.length < 3) errors.push(`${l.slug}: needs at least 3 examples`);
  if (l.exercises.length < 6) errors.push(`${l.slug}: needs at least 6 exercises`);
  const pics = [...l.examples.map((e) => e.picture), ...l.exercises.flatMap((e) => (e.type === 'picture' ? e.pictures : [e.picture]))].filter(Boolean);
  for (const p of pics) {
    const src = grammar.pictureSrc(p);
    if (!existsSync(join(root, 'public', src))) errors.push(`${l.slug}: picture missing ${src} (run npm run images)`);
  }
  for (const ex of l.exercises) {
    exCount++;
    if (ex.type === 'choose') {
      if ((ex.prompt.match(/___/g) || []).length !== 1) errors.push(`${l.slug}: prompt needs exactly one ___: "${ex.prompt}"`);
      if (!ex.options.includes(ex.answer)) errors.push(`${l.slug}: answer "${ex.answer}" not in options`);
    }
    if (ex.type === 'picture' && ex.pictures.length < 2) errors.push(`${l.slug}: picture exercise needs 2+ pictures (first = correct)`);
  }
  for (const sentence of grammar.allGrammarSentences()) {
    const a = grammar.sentenceAudio(sentence);
    if (!existsSync(join(root, 'public', a))) warnings.push(`grammar audio missing ${a} for "${sentence}"`);
  }
}
console.log(`✔ ${grammar.grammarLessons.length} grammar lessons, ${exCount} exercises checked.`);

/* ---------- Phrases ---------- */
const phrases = await import('../src/data/phrases.ts');
{
  const seen = new Set();
  let n = 0;
  for (const s of phrases.situations) {
    if (seen.has(s.slug)) errors.push(`Duplicate phrase situation ${s.slug}`);
    seen.add(s.slug);
    if (s.phrases.length < 5) errors.push(`${s.slug}: needs at least 5 phrases`);
    if (s.dialogue.length < 4) errors.push(`${s.slug}: dialogue needs at least 4 lines`);
    for (const who of ['a', 'b']) if (!s.dialogue.some((d) => d.who === who)) errors.push(`${s.slug}: role ${who} has no lines`);
    for (const line of [...s.phrases, ...s.dialogue]) {
      n++;
      if (!line.en.trim() || !line.vi.trim()) errors.push(`${s.slug}: empty text in "${line.en}"`);
      if (/'/.test(line.en)) errors.push(`${s.slug}: use ’ not ' in "${line.en}"`);
    }
  }
  for (const sentence of phrases.allPhraseSentences()) {
    const a = grammar.sentenceAudio(sentence);
    if (!existsSync(join(root, 'public', a))) warnings.push(`phrase audio missing ${a} for "${sentence}"`);
  }
  console.log(`✔ ${phrases.situations.length} phrase situations, ${n} lines checked.`);
}

/* ---------- Extra voices (public/audio/v/<voice>) ---------- */
{
  const { readdirSync: rd, existsSync: ex } = await import('node:fs');
  const walk = (d, out = []) => { for (const n of rd(d, { withFileTypes: true })) n.isDirectory() ? walk(join(d, n.name), out) : n.name.endsWith('.mp3') && out.push(join(d, n.name)); return out; };
  const base = join(root, 'public/audio');
  const defaultFiles = walk(base).filter((f) => !f.includes(`${join(base, 'v')}/`)).map((f) => f.slice(base.length + 1));
  const vDir = join(base, 'v');
  for (const voice of ex(vDir) ? rd(vDir) : []) {
    const missing = defaultFiles.filter((f) => !ex(join(vDir, voice, f))).length;
    if (missing) warnings.push(`voice ${voice}: ${missing} of ${defaultFiles.length} recordings missing (VOICE=${voice} npm run generate) – default voice is used instead`);
    else console.log(`✔ voice ${voice}: all ${defaultFiles.length} recordings present`);
  }
}

if (warnings.length) console.warn(`⚠ ${warnings.length} audio file(s) missing:\n` + warnings.slice(0, 10).join('\n'));
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`✔ ${total} words in ${categories.length} categories — all valid.`);
console.table(perCat);
