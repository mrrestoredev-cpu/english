/**
 * Site-wide behaviour, loaded once by MainLayout:
 *  - language switcher
 *  - mobile navigation
 *  - [data-speak] pronunciation buttons
 *  - hydrating progress UI ([data-learned-badge], [data-cat-progress])
 */
import { applyI18nAttrs, bi, getLang, setLang } from './i18n';
import { isSpeechSupported, say } from './speech';
import { loadProgress, PROGRESS_EVENT } from './progress';
import type { ProgressState } from '../types';

/* ---------- Language ---------- */
applyI18nAttrs();
document.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-lang-option]');
  if (!btn) return;
  const lang = btn.dataset.langOption === 'en' ? 'en' : 'vi';
  if (lang !== getLang()) setLang(lang);
});

/* ---------- Mobile menu ---------- */
const menuBtn = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const menu = document.getElementById('mobile-menu');
if (menuBtn && menu) {
  const setOpen = (open: boolean) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    menuBtn.querySelector('[data-icon-open]')?.classList.toggle('hidden', open);
    menuBtn.querySelector('[data-icon-close]')?.classList.toggle('hidden', !open);
  };
  menuBtn.addEventListener('click', () => setOpen(menuBtn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      menuBtn.focus();
    }
  });
  window.matchMedia('(min-width: 1280px)').addEventListener('change', (mq) => mq.matches && setOpen(false));
}

/* ---------- Pronunciation buttons ---------- */
if (!isSpeechSupported()) document.documentElement.classList.add('no-speech');
document.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-speak]');
  if (!btn) return;
  e.preventDefault();
  e.stopPropagation();
  const text = btn.dataset.speak;
  if (!text) return;
  btn.classList.add('is-speaking');
  const ok = say(text, btn.dataset.audio, {
    rate: btn.dataset.speakRate ? Number(btn.dataset.speakRate) : undefined,
    onEnd: () => btn.classList.remove('is-speaking'),
  });
  if (!ok) btn.classList.remove('is-speaking');
});

/* ---------- Progress hydration ---------- */
function hydrate(state: ProgressState) {
  const learned = new Set(state.learnedWords);

  document.querySelectorAll<HTMLElement>('[data-learned-badge]').forEach((el) => {
    el.hidden = !learned.has(el.dataset.learnedBadge ?? '');
  });

  document.querySelectorAll<HTMLElement>('[data-cat-progress]').forEach((el) => {
    const ids = (el.dataset.wordIds ?? '').split(',').filter(Boolean);
    const done = ids.filter((id) => learned.has(id)).length;
    const pct = ids.length ? Math.round((done / ids.length) * 100) : 0;
    const bar = el.querySelector<HTMLElement>('[role="progressbar"]');
    const fill = el.querySelector<HTMLElement>('[data-progress-fill]');
    if (bar) {
      bar.setAttribute('aria-valuenow', String(done));
      bar.setAttribute('aria-valuemax', String(ids.length));
    }
    if (fill) fill.style.width = `${pct}%`;
    el.querySelectorAll<HTMLElement>('[data-progress-text]').forEach((t) => (t.textContent = `${done}/${ids.length}`));
    el.querySelector<HTMLElement>('[data-complete-badge]')?.toggleAttribute('hidden', !(ids.length && done === ids.length));
  });

  document.querySelectorAll<HTMLElement>('[data-grammar-status]').forEach((el) => {
    const r = state.grammar[el.dataset.grammarStatus ?? ''];
    el.classList.remove('bg-ink-100', 'text-ink-500', 'bg-leaf-100', 'text-leaf-700', 'bg-sun-100', 'text-sun-700');
    if (!r) {
      el.classList.add('bg-ink-100', 'text-ink-500');
      el.innerHTML = bi('grammar.notStarted');
    } else if (r.completed) {
      el.classList.add('bg-leaf-100', 'text-leaf-700');
      el.innerHTML = `✓ ${bi('common.completed')} · ${r.best}/${r.total}`;
    } else {
      el.classList.add('bg-sun-100', 'text-sun-700');
      el.innerHTML = `${bi('grammar.inProgress')} · ${r.best}/${r.total}`;
    }
  });
}

hydrate(loadProgress());
window.addEventListener(PROGRESS_EVENT, (e) => hydrate((e as CustomEvent<ProgressState>).detail));
