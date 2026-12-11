/** Supported interface languages. Vietnamese is the default. */
export type Lang = 'vi' | 'en';

export type Localized = Record<Lang, string>;

/** Category slug = file name in src/data/vocabulary (e.g. "animals"). */
export type CategorySlug = string;

export type Level = 'beginner' | 'elementary' | 'intermediate';

export interface Category {
  slug: CategorySlug;
  order: number;
  /** Emoji used as a small decorative icon. */
  icon: string;
  /** Accent colour (hex) used for borders, progress bars and illustrations. */
  accent: string;
  /** Light background tint (hex). */
  tint: string;
  level: Level;
  name: Localized;
  description: Localized;
}

/** Describes how the local SVG illustration for a word is generated. */
export type VocabularyArt =
  | { type: 'emoji'; value: string }
  | { type: 'swatch'; value: string }
  | { type: 'number'; value: number }
  /** drawn shape: circle, square, triangle, … */
  | { type: 'shape'; value: string }
  /** calendar page with a (Vietnamese) label, e.g. "Thứ Hai" */
  | { type: 'calendar'; value: string };

export interface VocabularyItem {
  id: string;
  english: string;
  vietnamese: string;
  phonetic: string;
  example: string;
  exampleTranslation: string;
  image: string;
  category: CategorySlug;
  art?: VocabularyArt;
}

/* ---------- Progress / LocalStorage ---------- */

export interface ActivityEntry {
  type: 'word' | 'lesson' | 'quiz' | 'grammar' | 'review' | 'spelling' | 'phrases';
  /** word id, category slug or quiz id */
  ref: string;
  /** ISO timestamp */
  at: string;
  /** Optional extra info, e.g. quiz score "8/10" */
  detail?: string;
}

export interface QuizResult {
  id: string;
  category: CategorySlug | 'all';
  score: number;
  total: number;
  at: string;
}

export interface DailyStat {
  /** words marked as learned that day */
  words: number;
  /** flashcards viewed that day */
  studied: number;
  /** quizzes finished that day */
  quizzes: number;
  /** speaking attempts graded correct that day */
  spoken: number;
  /** grammar practice sessions finished that day */
  grammar: number;
  /** spaced-repetition cards reviewed that day */
  reviewed: number;
}

export interface ProgressState {
  version: 1;
  learnedWords: string[];
  completedLessons: CategorySlug[];
  recentWords: string[];
  quizHistory: QuizResult[];
  activity: ActivityEntry[];
  /** Keyed by local date YYYY-MM-DD */
  daily: Record<string, DailyStat>;
  /** Best grammar practice result per lesson slug */
  grammar: Record<string, GrammarResult>;
  /** Spaced-repetition schedule per word id */
  srs: Record<string, SrsCard>;
  /** Phrase situations whose dialogue the child has role-played */
  phrases: Record<string, PhraseResult>;
}

export interface PhraseResult {
  /** Roles the child has played through ('a' and/or 'b'). */
  roles: ('a' | 'b')[];
  at: string;
}

/**
 * Leitner box for one word. box 1–6 → next review after 1, 3, 7, 14, 30, 60 days.
 * `due` is a local date (YYYY-MM-DD).
 */
export interface SrsCard {
  box: number;
  due: string;
  reps: number;
  lapses: number;
}

export interface GrammarResult {
  best: number;
  total: number;
  /** passed with ≥ 70 % at least once */
  completed: boolean;
  at: string;
}

/* ---------- Grammar ---------- */

/** Illustration recipe rendered to SVG by scripts/generate-vocab-images.mjs */
export type Scene =
  | { kind: 'emoji'; emoji: string }
  | { kind: 'count'; emoji: string; n: number }
  | { kind: 'place'; obj: string; ref: string; pos: 'in' | 'on' | 'under' }
  | { kind: 'point'; emoji: string; n: number; far: boolean }
  | { kind: 'ability'; emoji: string; ok: boolean }
  | { kind: 'pair'; a: string; b: string };

/** A picture is either an existing vocabulary image path or a generated scene. */
export type Picture = string | Scene;

export type GrammarExercise =
  | { type: 'choose'; prompt: string; options: string[]; answer: string; vi: string; picture?: Picture }
  | { type: 'order'; sentence: string; vi: string; picture?: Picture }
  | { type: 'picture'; sentence: string; vi: string; pictures: Picture[] }
  | { type: 'speak'; sentence: string; vi: string; picture?: Picture };

export interface GrammarLesson {
  slug: string;
  order: number;
  level: 'starters' | 'movers' | 'flyers';
  icon: string;
  accent: string;
  tint: string;
  /** Short pattern shown as the title, e.g. "Am / Is / Are" */
  pattern: string;
  title: Localized;
  summary: Localized;
  /** Explanation; **word** marks bold/highlight */
  explain: Localized;
  table: { left: string; right: string; note?: Localized }[];
  tip?: Localized;
  examples: { en: string; vi: string; picture?: Picture }[];
  exercises: GrammarExercise[];
}
