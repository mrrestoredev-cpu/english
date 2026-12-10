/**
 * Multiple-choice quiz engine for /quiz.
 * Question types:
 *  - image   : picture → choose the English word   (image-based)
 *  - meaning : English word → choose the Vietnamese meaning
 *  - english : Vietnamese → choose the English word
 *  - listen  : hear the word → choose the English word (only if speech works)
 */
import type { CategorySlug, Localized, QuizResult } from '../types';
import type { WordSummary as ClientWord } from '../data/vocabulary';
import { bi, biText, escapeHtml, tr } from './i18n';
import { toast } from './toast';
import { addQuizResult, loadProgress, srsLapse } from './progress';
import { preloadClip, say } from './speech';
import { loadWords } from './words';

export const QUESTIONS_PER_QUIZ = 10;
const OPTIONS = 4;

type QType = 'image' | 'meaning' | 'english' | 'listen';

export interface Question {
  type: QType;
  answer: ClientWord;
  options: ClientWord[];
}

interface QuizData {
  categories: { slug: CategorySlug; name: Localized; icon: string }[];
}

/* ---------------------------- pure helpers ---------------------------- */

export function shuffle<T>(arr: T[], rand: () => number = Math.random): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Build a quiz. Distractors come from the same category when possible. */
export function buildQuiz(
  all: ClientWord[],
  category: CategorySlug | 'all',
  { count = QUESTIONS_PER_QUIZ, withListening = true, rand = Math.random } = {},
): Question[] {
  const pool = category === 'all' ? all : all.filter((w) => w.category === category);
  const picked = shuffle(pool, rand).slice(0, Math.min(count, pool.length));
  const types: QType[] = withListening ? ['image', 'meaning', 'english', 'listen'] : ['image', 'meaning', 'english'];
  const typeSeq = shuffle(
    Array.from({ length: picked.length }, (_, i) => types[i % types.length]!),
    rand,
  );

  return picked.map((answer, i) => {
    const sameCat = all.filter((w) => w.category === answer.category && w.id !== answer.id);
    const others = all.filter((w) => w.category !== answer.category);
    const type = typeSeq[i]!;
    const label = (w: ClientWord) => (type === 'meaning' ? w.vietnamese : w.english).toLowerCase();
    const seen = new Set([label(answer)]);
    const distractors: ClientWord[] = [];
    for (const w of [...shuffle(sameCat, rand), ...shuffle(others, rand)]) {
      if (distractors.length >= OPTIONS - 1) break;
      if (seen.has(label(w))) continue;
      seen.add(label(w));
      distractors.push(w);
    }
    return { type, answer, options: shuffle([answer, ...distractors], rand) };
  });
}

export function resultMessageKey(score: number, total: number) {
  const r = total ? score / total : 0;
  if (r === 1) return 'quiz.msgPerfect' as const;
  if (r >= 0.8) return 'quiz.msgGreat' as const;
  if (r >= 0.5) return 'quiz.msgGood' as const;
  return 'quiz.msgTry' as const;
}

export function starsFor(score: number, total: number): number {
  const r = total ? score / total : 0;
  return r >= 0.9 ? 3 : r >= 0.6 ? 2 : r > 0 ? 1 : 0;
}

/* ------------------------------- UI ---------------------------------- */

