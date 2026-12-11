/**
 * Site-wide behaviour, loaded once by MainLayout:
 *  - language switcher
 *  - mobile navigation
 *  - [data-speak] pronunciation buttons
 *  - hydrating progress UI ([data-learned-badge], [data-cat-progress])
 */
import { applyI18nAttrs, bi, getLang, setLang, tr } from './i18n';
import { isSpeechSupported, say } from './speech';
import { getSettings, saveSettings } from './settings';
import { SAMPLE_CLIP, SAMPLE_TEXT, voices } from '../data/voices';
import { toast } from './toast';
import { getSrsStats, loadProgress, PROGRESS_EVENT } from './progress';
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
  // Opening a dialog (voice settings) from inside the menu closes the menu behind it.
  menu.addEventListener('click', (e) => {
    if ((e.target as Element).closest('[data-open-settings], [data-open-search]')) setOpen(false);
  });
}

/* ---------- Desktop dropdown menus ---------- */
const dropdowns = Array.from(document.querySelectorAll<HTMLElement>('[data-dropdown]'));
const setDropdown = (dd: HTMLElement, open: boolean) => {
  dd.toggleAttribute('data-open', open);
  dd.querySelector('[data-dropdown-toggle]')?.setAttribute('aria-expanded', String(open));
  // Closing while the mouse is over the menu keeps it hidden until the mouse leaves.
  if (!open && dd.matches(':hover')) dd.setAttribute('data-closed', '');
  else if (open) dd.removeAttribute('data-closed');
};
for (const dd of dropdowns) {
  const toggle = dd.querySelector<HTMLButtonElement>('[data-dropdown-toggle]')!;
  toggle.addEventListener('click', () => {
    const open = !dd.hasAttribute('data-open');
    dropdowns.forEach((o) => o !== dd && setDropdown(o, false));
    setDropdown(dd, open);
  });
  dd.addEventListener('mouseleave', () => dd.removeAttribute('data-closed'));
  dd.addEventListener('focusout', (e) => {
    if (!dd.contains(e.relatedTarget as Node | null) && dd.hasAttribute('data-open')) setDropdown(dd, false);
  });
  dd.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && (dd.hasAttribute('data-open') || dd.matches(':hover'))) {
      setDropdown(dd, false);
      toggle.focus();
    }
    if (e.key === 'ArrowDown' && e.target === toggle) {
      e.preventDefault();
      setDropdown(dd, true);
      // Force a style recalc so the submenu is visible (hidden links can't take focus).
      const first = dd.querySelector<HTMLAnchorElement>('.nav-submenu a');
      if (first) {
        void getComputedStyle(first).visibility;
        first.focus();
        if (document.activeElement !== first) setTimeout(() => first.focus(), 30);
      }
    }
  });
}
document.addEventListener('click', (e) => {
  for (const dd of dropdowns) if (!dd.contains(e.target as Node) && dd.hasAttribute('data-open')) setDropdown(dd, false);
});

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

/* ---------- Voice settings dialog ---------- */
const dialog = document.getElementById('voice-settings') as HTMLDialogElement | null;
if (dialog) {
  // A voice not offered in this build (recordings incomplete) falls back to the default.
  const chosen = dialog.querySelector<HTMLInputElement>(`input[name="voice"][value="${getSettings().voice}"]`);
  if (chosen?.disabled) saveSettings({ voice: 'af_heart' });
  const syncForm = () => {
    const s = getSettings();
    dialog.querySelectorAll<HTMLInputElement>('input[name="voice"]').forEach((r) => (r.checked = r.value === s.voice));
    dialog.querySelectorAll<HTMLInputElement>('input[name="speed"]').forEach((r) => (r.checked = r.value === s.speed));
  };
  if (!isSpeechSupported()) {
    const row = dialog.querySelector<HTMLElement>('[data-voice-row="device"]');
    row?.classList.add('is-disabled');
    row?.querySelectorAll<HTMLInputElement | HTMLButtonElement>('input, button').forEach((el) => (el.disabled = true));
    row?.setAttribute('title', tr('voice.unsupported'));
  }
  document.addEventListener('click', (e) => {
    if (!(e.target as HTMLElement).closest('[data-open-settings]')) return;
    syncForm();
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  });
  // Click on the backdrop closes the dialog.
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    if (input.name === 'voice') {
      const next = saveSettings({ voice: input.value as never });
      const v = voices.find((x) => x.id === next.voice)!;
      say(SAMPLE_TEXT, SAMPLE_CLIP, {}, v);
      toast(bi('voice.saved', { name: getLang() === 'en' ? v.name.en : v.name.vi }), 'success', 1800);
    }
    if (input.name === 'speed') {
      saveSettings({ speed: input.value as never });
      say(SAMPLE_TEXT, SAMPLE_CLIP);
    }
  });
  dialog.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-voice-preview]');
    if (!btn) return;
    e.preventDefault();
    const v = voices.find((x) => x.id === btn.dataset.voicePreview);
    if (v) say(SAMPLE_TEXT, SAMPLE_CLIP, {}, v);
  });
}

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

  const due = getSrsStats(state).dueToday;
  document.querySelectorAll<HTMLElement>('[data-review-count]').forEach((el) => {
    el.hidden = due === 0;
    el.textContent = due > 99 ? '99+' : String(due);
    el.title = `${due}`;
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

  document.querySelectorAll<HTMLElement>('[data-phrase-status]').forEach((el) => {
    const n = state.phrases[el.dataset.phraseStatus ?? '']?.roles.length ?? 0;
    el.classList.remove('bg-ink-100', 'text-ink-500', 'bg-leaf-100', 'text-leaf-700', 'bg-sun-100', 'text-sun-700');
    el.classList.add(...(n >= 2 ? ['bg-leaf-100', 'text-leaf-700'] : n === 1 ? ['bg-sun-100', 'text-sun-700'] : ['bg-ink-100', 'text-ink-500']));
    el.innerHTML = n >= 2 ? `✓ ${bi('phrases.bothPlayed')}` : n === 1 ? bi('phrases.onePlayed') : bi('phrases.notStarted');
  });
}

hydrate(loadProgress());
window.addEventListener(PROGRESS_EVENT, (e) => hydrate((e as CustomEvent<ProgressState>).detail));
