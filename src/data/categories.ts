import type { Category, CategorySlug } from '../types';
import raw from './categories.json';

export const categories: Category[] = (raw as Category[]).slice().sort((a, b) => a.order - b.order);

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export const categorySlugs: CategorySlug[] = categories.map((c) => c.slug);
