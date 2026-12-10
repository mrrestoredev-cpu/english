/**
 * "Fill in the missing letters" spelling practice (/spelling).
 * Children tap letter tiles (or type) to complete the word.
 *   easy   – 1 missing letter (first letter kept as a hint)
 *   medium – 2–3 missing letters
 *   hard   – every letter is a blank (scrambled tiles)
 */
import type { CategorySlug } from '../types';
import type { WordSummary } from '../data/vocabulary';
import { bi, escapeHtml } from './i18n';
import { addSpellingResult, srsLapse } from './progress';
import { shuffle } from './quiz';
import { preloadClip, say } from './speech';
import { toast } from './toast';
import { loadWords } from './words';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Slot {
  char: string;
  blank: boolean;
  /** letter placed by the child (blank slots only) */
  filled?: string;
  /** index of the tile used */
  tile?: number;
}

export interface SpellRound {
  word: WordSummary;
  slots: Slot[];
  tiles: { ch: string; used: boolean }[];
}

const isLetter = (c: string) => /[a-z]/i.test(c);
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';

/** Build one round (pure – exported for testing). */
export function makeRound(word: WordSummary, diff: Difficulty, rand: () => number = Math.random): SpellRound {
  const chars = [...word.english];
  const letterIdx = chars.map((c, i) => (isLetter(c) ? i : -1)).filter((i) => i >= 0);
  let blanks: number[];
  if (diff === 'hard') blanks = letterIdx;
  else {
    const n = diff === 'easy' ? 1 : Math.min(3, Math.max(2, Math.ceil(letterIdx.length / 3)));
    // keep the first letter as a hint when the word is long enough
    const pool = letterIdx.length > 3 ? letterIdx.slice(1) : letterIdx;
    blanks = shuffle(pool, rand).slice(0, Math.min(n, pool.length));
  }
  const blankSet = new Set(blanks);
  const missing = blanks.map((i) => chars[i]!.toLowerCase());
  const extraCount = diff === 'hard' ? 2 : diff === 'easy' ? 2 : 3;
  const extras = shuffle(
    [...ALPHABET].filter((c) => !missing.includes(c)),
    rand,
  ).slice(0, extraCount);
  return {
    word,
    slots: chars.map((c, i) => ({ char: c, blank: blankSet.has(i) })),
    tiles: shuffle([...missing, ...extras], rand).map((ch) => ({ ch, used: false })),
  };
}

export function isCorrect(r: SpellRound): boolean {
  return r.slots.every((s) => !s.blank || (s.filled ?? '').toLowerCase() === s.char.toLowerCase());
}

/* ------------------------------- UI ---------------------------------- */