export function initQuiz(): void {
  let data: QuizData;
  try {
    data = JSON.parse(document.getElementById('quiz-data')?.textContent ?? '') as QuizData;
  } catch {
    return;
  }
  const catName = (slug: string) => data.categories.find((c) => c.slug === slug)?.name;

  const screens = {
    setup: document.querySelector<HTMLElement>('[data-quiz-screen="setup"]')!,
    play: document.querySelector<HTMLElement>('[data-quiz-screen="play"]')!,
    result: document.querySelector<HTMLElement>('[data-quiz-screen="result"]')!,
  };
  const form = document.querySelector<HTMLFormElement>('[data-quiz-setup]')!;
  const q = (sel: string) => document.querySelector<HTMLElement>(sel)!;
  const counter = q('[data-quiz-counter]');
  const scoreEl = q('[data-quiz-score]');
  const progress = q('#quiz-progress');
  const promptText = q('[data-quiz-prompt-text]');
  const prompt = q('[data-quiz-prompt]');
  const optionBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-quiz-option]'));
  const feedback = q('[data-quiz-feedback]');
  const feedbackText = q('[data-feedback-text]');
  const nextBtn = q('[data-quiz-next]') as HTMLButtonElement;

  let category: CategorySlug | 'all' = 'all';
  let questions: Question[] = [];
  let current = 0;
  let score = 0;
  let answered = false;
  let mistakes: Question[] = [];

  // Pre-select category from ?category=slug
  const param = new URLSearchParams(location.search).get('category');
  if (param && data.categories.some((c) => c.slug === param)) {
    const radio = form.querySelector<HTMLInputElement>(`input[value="${CSS.escape(param)}"]`);
    if (radio) radio.checked = true;
  }

  function show(name: keyof typeof screens) {
    for (const [k, el] of Object.entries(screens)) el.hidden = k !== name;
  }

  function renderHistory() {
    const list = q('[data-quiz-history]');
    const history = loadProgress().quizHistory.slice(0, 6);
    q('[data-quiz-history-empty]').hidden = history.length > 0;
    list.innerHTML = history
      .map((r: QuizResult) => {
        const name = r.category === 'all' ? null : catName(r.category);
        const label = name ? biText(name) : bi('quiz.allTopics');
        const pct = Math.round((r.score / r.total) * 100);
        const color = pct >= 80 ? 'bg-leaf-100 text-leaf-700' : pct >= 50 ? 'bg-sun-100 text-sun-700' : 'bg-danger-100 text-danger-600';
        const date = new Date(r.at).toLocaleDateString(document.documentElement.lang === 'en' ? 'en-GB' : 'vi-VN');
        return `<li class="flex items-center justify-between gap-3 rounded-2xl bg-ink-50 px-4 py-3">
          <span class="min-w-0"><span class="block truncate font-extrabold">${label}</span><span class="text-sm text-ink-500">${date}</span></span>
          <span class="badge ${color} text-sm">${r.score}/${r.total}</span></li>`;
      })
      .join('');
    const all = loadProgress().quizHistory;
    const best = all.reduce<QuizResult | null>((b, r) => (!b || r.score / r.total > b.score / b.total ? r : b), null);
    q('[data-quiz-best]').innerHTML = best ? `${bi('quiz.best')}: ${best.score}/${best.total}` : '';
  }

  async function start(cat: CategorySlug | 'all') {
    category = cat;
    const submit = form.querySelector<HTMLButtonElement>('button[type=submit]');
    if (submit) submit.disabled = true;
    let words: ClientWord[];
    try {
      words = await loadWords();
    } catch {
      if (submit) submit.disabled = false;
      toast(bi('quiz.loadError'), 'warning', 4000);
      return;
    }
    if (submit) submit.disabled = false;
    questions = buildQuiz(words, cat, { withListening: typeof Audio !== 'undefined' });
    questions.forEach((qq) => preloadClip(qq.answer.audio));
    current = 0;
    score = 0;
    mistakes = [];
    progress.setAttribute('aria-valuemax', String(questions.length));
    show('play');
    renderQuestion();
    screens.play.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderQuestion() {
    const item = questions[current]!;
    const w = item.answer;
    answered = false;
    counter.innerHTML = bi('quiz.questionOf', { i: current + 1, n: questions.length });
    scoreEl.innerHTML = bi('quiz.score', { n: score });
    progress.setAttribute('aria-valuenow', String(current));
    const fill = progress.querySelector<HTMLElement>('[data-progress-fill]');
    if (fill) fill.style.width = `${Math.round((current / questions.length) * 100)}%`;

    feedback.hidden = true;
    feedback.className = feedback.className.replace(/\bbg-\S+/g, '').trim();

    switch (item.type) {
      case 'image':
        promptText.innerHTML = bi('quiz.qImage');
        prompt.innerHTML = `<img src="${escapeHtml(w.image)}" alt="" width="176" height="176" class="size-40 sm:size-44" />`;
        break;
      case 'meaning':
        promptText.innerHTML = bi('quiz.qMeaning');
        prompt.innerHTML = `<div class="flex flex-col items-center gap-3"><p class="text-5xl font-black text-ink-900" lang="en">${escapeHtml(w.english)}</p>
          <button type="button" class="btn btn-secondary btn-sm" data-speak="${escapeHtml(w.english)}" data-audio="${escapeHtml(w.audio)}">🔊 ${bi('common.listen')}</button></div>`;
        break;
      case 'english':
        promptText.innerHTML = bi('quiz.qEnglish');
        prompt.innerHTML = `<p class="text-4xl font-black text-brand-700" lang="vi">${escapeHtml(w.vietnamese)}</p>`;
        break;
      case 'listen':
        promptText.innerHTML = bi('quiz.qListen');
        prompt.innerHTML = `<button type="button" class="btn btn-primary btn-lg size-28 rounded-full text-5xl" data-speak="${escapeHtml(w.english)}" data-audio="${escapeHtml(w.audio)}" aria-label="${escapeHtml(tr('quiz.playAgain'))}">🔊</button>`;
        window.setTimeout(() => say(w.english, w.audio), 350);
        break;
    }

    optionBtns.forEach((btn, i) => {
      const opt = item.options[i];
      btn.hidden = !opt;
      if (!opt) return;
      btn.disabled = false;
      btn.removeAttribute('data-state');
      btn.dataset.id = opt.id;
      const label = btn.querySelector<HTMLElement>('[data-option-label]')!;
      label.textContent = item.type === 'meaning' ? opt.vietnamese : opt.english;
      label.lang = item.type === 'meaning' ? 'vi' : 'en';
    });
    optionBtns[0]?.focus({ preventScroll: true });
  }

  function answer(btn: HTMLButtonElement) {
    if (answered) return;
    answered = true;
    const item = questions[current]!;
    const correct = btn.dataset.id === item.answer.id;
    if (correct) score++;
    else {
      mistakes.push(item);
      srsLapse(item.answer.id); // review this word today
    }

    optionBtns.forEach((b) => {
      b.disabled = true;
      if (b.dataset.id === item.answer.id) b.dataset.state = 'correct';
      else if (b === btn) b.dataset.state = 'wrong';
      else b.dataset.state = 'dim';
    });

    const answerLabel = item.type === 'meaning' ? item.answer.vietnamese : item.answer.english;
    feedbackText.innerHTML = correct ? bi('quiz.correct') : bi('quiz.wrong', { answer: answerLabel });
    feedback.classList.add(correct ? 'bg-leaf-50' : 'bg-danger-50');
    feedbackText.className = `font-extrabold ${correct ? 'text-leaf-700' : 'text-danger-600'}`;
    nextBtn.innerHTML = current === questions.length - 1 ? `${bi('quiz.finish')} 🏁` : `${bi('quiz.next')} <span aria-hidden="true">→</span>`;
    feedback.hidden = false;
    scoreEl.innerHTML = bi('quiz.score', { n: score });
    nextBtn.focus({ preventScroll: true });
    if (correct) say(item.answer.english, item.answer.audio);
  }

  function finish() {
    addQuizResult(category, score, questions.length);
    const total = questions.length;
    const stars = starsFor(score, total);
    q('[data-result-score]').innerHTML = bi('quiz.resultScore', { score, total });
    q('[data-result-message]').innerHTML = bi(resultMessageKey(score, total));
    q('[data-result-emoji]').textContent = stars === 3 ? '🏆' : stars === 2 ? '🎉' : stars === 1 ? '👍' : '💪';
    q('[data-result-stars]').innerHTML = [1, 2, 3].map((i) => `<span class="${i <= stars ? '' : 'opacity-20 grayscale'}">⭐</span>`).join('');
    const study = q('[data-quiz-study]') as HTMLAnchorElement;
    study.href = category === 'all' ? '/vocabulary' : `/vocabulary/${category}`;

    const review = q('[data-result-review]');
    q('[data-result-perfect]').hidden = mistakes.length > 0;
    review.innerHTML = mistakes
      .map(
        ({ answer: w }) => `<li class="card flex items-center gap-4 p-4">
          <img src="${escapeHtml(w.image)}" alt="" width="64" height="64" loading="lazy" class="size-16 shrink-0" />
          <div class="min-w-0 flex-1"><p class="text-lg font-black" lang="en">${escapeHtml(w.english)} <span class="whitespace-nowrap text-sm font-semibold text-ink-400">${escapeHtml(w.phonetic)}</span></p>
          <p class="font-bold text-brand-700" lang="vi">${escapeHtml(w.vietnamese)}</p></div>
          <button type="button" class="btn btn-secondary btn-icon size-11 shrink-0" data-speak="${escapeHtml(w.english)}" data-audio="${escapeHtml(w.audio)}" aria-label="${escapeHtml(tr('common.listen'))}: ${escapeHtml(w.english)}">🔊</button>
        </li>`,
      )
      .join('');
    show('result');
    renderHistory();
    const heading = q('#result-title');
    heading.focus({ preventScroll: true });
    screens.result.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Events
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = new FormData(form).get('category');
    const cat = typeof value === 'string' && data.categories.some((c) => c.slug === value) ? (value as CategorySlug) : 'all';
    void start(cat);
  });
  optionBtns.forEach((b) => b.addEventListener('click', () => answer(b)));
  nextBtn.addEventListener('click', () => {
    if (current < questions.length - 1) {
      current++;
      renderQuestion();
    } else finish();
  });
  q('[data-quiz-retry]').addEventListener('click', () => void start(category));
  q('[data-quiz-change]').addEventListener('click', () => {
    show('setup');
    renderHistory();
    screens.setup.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Number keys 1–4 / A–D choose an answer.
  document.addEventListener('keydown', (e) => {
    if (screens.play.hidden || answered || e.altKey || e.ctrlKey || e.metaKey) return;
    const map: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
    const idx = map[e.key.toLowerCase()];
    if (idx !== undefined && optionBtns[idx] && !optionBtns[idx].hidden) {
      e.preventDefault();
      answer(optionBtns[idx]);
    }
  });

  window.addEventListener('ek:langchange', renderHistory);
  renderHistory();
}
