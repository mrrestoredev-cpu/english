/**
 * Learning progress persisted in LocalStorage.
 *
 * All reads are defensive: missing, corrupted or outdated data falls back to
 * a clean default state instead of crashing. If storage is unavailable
 * (private mode, disabled cookies) progress is kept in memory for the session.
 *
 * Future: this module is the single place to swap for a Cloudflare D1-backed
 * API (e.g. POST /api/progress) once accounts exist.
 */
import type { ActivityEntry, CategorySlug, DailyStat, GrammarResult, PhraseResult, ProgressState, QuizResult, SrsCard } from '../types';

export const PROGRESS_KEY = 'ek:progress:v1';
export const PROGRESS_EVENT = 'ek:progress';

const MAX_RECENT_WORDS = 20;
const MAX_ACTIVITY = 50;
const MAX_QUIZ_HISTORY = 50;
const MAX_DAYS = 120;

/** Days until the next review for Leitner boxes 1…6. */
export const SRS_INTERVALS = [1, 3, 7, 14, 30, 60] as const;
/** Words reviewed per session at most (keeps sessions short for children). */
export const SRS_SESSION_SIZE = 15;

let memoryState: ProgressState | null = null;

export function defaultState(): ProgressState {
  return { version: 1, learnedWords: [], completedLessons: [], recentWords: [], quizHistory: [], activity: [], daily: {}, grammar: {}, srs: {}, phrases: {} };
}

/** Local calendar date as YYYY-MM-DD. */
export function dateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length < 200;
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const isDate = (v: unknown): v is string => isStr(v) && !Number.isNaN(Date.parse(v));
const uniqStrings = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter(isStr))] : []);

/** Validate & repair any value read from storage. Exported for tests. */
export function sanitize(raw: unknown): ProgressState {
  const s = defaultState();
  if (!isObj(raw)) return s;

  s.learnedWords = uniqStrings(raw.learnedWords);
  s.completedLessons = uniqStrings(raw.completedLessons) as CategorySlug[];
  s.recentWords = uniqStrings(raw.recentWords).slice(0, MAX_RECENT_WORDS);

  if (Array.isArray(raw.quizHistory)) {
    s.quizHistory = raw.quizHistory
      .filter(
        (q): q is QuizResult =>
          isObj(q) && isStr(q.id) && isStr(q.category) && isNum(q.score) && isNum(q.total) && q.total > 0 && q.score <= q.total && isDate(q.at),
      )
      .slice(0, MAX_QUIZ_HISTORY);
  }
  if (Array.isArray(raw.activity)) {
    s.activity = raw.activity
      .filter(
        (a): a is ActivityEntry =>
          isObj(a) && (a.type === 'word' || a.type === 'lesson' || a.type === 'quiz' || a.type === 'grammar' || a.type === 'review' || a.type === 'spelling' || a.type === 'phrases') && isStr(a.ref) && isDate(a.at) && (a.detail === undefined || isStr(a.detail)),
      )
      .slice(0, MAX_ACTIVITY);
  }
  if (isObj(raw.daily)) {
    for (const [day, stat] of Object.entries(raw.daily)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !isObj(stat)) continue;
      s.daily[day] = {
        words: isNum(stat.words) ? Math.floor(stat.words) : 0,
        studied: isNum(stat.studied) ? Math.floor(stat.studied) : 0,
        quizzes: isNum(stat.quizzes) ? Math.floor(stat.quizzes) : 0,
        spoken: isNum(stat.spoken) ? Math.floor(stat.spoken) : 0,
        grammar: isNum(stat.grammar) ? Math.floor(stat.grammar) : 0,
        reviewed: isNum(stat.reviewed) ? Math.floor(stat.reviewed) : 0,
      };
    }
  }
  if (isObj(raw.grammar)) {
    for (const [slug, r] of Object.entries(raw.grammar)) {
      if (/^[a-z0-9-]{1,40}$/.test(slug) && isObj(r) && isNum(r.best) && isNum(r.total) && r.total > 0 && r.best <= r.total && isDate(r.at)) {
        s.grammar[slug] = { best: r.best, total: r.total, completed: r.completed === true, at: r.at };
      }
    }
  }
  if (isObj(raw.srs)) {
    for (const [id, c] of Object.entries(raw.srs)) {
      if (isStr(id) && isObj(c) && isNum(c.box) && typeof c.due === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.due)) {
        s.srs[id] = {
          box: Math.min(SRS_INTERVALS.length, Math.max(1, Math.floor(c.box))),
          due: c.due,
          reps: isNum(c.reps) ? Math.floor(c.reps) : 0,
          lapses: isNum(c.lapses) ? Math.floor(c.lapses) : 0,
        };
      }
    }
  }
  if (isObj(raw.phrases)) {
    for (const [slug, r] of Object.entries(raw.phrases)) {
      if (!/^[a-z0-9-]{1,40}$/.test(slug) || !isObj(r) || !isDate(r.at) || !Array.isArray(r.roles)) continue;
      const roles = [...new Set(r.roles.filter((x): x is 'a' | 'b' => x === 'a' || x === 'b'))];
      if (roles.length) s.phrases[slug] = { roles, at: r.at };
    }
  }
  return s;
}

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw === null) return memoryState ?? defaultState();
    return sanitize(JSON.parse(raw));
  } catch {
    // Invalid JSON or storage blocked.
    return memoryState ?? defaultState();
  }
}

