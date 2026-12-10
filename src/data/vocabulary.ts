import type { CategorySlug, VocabularyItem } from '../types';
import animals from './vocabulary/animals.json';
import colors from './vocabulary/colors.json';
import numbers from './vocabulary/numbers.json';
import fruits from './vocabulary/fruits.json';
import foodDrinks from './vocabulary/food-drinks.json';
import family from './vocabulary/family.json';
import school from './vocabulary/school.json';
import bodyParts from './vocabulary/body-parts.json';
import nature from './vocabulary/nature.json';
import dailyActivities from './vocabulary/daily-activities.json';

/**
 * All vocabulary, grouped by category slug.
 * To add a category: create src/data/vocabulary/<slug>.json, add it to
 * src/data/categories.json and register it here.
 */
export const vocabularyByCategory: Record<CategorySlug, VocabularyItem[]> = {
  animals: animals as VocabularyItem[],
  colors: colors as VocabularyItem[],
  numbers: numbers as VocabularyItem[],
  fruits: fruits as VocabularyItem[],
  'food-drinks': foodDrinks as VocabularyItem[],
  family: family as VocabularyItem[],
  school: school as VocabularyItem[],
  'body-parts': bodyParts as VocabularyItem[],
  nature: nature as VocabularyItem[],
  'daily-activities': dailyActivities as VocabularyItem[],
};

export const vocabulary: VocabularyItem[] = Object.values(vocabularyByCategory).flat();

export function getWordsByCategory(slug: CategorySlug): VocabularyItem[] {
  return vocabularyByCategory[slug] ?? [];
}

/** Lightweight shape sent to the browser (no build-only fields). */
export type ClientWord = Pick<
  VocabularyItem,
  'id' | 'english' | 'vietnamese' | 'phonetic' | 'example' | 'exampleTranslation' | 'image' | 'category'
>;

export function toClientWord(w: VocabularyItem): ClientWord {
  const { id, english, vietnamese, phonetic, example, exampleTranslation, image, category } = w;
  return { id, english, vietnamese, phonetic, example, exampleTranslation, image, category };
}
