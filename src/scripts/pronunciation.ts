/**
 * Pure helpers that compare what the speech recogniser heard with the target
 * word or sentence. No DOM access – easy to unit-test.
 */

const NUMBER_WORDS = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty',
];

const CONTRACTIONS: Record<string, string> = {
  "don't": 'do not',
  "let's": 'let us',
  "i'm": 'i am',
  "it's": 'it is',
  "can't": 'can not',
  cannot: 'can not',
};

/**
 * Words a recogniser commonly returns instead of the target when the child
 * actually said it correctly (homophones / spellings). Keyed by target.
 */
const SOUNDS_LIKE: Record<string, string[]> = {
  one: ['won', 'juan'],
  two: ['to', 'too', 'tu'],
  four: ['for', 'fore'],
  eight: ['ate'],
  red: ['read'],
  read: ['red', 'reed'],
  pear: ['pair', 'pare'],
  sea: ['see', 'c'],
  eye: ['i', 'aye', 'eyes'],
  sun: ['son'],
  hair: ['hare'],
  flower: ['flour'],
  rain: ['reign', 'rein'],
  ear: ['here'],
  tea: ['tee'],
  oclock: ['clock'],
};

/** Lower-case, expand contractions, spell out small numbers, drop punctuation. */
export function normalize(text: string): string[] {
  let s = text.toLowerCase().replace(/[’‘`]/g, "'");
  s = s.replace(/\b(\d{1,2}):00\b/g, '$1 oclock').replace(/o'clock/g, 'oclock');
  for (const [k, v] of Object.entries(CONTRACTIONS)) s = s.replaceAll(k, v);
  s = s.replace(/-/g, ' ').replace(/[^a-z0-9' ]+/g, ' ').replace(/'/g, '');
  return s
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => (/^\d+$/.test(t) && Number(t) <= 20 ? NUMBER_WORDS[Number(t)]! : t));
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length]!;
}

/** 0..1 similarity of two strings. */
export function similarity(a: string, b: string): number {
  const max = Math.max(a.length, b.length);
  return max === 0 ? 1 : 1 - levenshtein(a, b) / max;
}

/** Does a heard token count as the target token? */
export function tokenMatches(heard: string, target: string): boolean {
  if (heard === target) return true;
  if (SOUNDS_LIKE[target]?.includes(heard)) return true;
  // singular / plural ("cherry" vs "cherries", "eye" vs "eyes")
  const forms = (w: string) => [w + 's', w + 'es', w.replace(/y$/, 'ies')];
  if (target.length > 2 && (forms(target).includes(heard) || forms(heard).includes(target))) return true;
  return false;
}

export type Grade = 'perfect' | 'close' | 'retry';

export interface WordResult {
  grade: Grade;
  /** Best transcript (what we show the child) */
  heard: string;
  score: number; // 0..100
}

/**
 * Score a single word / short phrase against several recogniser alternatives.
 * Correct if any alternative contains the target tokens in sequence.
 */
export function scoreWord(target: string, alternatives: string[]): WordResult {
  const t = normalize(target);
  const alts = alternatives.filter((a) => a.trim());
  if (!alts.length) return { grade: 'retry', heard: '', score: 0 };

  for (const alt of alts) {
    const h = normalize(alt);
    for (let i = 0; i + t.length <= h.length; i++) {
      if (t.every((tok, k) => tokenMatches(h[i + k]!, tok))) return { grade: 'perfect', heard: alt, score: 100 };
    }
    // "ice cream" heard as "icecream"
    if (h.join('') === t.join('')) return { grade: 'perfect', heard: alt, score: 100 };
  }

  // Not exact: how close is the best alternative (whole string or any window)?
  let best = { alt: alts[0]!, sim: 0 };
  const tStr = t.join(' ');
  for (const alt of alts) {
    const h = normalize(alt);
    const candidates = [h.join(' ')];
    for (let i = 0; i + t.length <= h.length; i++) candidates.push(h.slice(i, i + t.length).join(' '));
    for (const c of candidates) {
      const sim = similarity(c, tStr);
      if (sim > best.sim) best = { alt, sim };
    }
  }
  const score = Math.round(best.sim * 100);
  return { grade: best.sim >= 0.6 ? 'close' : 'retry', heard: best.alt, score };
}

export interface SentenceResult {
  grade: Grade;
  heard: string;
  score: number; // 0..100
  /** For each word of the original sentence (as displayed): was it heard? */
  words: { text: string; ok: boolean }[];
}

/** Longest common subsequence alignment of target tokens with heard tokens. */
function alignedMatches(target: string[], heard: string[]): boolean[] {
  const n = target.length;
  const m = heard.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i]![j] = tokenMatches(heard[j]!, target[i]!) ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
    }
  }
  const ok = new Array<boolean>(n).fill(false);
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (tokenMatches(heard[j]!, target[i]!) && dp[i]![j] === dp[i + 1]![j + 1]! + 1) {
      ok[i] = true;
      i++;
      j++;
    } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) i++;
    else j++;
  }
  return ok;
}

export function scoreSentence(target: string, alternatives: string[]): SentenceResult {
  const display = target.split(/\s+/).filter(Boolean);
  const alts = alternatives.filter((a) => a.trim());
  const empty: SentenceResult = { grade: 'retry', heard: '', score: 0, words: display.map((text) => ({ text, ok: false })) };
  if (!alts.length) return empty;

  // Map each displayed word to its normalised tokens (e.g. "o'clock." → ["oclock"], "Don't" → ["do","not"]).
  const groups = display.map((w) => normalize(w));
  const flat = groups.flat();
  let best: SentenceResult = empty;
  for (const alt of alts) {
    const ok = alignedMatches(flat, normalize(alt));
    let k = 0;
    const words = display.map((text, idx) => {
      const g = groups[idx]!;
      const good = g.length === 0 || g.every((_, n) => ok[k + n]);
      k += g.length;
      return { text, ok: good };
    });
    const matched = ok.filter(Boolean).length;
    const score = flat.length ? Math.round((matched / flat.length) * 100) : 0;
    if (score > best.score || !best.heard) {
      best = { grade: score >= 90 ? 'perfect' : score >= 60 ? 'close' : 'retry', heard: alt, score, words };
    }
  }
  return best;
}
