/**
 * Word search (English or Vietnamese, accents optional).
 *
 * Runs entirely in the browser over /data/words.json – the query is never
 * sent anywhere. Each [data-word-search] root gets its own instance; the
 * header one lives in a <dialog> opened by [data-open-search] or Ctrl/⌘+K.
 */
import { categories } from '../data/categories';
import type { WordSummary } from '../data/vocabulary';
import { bi, biText, escapeHtml, tr } from './i18n';
import { loadWords } from './words';

const MAX_RESULTS = 30;
const DEBOUNCE_MS = 120;

const categoryName = new Map(categories.map((c) => [c.slug, c.name]));

/** Lowercase, strip Vietnamese accents (đ → d) and punctuation, collapse spaces. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Lowercase and strip punctuation but keep accents (to rank exact Vietnamese matches first). */
function simplify(s: string): string {
  return s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

interface Indexed {
  word: WordSummary;
  en: string;
  vi: string;
  viAccented: string;
}

let index: Indexed[] | null = null;

async function getIndex(): Promise<Indexed[]> {
  if (index) return index;
  const words = await loadWords();
  index = words.map((word) => ({ word, en: normalize(word.english), vi: normalize(word.vietnamese), viAccented: simplify(word.vietnamese) }));
  return index;
}

/** Lower is better; null = no match. */
function score(field: string, q: string, base: number): number | null {
  if (field === q) return base;
  if (field.startsWith(q)) return base + 1;
  if (` ${field}`.includes(` ${q}`)) return base + 2; // a later word starts with q
  if (q.length >= 3 && field.includes(q)) return base + 4;
  return null;
}

export function search(items: Indexed[], query: string): WordSummary[] {
  const q = normalize(query);
  if (!q) return [];
  // Typed with accents (“đỏ”)? Then words with exactly those accents come first.
  const qa = simplify(query);
  const accented = qa !== q;
  const hits: { w: WordSummary; s: number; len: number }[] = [];
  for (const it of items) {
    const en = score(it.en, q, 0);
    const vi = score(it.vi, q, 0.5);
    const viExact = accented ? score(it.viAccented, qa, -10) : null;
    const s = Math.min(en ?? Infinity, vi ?? Infinity, viExact ?? Infinity);
    if (s !== Infinity) hits.push({ w: it.word, s, len: it.word.english.length });
  }
  hits.sort((a, b) => a.s - b.s || a.len - b.len || a.w.english.localeCompare(b.w.english));
  return hits.map((h) => h.w);
}

function resultHtml(w: WordSummary): string {
  const topic = categoryName.get(w.category);
  return `<li class="ws-item flex items-center gap-2 rounded-2xl border-2 border-ink-100 bg-white p-1.5 pr-2 transition hover:border-brand-300">
  <a href="/vocabulary/${encodeURIComponent(w.category)}#${encodeURIComponent(w.id)}" class="ws-link flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1" data-ws-link>
    <img src="${escapeHtml(w.image)}" alt="" width="56" height="56" loading="lazy" class="size-14 shrink-0 rounded-xl bg-ink-50" />
    <span class="min-w-0">
      <span class="block truncate text-lg font-black text-ink-900" lang="en">${escapeHtml(w.english)}
        <span class="ml-1 text-sm font-semibold text-ink-400">${escapeHtml(w.phonetic)}</span></span>
      <span class="block truncate font-bold text-brand-700" lang="vi">${escapeHtml(w.vietnamese)}</span>
      ${topic ? `<span class="block truncate text-xs font-bold text-ink-500">${biText(topic)}</span>` : ''}
    </span>
  </a>
  <button type="button" class="btn btn-ghost btn-icon size-11 min-h-11 min-w-11 shrink-0 text-xl" data-speak="${escapeHtml(w.english)}" ${
    w.audio ? `data-audio="${escapeHtml(w.audio)}"` : ''
  } aria-label="${escapeHtml(tr('search.listen', { word: w.english }))}"><span aria-hidden="true">🔊</span></button>
</li>`;
}

function initSearch(root: HTMLElement): void {
  const input = root.querySelector<HTMLInputElement>('[data-ws-input]');
  const list = root.querySelector<HTMLElement>('[data-ws-results]');
  const status = root.querySelector<HTMLElement>('[data-ws-status]');
  const clear = root.querySelector<HTMLButtonElement>('[data-ws-clear]');
  if (!input || !list || !status) return;

  let timer = 0;
  let lastQuery = '';

  const setStatus = (html: string) => (status.innerHTML = html);

  async function run() {
    const query = input!.value.trim();
    lastQuery = query;
    clear?.toggleAttribute('hidden', !query);
    if (!query) {
      list!.innerHTML = '';
      setStatus(bi('search.hint'));
      return;
    }
    let items: Indexed[];
    try {
      if (!index) setStatus(bi('search.loading'));
      items = await getIndex();
    } catch {
      setStatus(bi('search.error'));
      return;
    }
    if (query !== lastQuery) return; // a newer query is running
    const found = search(items, query);
    list!.innerHTML = found.slice(0, MAX_RESULTS).map(resultHtml).join('');
    if (!found.length) setStatus(bi('search.none', { q: query }));
    else if (found.length > MAX_RESULTS) setStatus(bi('search.more', { shown: MAX_RESULTS, n: found.length }));
    else setStatus(bi('search.count', { n: found.length }));
  }

  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = window.setTimeout(run, DEBOUNCE_MS);
  });
  // Start loading the word list as soon as the child shows interest.
  input.addEventListener('focus', () => void getIndex().catch(() => {}), { once: true });

  clear?.addEventListener('click', () => {
    input.value = '';
    void run();
    input.focus();
  });

  // Arrow keys move between the input and the result links.
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const links = [...list.querySelectorAll<HTMLAnchorElement>('[data-ws-link]')];
    if (!links.length) return;
    const pos = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (document.activeElement === input) {
      if (e.key === 'ArrowDown') links[0]!.focus();
      else return;
    } else if (pos >= 0) {
      if (e.key === 'ArrowDown') links[Math.min(pos + 1, links.length - 1)]!.focus();
      else if (pos === 0) input.focus();
      else links[pos - 1]!.focus();
    } else return;
    e.preventDefault();
  });

  // Listen-button labels are plain attributes, so refresh them on language change.
  window.addEventListener('ek:langchange', () => {
    if (lastQuery) void run();
  });

  setStatus(bi('search.hint'));
  if (input.value.trim()) void run();
}

document.querySelectorAll<HTMLElement>('[data-word-search]').forEach(initSearch);

/* ---------- Header dialog ---------- */
const dialog = document.getElementById('word-search') as HTMLDialogElement | null;
if (dialog) {
  const input = dialog.querySelector<HTMLInputElement>('[data-ws-input]');
  const open = () => {
    if (dialog.open) return;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    input?.focus();
    input?.select();
  };
  document.addEventListener('click', (e) => {
    if ((e.target as Element | null)?.closest?.('[data-open-search]')) {
      e.preventDefault();
      open();
    }
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      open();
    }
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
    // Following a result closes the dialog (matters when only the hash changes).
    else if ((e.target as Element).closest('[data-ws-link]')) dialog.close();
  });
}
