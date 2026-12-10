import type { Lang } from '../types';
import { DEFAULT_LANG, LANG_STORAGE_KEY, t, ui, type UIKey } from '../i18n/ui';

export function getLang(): Lang {
  return document.documentElement.dataset.lang === 'en' ? 'en' : DEFAULT_LANG;
}

/** Translate for the current interface language. */
export function tr(key: UIKey, vars?: Record<string, string | number>): string {
  return t(key, getLang(), vars);
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

/**
 * Returns HTML with both languages; CSS shows the active one, so dynamic
 * text switches language instantly without re-rendering.
 */
export function bi(key: UIKey, vars?: Record<string, string | number>): string {
  const safe = vars ? Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, escapeHtml(String(v))])) : undefined;
  return `<span class="i18n-vi" lang="vi">${t(key, 'vi', safe)}</span><span class="i18n-en" lang="en">${t(key, 'en', safe)}</span>`;
}

/** Like bi(), but with different placeholder values per language (e.g. topic names). */
export function biLocalized(key: UIKey, vars: { vi: Record<string, string | number>; en: Record<string, string | number> }): string {
  const esc = (v: Record<string, string | number>) => Object.fromEntries(Object.entries(v).map(([k, x]) => [k, escapeHtml(String(x))]));
  return `<span class="i18n-vi" lang="vi">${t(key, 'vi', esc(vars.vi))}</span><span class="i18n-en" lang="en">${t(key, 'en', esc(vars.en))}</span>`;
}

/** Bilingual HTML from a {vi, en} object (e.g. category names). */
export function biText(text: { vi: string; en: string }): string {
  return `<span class="i18n-vi" lang="vi">${escapeHtml(text.vi)}</span><span class="i18n-en" lang="en">${escapeHtml(text.en)}</span>`;
}

/**
 * Elements can translate attributes with
 *   data-i18n-attrs="aria-label=lesson.prev|title=lesson.prev"
 */
export function applyI18nAttrs(root: ParentNode = document): void {
  const lang = getLang();
  root.querySelectorAll<HTMLElement>('[data-i18n-attrs]').forEach((el) => {
    for (const pair of (el.dataset.i18nAttrs ?? '').split('|')) {
      const [attr, key] = pair.split('=');
      if (attr && key && key in ui) el.setAttribute(attr, t(key as UIKey, lang));
    }
  });
  document.querySelectorAll<HTMLElement>('[data-lang-option]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.langOption === lang));
  });
}

export function setLang(lang: Lang): void {
  const html = document.documentElement;
  html.dataset.lang = lang;
  html.lang = lang;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* storage unavailable – preference lasts for this page only */
  }
  applyI18nAttrs();
  window.dispatchEvent(new CustomEvent('ek:langchange', { detail: { lang } }));
}
