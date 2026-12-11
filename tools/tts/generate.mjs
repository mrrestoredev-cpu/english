/**
 * Generates natural pronunciation audio for every vocabulary word and example
 * sentence with Kokoro-82M (Apache-2.0, runs fully offline after the first
 * model download). Output goes to public/audio and is committed to git, so the
 * website itself needs no TTS service at runtime.
 *
 *   cd tools/tts && npm install
 *   npm run samples            # a few voices to compare → tools/tts/samples/
 *   npm run generate           # all missing/changed files
 *   npm run generate -- --force
 *   VOICE=af_bella npm run generate -- --force   # change voice
 *
 * Requires ffmpeg (brew install ffmpeg) to encode MP3.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { KokoroTTS } from 'kokoro-js';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const vocabDir = join(root, 'src/data/vocabulary');
/**
 * The default voice lives in public/audio/…; extra voices (chosen in the
 * site's voice settings) live in public/audio/v/<voice>/… with the same paths.
 * Keep the list in sync with src/data/voices.ts.
 */
const DEFAULT_VOICE = 'af_heart';
const VOICE = process.env.VOICE || DEFAULT_VOICE;
const audioDir = VOICE === DEFAULT_VOICE ? join(root, 'public/audio') : join(root, 'public/audio/v', VOICE);
const manifestPath = join(audioDir, 'manifest.json');
const WORD_SPEED = 0.8; // slower and clearer for children
const SENTENCE_SPEED = 0.8;
const args = new Set(process.argv.slice(2));

const slugify = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const hash = (s) => createHash('sha1').update(s).digest('hex').slice(0, 12);

console.log('Loading Kokoro-82M (first run downloads the model)…');
const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'cpu' });

const tmp = join(tmpdir(), `ek-tts-${process.pid}`);
mkdirSync(tmp, { recursive: true });

async function synth(text, speed, voice, outMp3) {
  const audio = await tts.generate(text, { voice, speed });
  const wav = join(tmp, 'clip.wav');
  await audio.save(wav);
  mkdirSync(dirname(outMp3), { recursive: true });
  // Trim leading/trailing silence, normalise loudness, encode small mono MP3.
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-i', wav,
    '-af', 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse,loudnorm=I=-16:TP=-1.5:LRA=11',
    '-ac', '1', '-ar', '24000', '-codec:a', 'libmp3lame', '-b:a', '48k', outMp3,
  ]);
}

if (args.has('--samples')) {
  const voices = ['af_heart', 'af_bella', 'af_nicole', 'af_sarah', 'am_michael', 'am_fenrir'];
  const out = join(here, 'samples');
  mkdirSync(out, { recursive: true });
  for (const v of voices) {
    await synth('Hello! Cat. I have a cat. The elephant is very big.', 0.9, v, join(out, `${v}.mp3`));
    console.log('sample', v);
  }
  rmSync(tmp, { recursive: true, force: true });
  process.exit(0);
}

const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : {};
let made = 0;
let skipped = 0;

/** All recordings: every vocabulary word + example, alphabet letters, grammar sentences and phrases. */
const jobs = [];
for (const file of readdirSync(vocabDir).filter((f) => f.endsWith('.json')).sort()) {
  const items = JSON.parse(readFileSync(join(vocabDir, file), 'utf8'));
  for (const w of items) {
    const base = `${w.category}/${slugify(w.english)}`;
    // Ending a single word with "." gives a natural falling intonation.
    jobs.push({ key: `${base}.mp3`, text: `${w.english}.`, speed: WORD_SPEED });
    jobs.push({ key: `${base}-example.mp3`, text: w.example, speed: SENTENCE_SPEED });
  }
}
const phonics = await import('../../src/data/phonics.ts');
for (const l of phonics.alphabet) {
  jobs.push({ key: phonics.letterAudio(l).replace(/^\/audio\//, ''), text: l.say, speed: WORD_SPEED });
}
const grammar = await import('../../src/data/grammar.ts');
const phrases = await import('../../src/data/phrases.ts');
const sentences = new Set([...grammar.allGrammarSentences(), ...phrases.allPhraseSentences()]);
for (const sentence of sentences) {
  jobs.push({ key: grammar.sentenceAudio(sentence).replace(/^\/audio\//, ''), text: sentence, speed: SENTENCE_SPEED });
}

for (const job of jobs) {
  const sig = hash(`${VOICE}|${job.speed}|${job.text}`);
  const out = join(audioDir, job.key);
  if (!args.has('--force') && manifest[job.key] === sig && existsSync(out)) {
    skipped++;
    continue;
  }
  // Curly apostrophes confuse the phonemizer.
  await synth(job.text.replace(/[’‘]/g, "'"), job.speed, VOICE, out);
  manifest[job.key] = sig;
  made++;
  process.stdout.write(`\r${made} generated (${job.key})                    `);
}
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
rmSync(tmp, { recursive: true, force: true });
console.log(`\nDone: ${made} generated, ${skipped} unchanged. Voice: ${VOICE}`);
