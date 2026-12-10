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
import type { ActivityEntry, CategorySlug, DailyStat, GrammarResult, ProgressState, QuizResult } from '../types';

export const PROGRESS_KEY = 'ek:progress:v1';
export const PROGRESS_EVENT = 'ek:progress';

const MAX_RECENT_WORDS = 20;
const MAX_ACTIVITY = 50;
const MAX_QUIZ_HISTORY = 50;
const MAX_DAYS = 120;

let memoryState: ProgressState | null = null;

export function defaultState(): ProgressState {
  return { version: 1, learnedWords: [], completedLessons: [], recentWords: [], quizHistory: [], activity: [], daily: {}, grammar: {} };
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
          isObj(a) && (a.type === 'word' || a.type === 'lesson' || a.type === 'quiz' || a.type === 'grammar') && isStr(a.ref) && isDate(a.at) && (a.detail === undefined || isStr(a.detail)),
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
  return (s.daily[k] ??= { words: 0, studied: 0, quizzes: 0, spoken: 0, grammar: 0 });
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
    } else {
      s.learnedWords.push(id);
      learned = true;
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

const isActiveDay = (d?: DailyStat) => !!d && d.words + d.studied + d.quizzes + d.spoken + d.grammar > 0;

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
  return s.daily[dateKey()] ?? { words: 0, studied: 0, quizzes: 0, spoken: 0, grammar: 0 };
}

/** Learned words per day for the last `days` days (oldest first). */
export function getLastDays(days = 7, s: ProgressState = loadProgress()): { date: string; stat: DailyStat }[] {
  const out: { date: string; stat: DailyStat }[] = [];
  const d = new Date();
  d.setDate(d.getDate() - (days - 1));
  for (let i = 0; i < days; i++) {
    const k = dateKey(d);
    out.push({ date: k, stat: s.daily[k] ?? { words: 0, studied: 0, quizzes: 0, spoken: 0, grammar: 0 } });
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

/** Count a speaking attempt that was graded correct (only real successes). */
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