export function initSpelling(): void {
  const root = document.querySelector<HTMLElement>('[data-spell]');
  if (!root) return;
  const q = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const screens = { setup: q('[data-sp-screen="setup"]'), play: q('[data-sp-screen="play"]'), result: q('[data-sp-screen="result"]') };
  const form = q<HTMLFormElement>('[data-sp-setup]');
  const show = (k: keyof typeof screens) => {
    for (const [n, el] of Object.entries(screens)) el.hidden = n !== k;
  };

  const ROUNDS = 10;
  let rounds: SpellRound[] = [];
  let i = 0;
  let score = 0;
  let checked = false;
  let tries = 0;
  let category: CategorySlug | 'all' = 'all';
  let diff: Difficulty = 'easy';
  let mistakes: WordSummary[] = [];

  // ?category=slug preselects a topic
  const param = new URLSearchParams(location.search).get('category');
  if (param) {
    const radio = form.querySelector<HTMLInputElement>(`input[name="category"][value="${CSS.escape(param)}"]`);
    if (radio) radio.checked = true;
  }

  async function start() {
    const fd = new FormData(form);
    category = (fd.get('category') as string) || 'all';
    diff = ((fd.get('level') as string) || 'easy') as Difficulty;
    const submit = form.querySelector<HTMLButtonElement>('button[type=submit]');
    if (submit) submit.disabled = true;
    let words: WordSummary[];
    try {
      words = await loadWords();
    } catch {
      toast(bi('quiz.loadError'), 'warning', 4000);
      return;
    } finally {
      if (submit) submit.disabled = false;
    }
    // Short words for children; easy mode avoids very long ones.
    const maxLen = diff === 'hard' ? 9 : 12;
    let pool = words.filter((w) => (category === 'all' || w.category === category) && [...w.english].filter(isLetter).length >= 2 && w.english.length <= maxLen);
    if (pool.length < 4) pool = words.filter((w) => category === 'all' || w.category === category);
    rounds = shuffle(pool)
      .slice(0, ROUNDS)
      .map((w) => makeRound(w, diff));
    rounds.forEach((r) => preloadClip(r.word.audio));
    i = 0;
    score = 0;
    mistakes = [];
    show('play');
    render();
    screens.play.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const current = () => rounds[i]!;

  function render() {
    const r = current();
    checked = false;
    tries = 0;
    q('[data-sp-hint]').hidden = true;
    q('[data-sp-counter]').innerHTML = bi('quiz.questionOf', { i: i + 1, n: rounds.length });
    q('[data-sp-score]').innerHTML = bi('quiz.score', { n: score });
    q('[data-sp-bar]').style.width = `${Math.round((i / rounds.length) * 100)}%`;
    q('[data-sp-label]').innerHTML = diff === 'hard' ? bi('spell.promptHard') : bi('spell.prompt');
    (q('[data-sp-image]') as HTMLImageElement).src = r.word.image;
    q('[data-sp-meaning]').textContent = r.word.vietnamese;
    const listen = q<HTMLButtonElement>('[data-sp-listen]');
    listen.dataset.speak = r.word.english;
    listen.dataset.audio = r.word.audio;
    q('[data-sp-feedback]').hidden = true;
    q('[data-sp-undo]').hidden = false;
    drawWord();
    drawTiles();
    window.setTimeout(() => say(r.word.english, r.word.audio), 250);
  }

  function drawWord() {
    const r = current();
    const nextBlank = r.slots.findIndex((s) => s.blank && !s.filled);
    q('[data-sp-word]').innerHTML = r.slots
      .map((s, idx) => {
        if (s.char === ' ') return '<span class="w-4" aria-hidden="true"></span>';
        if (!s.blank) return `<span class="sp-slot sp-fixed" lang="en">${escapeHtml(s.char)}</span>`;
        const state = checked ? ((s.filled ?? '').toLowerCase() === s.char.toLowerCase() ? ' sp-ok' : ' sp-bad') : idx === nextBlank ? ' sp-next' : '';
        const shown = s.filled ? (idx === 0 ? s.filled.toUpperCase() : s.filled) : '';
        return `<button type="button" class="sp-slot sp-blank${state}" data-slot="${idx}" ${checked ? 'disabled' : ''} aria-label="${s.filled ? `Remove ${escapeHtml(s.filled)}` : 'Empty'}" lang="en">${escapeHtml(shown)}</button>`;
      })
      .join('');
  }

  function drawTiles() {
    const r = current();
    q('[data-sp-tiles]').innerHTML = r.tiles
      .map(
        (t, k) =>
          `<button type="button" class="sp-tile" data-tile="${k}" ${t.used || checked ? 'disabled' : ''} lang="en" aria-label="${t.ch}">${t.ch}</button>`,
      )
      .join('');
  }

  function place(tileIdx: number) {
    if (checked) return;
    const r = current();
    const tile = r.tiles[tileIdx];
    const slot = r.slots.find((s) => s.blank && !s.filled);
    if (!tile || tile.used || !slot) return;
    slot.filled = tile.ch;
    slot.tile = tileIdx;
    tile.used = true;
    drawWord();
    drawTiles();
    if (r.slots.every((s) => !s.blank || s.filled)) check();
  }

  function removeSlot(slotIdx: number) {
    if (checked) return;
    const r = current();
    const slot = r.slots[slotIdx];
    if (!slot?.filled) return;
    if (slot.tile !== undefined) r.tiles[slot.tile]!.used = false;
    slot.filled = undefined;
    slot.tile = undefined;
    drawWord();
    drawTiles();
  }

  function undo() {
    const r = current();
    const last = [...r.slots.keys()].reverse().find((k) => r.slots[k]!.blank && r.slots[k]!.filled);
    if (last !== undefined) removeSlot(last);
  }

  function check() {
    const r = current();
    const ok = isCorrect(r);
    if (!ok && tries === 0) {
      // One more try: keep the right letters, give back the wrong ones.
      tries = 1;
      for (const s of r.slots) {
        if (s.blank && s.filled && s.filled.toLowerCase() !== s.char.toLowerCase()) {
          if (s.tile !== undefined) r.tiles[s.tile]!.used = false;
          s.filled = undefined;
          s.tile = undefined;
        }
      }
      drawWord();
      drawTiles();
      const word = q('[data-sp-word]');
      word.classList.remove('sp-shake');
      void word.offsetWidth; // restart animation
      word.classList.add('sp-shake');
      q('[data-sp-hint]').hidden = false;
      return;
    }
    q('[data-sp-hint]').hidden = true;
    checked = true;
    if (ok) score++;
    else {
      mistakes.push(r.word);
      srsLapse(r.word.id);
    }
    drawWord();
    drawTiles();
    q('[data-sp-undo]').hidden = true;
    const fb = q('[data-sp-feedback]');
    fb.className = fb.className.replace(/\bbg-\S+/g, '').trim();
    fb.classList.add(ok ? 'bg-leaf-50' : 'bg-danger-50');
    q('[data-sp-feedback-text]').innerHTML = `
      <p class="font-black ${ok ? 'text-leaf-700' : 'text-danger-600'}">${ok ? bi('quiz.correct') : bi('grammar.wrong')}</p>
      <p class="mt-1 text-ink-700">${ok ? '' : `${bi('spell.correctWord')} `}<b class="text-xl" lang="en">${escapeHtml(r.word.english)}</b>
        <span class="text-ink-400">${escapeHtml(r.word.phonetic)}</span></p>`;
    q('[data-sp-next]').innerHTML = i === rounds.length - 1 ? `${bi('quiz.finish')} 🏁` : `${bi('quiz.next')} <span aria-hidden="true">→</span>`;
    fb.hidden = false;
    q('[data-sp-score]').innerHTML = bi('quiz.score', { n: score });
    say(r.word.english, r.word.audio);
    q('[data-sp-next]').focus({ preventScroll: true });
  }

  function finish() {
    addSpellingResult(category, score, rounds.length);
    const ratio = rounds.length ? score / rounds.length : 0;
    const stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : ratio > 0 ? 1 : 0;
    q('[data-sp-result-score]').innerHTML = bi('quiz.resultScore', { score, total: rounds.length });
    q('[data-sp-result-stars]').innerHTML = [1, 2, 3].map((n) => `<span class="${n <= stars ? '' : 'opacity-20 grayscale'}">⭐</span>`).join('');
    q('[data-sp-result-message]').innerHTML = bi(ratio === 1 ? 'quiz.msgPerfect' : ratio >= 0.8 ? 'quiz.msgGreat' : ratio >= 0.5 ? 'quiz.msgGood' : 'quiz.msgTry');
    q('[data-sp-mistakes-wrap]').hidden = mistakes.length === 0;
    q('[data-sp-mistakes]').innerHTML = mistakes
      .map(
        (w) => `<li class="card flex items-center gap-3 p-3">
          <img src="${escapeHtml(w.image)}" alt="" width="48" height="48" loading="lazy" class="size-12 shrink-0" />
          <span class="min-w-0 flex-1"><b class="text-lg" lang="en">${escapeHtml(w.english)}</b> <span class="text-sm text-ink-400">${escapeHtml(w.phonetic)}</span><br /><span class="text-sm text-brand-700" lang="vi">${escapeHtml(w.vietnamese)}</span></span>
          <button type="button" class="btn btn-secondary btn-icon size-10 min-h-10 min-w-10 shrink-0" data-speak="${escapeHtml(w.english)}" data-audio="${escapeHtml(w.audio)}" aria-label="Listen">🔊</button>
        </li>`,
      )
      .join('');
    show('result');
    screens.result.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    void start();
  });
  q('[data-sp-tiles]').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-tile]');
    if (b) place(Number(b.dataset.tile));
  });
  q('[data-sp-word]').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-slot]');
    if (b) removeSlot(Number(b.dataset.slot));
  });
  q('[data-sp-undo]').addEventListener('click', undo);
  q('[data-sp-next]').addEventListener('click', () => {
    if (i < rounds.length - 1) {
      i++;
      render();
    } else finish();
  });
  q('[data-sp-retry]').addEventListener('click', () => void start());
  q('[data-sp-change]').addEventListener('click', () => {
    show('setup');
    screens.setup.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Physical keyboard: type a letter to use a matching tile, Backspace to undo.
  document.addEventListener('keydown', (e) => {
    if (screens.play.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if (checked) {
      if (e.key === 'Enter') {
        e.preventDefault();
        q<HTMLButtonElement>('[data-sp-next]').click();
      }
      return;
    }
    if (e.key === 'Backspace') {
      e.preventDefault();
      undo();
      return;
    }
    if (/^[a-z]$/i.test(e.key)) {
      const k = current().tiles.findIndex((t) => !t.used && t.ch === e.key.toLowerCase());
      if (k >= 0) {
        e.preventDefault();
        place(k);
      }
    }
  });
}