function pruneDaily(daily: Record<string, DailyStat>): Record<string, DailyStat> {
  const keys = Object.keys(daily).sort().slice(-MAX_DAYS);
  return Object.fromEntries(keys.map((k) => [k, daily[k]!]));
}

export function saveProgress(state: ProgressState): void {
  state.daily = pruneDaily(state.daily);
  memoryState = state;
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(state));
  } catch {
    /* quota exceeded or storage disabled – keep in memory */
  }
  window.dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: state }));
}

function update(fn: (s: ProgressState) => void): ProgressState {
  const s = loadProgress();
  fn(s);
  saveProgress(s);
  return s;
}

function today(s: ProgressState): DailyStat {
  const k = dateKey();
  return (s.daily[k] ??= { words: 0, studied: 0, quizzes: 0, spoken: 0, grammar: 0, reviewed: 0 });
}

function log(s: ProgressState, entry: Omit<ActivityEntry, 'at'>): void {
  s.activity.unshift({ ...entry, at: new Date().toISOString() });
  s.activity = s.activity.slice(0, MAX_ACTIVITY);
}

/* ------------------------------ public API ------------------------------ */

export function isLearned(id: string, s: ProgressState = loadProgress()): boolean {
  return s.learnedWords.includes(id);
}

/** Record that a flashcard was viewed (recent words + daily "studied"). */
export function recordStudy(id: string): void {
  const s = loadProgress();
  if (s.recentWords[0] === id) return; // same card again – nothing new
  s.recentWords = [id, ...s.recentWords.filter((w) => w !== id)].slice(0, MAX_RECENT_WORDS);
  today(s).studied += 1;
  saveProgress(s);
}

/**
 * Toggle a word's learned state. When every word of the lesson is learned,
 * the lesson is marked completed. Returns the new learned state and whether
 * the lesson was just completed.
 */
export function toggleLearned(id: string, category: CategorySlug, lessonWordIds: string[]): { learned: boolean; lessonCompleted: boolean } {
  let learned = false;
  let lessonCompleted = false;
  update((s) => {
    if (s.learnedWords.includes(id)) {
      s.learnedWords = s.learnedWords.filter((w) => w !== id);
      const t = today(s);
      t.words = Math.max(0, t.words - 1);
      // remove matching recent "learned" activity so stats stay truthful
      const idx = s.activity.findIndex((a) => a.type === 'word' && a.ref === id);
      if (idx !== -1) s.activity.splice(idx, 1);
      delete s.srs[id];
    } else {
      s.learnedWords.push(id);
      learned = true;
      // First review tomorrow.
      s.srs[id] ??= { box: 1, due: addDays(dateKey(), 1), reps: 0, lapses: 0 };
      today(s).words += 1;
      log(s, { type: 'word', ref: id });
      const allDone = lessonWordIds.length > 0 && lessonWordIds.every((w) => s.learnedWords.includes(w));
      if (allDone && !s.completedLessons.includes(category)) {
        s.completedLessons.push(category);
        lessonCompleted = true;
        log(s, { type: 'lesson', ref: category });
      }
    }
  });
  return { learned, lessonCompleted };
}

export function addQuizResult(category: CategorySlug | 'all', score: number, total: number): QuizResult {
  const result: QuizResult = {
    id: `quiz-${Date.now().toString(36)}`,
    category,
    score,
    total,
    at: new Date().toISOString(),
  };
  update((s) => {
    s.quizHistory.unshift(result);
    s.quizHistory = s.quizHistory.slice(0, MAX_QUIZ_HISTORY);
    today(s).quizzes += 1;
    log(s, { type: 'quiz', ref: category, detail: `${score}/${total}` });
  });
  return result;
}

const isActiveDay = (d?: DailyStat) => !!d && d.words + d.studied + d.quizzes + d.spoken + d.grammar + d.reviewed > 0;

/** Consecutive active days ending today (or yesterday, so the streak isn't lost before today's lesson). */
export function getStreak(s: ProgressState = loadProgress(), now: Date = new Date()): number {
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!isActiveDay(s.daily[dateKey(cursor)])) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (isActiveDay(s.daily[dateKey(cursor)])) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function getTodayStats(s: ProgressState = loadProgress()): DailyStat {
  return s.daily[dateKey()] ?? { words: 0, studied: 0, quizzes: 0, spoken: 0, grammar: 0, reviewed: 0 };
}

/** Learned words per day for the last `days` days (oldest first). */
export function getLastDays(days = 7, s: ProgressState = loadProgress()): { date: string; stat: DailyStat }[] {
  const out: { date: string; stat: DailyStat }[] = [];
  const d = new Date();
  d.setDate(d.getDate() - (days - 1));
  for (let i = 0; i < days; i++) {
    const k = dateKey(d);
    out.push({ date: k, stat: s.daily[k] ?? { words: 0, studied: 0, quizzes: 0, spoken: 0, grammar: 0, reviewed: 0 } });
    d.setDate(d.getDate() + 1);
  }
  return out;
}

