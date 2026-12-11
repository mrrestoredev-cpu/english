/**
 * Interactive flashcards for /vocabulary/[slug].
 * Data comes from <script type="application/json" id="lesson-data">.
 */
import type { CategorySlug } from '../types';
import type { ClientWord } from '../data/vocabulary';
import { bi } from './i18n';
import { loadProgress, PROGRESS_EVENT, recordStudy, toggleLearned } from './progress';
import { preloadClip, say } from './speech';
import { toast } from './toast';

interface LessonData {
  category: CategorySlug;
  words: ClientWord[];
}

function readData(): LessonData | null {
  try {
    const el = document.getElementById('lesson-data');
    const data = JSON.parse(el?.textContent ?? '') as LessonData;
    return Array.isArray(data.words) && data.words.length ? data : null;
  } catch {
    return null;
  }
}

export function initFlashcards(): void {
  const data = readData();
  const card = document.querySelector<HTMLElement>('[data-flashcard]');
  if (!data || !card) return;

  const { words, category } = data;
  const ids = words.map((w) => w.id);
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector<T>(sel)!;

  const el = {
    front: $('[data-fc-front]'),
    back: $('[data-fc-back]'),
    image: $<HTMLImageElement>('[data-fc-image]'),
    english: $('[data-fc-english]'),
    englishBack: $('[data-fc-english-back]'),
    phonetic: $('[data-fc-phonetic]'),
    vietnamese: $('[data-fc-vietnamese]'),
    example: $('[data-fc-example]'),
    exampleVi: $('[data-fc-example-vi]'),
    speakWord: $('[data-fc-speak-word]'),
    speakExample: $('[data-fc-speak-example]'),
    badge: $('[data-fc-learned-badge]'),
    prev: $<HTMLButtonElement>('[data-fc-prev]'),
    next: $<HTMLButtonElement>('[data-fc-next]'),
    flip: $<HTMLButtonElement>('[data-fc-flip]'),
    learn: $<HTMLButtonElement>('[data-fc-learn]'),
    learnOn: $('[data-fc-learn-on]'),
    learnOff: $('[data-fc-learn-off]'),
    posText: $('[data-fc-position-text]'),
    learnedText: $('[data-fc-learned-text]'),
    posBar: $('#fc-position'),
    learnedBar: $('#fc-learned'),
    complete: $('[data-fc-complete]'),
  };

  let index = 0;
  let flipped = false;

  const hashIndex = ids.indexOf(decodeURIComponent(location.hash.slice(1)));
  if (hashIndex >= 0) index = hashIndex;

  function setBar(bar: HTMLElement, value: number, max: number) {
    bar.setAttribute('aria-valuenow', String(value));
    bar.setAttribute('aria-valuemax', String(max));
    const fill = bar.querySelector<HTMLElement>('[data-progress-fill]');
    if (fill) fill.style.width = `${max ? Math.round((value / max) * 100) : 0}%`;
  }

  function setFlipped(v: boolean) {
    flipped = v;
    card!.classList.toggle('is-flipped', v);
    el.flip.setAttribute('aria-pressed', String(v));
    // Hidden face must not be focusable or read by screen readers.
    el.front.toggleAttribute('inert', v);
    el.back.toggleAttribute('inert', !v);
  }

  function renderProgress() {
    const state = loadProgress();
    const learnedSet = new Set(state.learnedWords);
    const learnedCount = ids.filter((id) => learnedSet.has(id)).length;
    const w = words[index]!;
    const isLearned = learnedSet.has(w.id);

    el.posText.innerHTML = bi('lesson.cardOf', { i: index + 1, n: words.length });
    el.learnedText.innerHTML = bi('lesson.learnedOf', { i: learnedCount, n: words.length });
    setBar(el.posBar, index + 1, words.length);
    setBar(el.learnedBar, learnedCount, words.length);

    el.badge.hidden = !isLearned;
    el.learn.setAttribute('aria-pressed', String(isLearned));
    el.learn.classList.toggle('btn-success', !isLearned);
    el.learn.classList.toggle('btn-secondary', isLearned);
    el.learnOn.hidden = !isLearned;
    el.learnOff.hidden = isLearned;
    el.complete.hidden = learnedCount !== words.length;

    // Highlight current card in the word list.
    document.querySelectorAll<HTMLElement>('[data-jump]').forEach((b) => {
      const current = Number(b.dataset.jump) === index;
      b.closest('article')?.classList.toggle('ring-4', current);
      b.closest('article')?.classList.toggle('ring-brand-300', current);
      if (current) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
  }

  function render() {
    const w = words[index]!;
    setFlipped(false);
    el.image.src = w.image;
    el.image.alt = w.english;
    el.english.textContent = w.english;
    el.englishBack.textContent = w.english;
    el.phonetic.textContent = w.phonetic;
    el.vietnamese.textContent = w.vietnamese;
    el.example.textContent = w.example;
    el.exampleVi.textContent = w.exampleTranslation;
    el.speakWord.dataset.speak = w.english;
    el.speakWord.dataset.audio = w.audio;
    el.speakExample.dataset.speak = w.example;
    el.speakExample.dataset.audio = w.exampleAudio;
    preloadClip(w.audio);
    el.prev.disabled = index === 0;
    el.next.disabled = index === words.length - 1;
    renderProgress();
    recordStudy(w.id);
    window.dispatchEvent(new CustomEvent('ek:card', { detail: w }));
    history.replaceState(null, '', `#${w.id}`);
    // Preload neighbours for instant navigation.
    for (const n of [index + 1, index - 1]) if (words[n]) new Image().src = words[n].image;
  }

  function go(i: number) {
    if (i < 0 || i >= words.length || i === index) return;
    index = i;
    render();
  }

  // A link to another word of this topic (e.g. from word search) only changes the hash.
  window.addEventListener('hashchange', () => {
    const i = ids.indexOf(decodeURIComponent(location.hash.slice(1)));
    if (i >= 0) {
      go(i);
      document.getElementById('main')?.scrollIntoView({ block: 'start' });
    }
  });

  function toggleLearn() {
    const w = words[index]!;
    const { learned, lessonCompleted } = toggleLearned(w.id, category, ids);
    if (learned) {
      toast(bi('lesson.learnedToast', { word: w.english }), 'success', 2000);
      if (lessonCompleted) toast(bi('lesson.completeTitle'), 'success', 4500);
      else if (index < words.length - 1) window.setTimeout(() => go(index + 1), 450);
    }
    renderProgress();
  }

  // Events
  card.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('button')) return; // speak buttons
    setFlipped(!flipped);
  });
  el.flip.addEventListener('click', () => setFlipped(!flipped));
  el.prev.addEventListener('click', () => go(index - 1));
  el.next.addEventListener('click', () => go(index + 1));
  el.learn.addEventListener('click', toggleLearn);

  document.querySelectorAll<HTMLElement>('[data-jump]').forEach((b) =>
    b.addEventListener('click', () => {
      go(Number(b.dataset.jump));
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }),
  );

  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t instanceof Element && t.closest('input, textarea, select, [contenteditable="true"]')) return;
    switch (e.key) {
      case 'ArrowLeft':
        go(index - 1);
        break;
      case 'ArrowRight':
        go(index + 1);
        break;
      case 'f':
      case 'F':
        setFlipped(!flipped);
        break;
      case 's':
      case 'S':
        if (flipped) say(words[index]!.example, words[index]!.exampleAudio);
        else say(words[index]!.english, words[index]!.audio);
        break;
      case 'l':
      case 'L':
        toggleLearn();
        break;
      default:
        return;
    }
    e.preventDefault();
  });

  // Swipe on touch screens.
  let startX = 0;
  let startY = 0;
  card.addEventListener('touchstart', (e) => {
    startX = e.touches[0]!.clientX;
    startY = e.touches[0]!.clientY;
  }, { passive: true });
  card.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0]!.clientX - startX;
    const dy = e.changedTouches[0]!.clientY - startY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      go(dx < 0 ? index + 1 : index - 1);
    }
  });

  window.addEventListener(PROGRESS_EVENT, renderProgress);

  render();
  if (hashIndex >= 0) card.scrollIntoView({ block: 'center' });
}
