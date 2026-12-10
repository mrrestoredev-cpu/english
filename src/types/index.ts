/** Supported interface languages. Vietnamese is the default. */
export type Lang = 'vi' | 'en';

export type Localized = Record<Lang, string>;

export type CategorySlug =
  | 'animals'
  | 'colors'
  | 'numbers'
  | 'fruits'
  | 'food-drinks'
  | 'family'
  | 'school'
  | 'body-parts'
  | 'nature'
  | 'daily-activities';

export type Level = 'beginner' | 'elementary';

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
  | { type: 'number'; value: number };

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
  type: 'word' | 'lesson' | 'quiz';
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
}