export const GRAMMAR_PASS = 0.7;

/** Save a finished grammar practice; keeps the best score per lesson. */
export function addGrammarResult(slug: string, score: number, total: number): GrammarResult {
  let result!: GrammarResult;
  update((s) => {
    const prev = s.grammar[slug];
    const passed = total > 0 && score / total >= GRAMMAR_PASS;
    const better = !prev || score / total > prev.best / prev.total;
    result = {
      best: better ? score : prev.best,
      total: better ? total : prev.total,
      completed: passed || !!prev?.completed,
      at: new Date().toISOString(),
    };
    s.grammar[slug] = result;
    today(s).grammar += 1;
    log(s, { type: 'grammar', ref: slug, detail: `${score}/${total}` });
  });
  return result;
}

/* --------------------------- spaced repetition --------------------------- */

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return dateKey(new Date(y!, m! - 1, d! + n));
}

/** Learned words that have no schedule yet (e.g. learned before this feature) are due today. */
function withAllLearned(s: ProgressState): Record<string, SrsCard> {
  const out = { ...s.srs };
  for (const id of s.learnedWords) out[id] ??= { box: 1, due: dateKey(), reps: 0, lapses: 0 };
  return out;
}

/** Word ids due today (most overdue first, then lowest box), limited to `limit`. */
export function getDueIds(s: ProgressState = loadProgress(), limit = SRS_SESSION_SIZE): string[] {
  const today = dateKey();
  return Object.entries(withAllLearned(s))
    .filter(([, c]) => c.due <= today)
    .sort(([, a], [, b]) => (a.due === b.due ? a.box - b.box : a.due < b.due ? -1 : 1))
    .slice(0, limit)
    .map(([id]) => id);
}

export interface SrsStats {
  dueToday: number;
  dueTomorrow: number;
  total: number;
  /** count per box 1…6 */
  boxes: number[];
}

export function getSrsStats(s: ProgressState = loadProgress()): SrsStats {
  const today = dateKey();
  const tomorrow = addDays(today, 1);
  const cards = Object.values(withAllLearned(s));
  const boxes = SRS_INTERVALS.map((_, i) => cards.filter((c) => c.box === i + 1).length);
  return {
    dueToday: cards.filter((c) => c.due <= today).length,
    dueTomorrow: cards.filter((c) => c.due === tomorrow).length,
    total: cards.length,
    boxes,
  };
}

/** Grade one review: right → next box (longer wait); wrong → back to box 1 (tomorrow). */
export function srsAnswer(id: string, correct: boolean): SrsCard {
  let card!: SrsCard;
  update((s) => {
    const prev = s.srs[id] ?? { box: 1, due: dateKey(), reps: 0, lapses: 0 };
    const box = correct ? Math.min(prev.box + 1, SRS_INTERVALS.length) : 1;
    card = {
      box,
      due: addDays(dateKey(), correct ? SRS_INTERVALS[box - 1]! : 1),
      reps: prev.reps + 1,
      lapses: prev.lapses + (correct ? 0 : 1),
    };
    s.srs[id] = card;
    today(s).reviewed += 1;
  });
  return card;
}

/** A word answered wrong elsewhere (e.g. in a quiz) is scheduled for review today. */
export function srsLapse(id: string): void {
  update((s) => {
    const prev = s.srs[id];
    s.srs[id] = { box: 1, due: dateKey(), reps: prev?.reps ?? 0, lapses: (prev?.lapses ?? 0) + 1 };
  });
}

/** A finished spelling round (counted with quizzes in the daily stats). */
export function addSpellingResult(category: CategorySlug | 'all', score: number, total: number): void {
  update((s) => {
    today(s).quizzes += 1;
    log(s, { type: 'spelling', ref: category, detail: `${score}/${total}` });
  });
}

export function logReviewSession(score: number, total: number): void {
  update((s) => log(s, { type: 'review', ref: 'review', detail: `${score}/${total}` }));
}

/** Count a speaking attempt that was graded correct (only real successes). */
/** The child finished role-playing one side of a situation's dialogue. */
export function addPhraseResult(slug: string, role: 'a' | 'b'): PhraseResult {
  let result!: PhraseResult;
  update((s) => {
    const prev = s.phrases[slug];
    result = { roles: [...new Set([...(prev?.roles ?? []), role])].sort() as ('a' | 'b')[], at: new Date().toISOString() };
    s.phrases[slug] = result;
    log(s, { type: 'phrases', ref: slug });
  });
  return result;
}

export function recordSpoken(): void {
  update((s) => {
    today(s).spoken += 1;
  });
}

export function resetProgress(): void {
  memoryState = null;
  try {
    localStorage.removeItem(PROGRESS_KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: defaultState() }));
}

// Keep multiple tabs in sync.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === PROGRESS_KEY || e.key === null) {
      window.dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: loadProgress() }));
    }
  });
}
