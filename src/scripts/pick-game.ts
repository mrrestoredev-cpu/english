/**
 * Tiny reusable "pick the right answer" game used by /alphabet and /ipa.
 * The page supplies a round generator; this module handles the UI,
 * scoring, feedback, results and retry. Markup: src/components/PickGame.astro.
 */
import { bi } from './i18n';

export interface PickRound {
  /** HTML shown above the options */
  prompt: string;
  options: { html: string; lang?: string }[];
  answer: number;
  /** e.g. play audio when the round appears */
  onShow?: () => void;
  /** called after answering (e.g. say the correct word) */
  onAnswer?: (correct: boolean) => void;
  /** extra HTML shown with the feedback (e.g. the full word) */
  explain?: string;
}

export interface PickGameOptions {
  rounds: number;
  /** May be async (e.g. data loaded lazily). Called once per game. */
  makeRounds: (n: number) => PickRound[] | Promise<PickRound[]>;
}

export function initPickGame(root: HTMLElement, opts: PickGameOptions): void {
  const q = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const screens = { intro: q('[data-pg-screen="intro"]'), play: q('[data-pg-screen="play"]'), result: q('[data-pg-screen="result"]') };
  const counter = q('[data-pg-counter]');
  const scoreEl = q('[data-pg-score]');
  const bar = q('[data-pg-bar]');
  const prompt = q('[data-pg-prompt]');
  const options = q('[data-pg-options]');
  const feedback = q('[data-pg-feedback]');
  const feedbackText = q('[data-pg-feedback-text]');
  const next = q<HTMLButtonElement>('[data-pg-next]');

  let rounds: PickRound[] = [];
  let i = 0;
  let score = 0;
  let answered = false;

  const show = (name: keyof typeof screens) => {
    for (const [k, el] of Object.entries(screens)) el.hidden = k !== name;
  };

  async function start() {
    const btns = root.querySelectorAll<HTMLButtonElement>('[data-pg-start]');
    btns.forEach((b) => (b.disabled = true));
    try {
      rounds = await opts.makeRounds(opts.rounds);
    } finally {
      btns.forEach((b) => (b.disabled = false));
    }
    i = 0;
    score = 0;
    show('play');
    render();
    screens.play.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function render() {
    const r = rounds[i]!;
    answered = false;
    counter.innerHTML = bi('quiz.questionOf', { i: i + 1, n: rounds.length });
    scoreEl.innerHTML = bi('quiz.score', { n: score });
    bar.style.width = `${Math.round((i / rounds.length) * 100)}%`;
    feedback.hidden = true;
    prompt.innerHTML = r.prompt;
    options.innerHTML = r.options
      .map(
        (o, k) =>
          `<button type="button" class="quiz-option min-h-16 rounded-2xl border-2 border-ink-200 bg-white px-3 py-3 text-2xl font-black text-ink-800 shadow-[0_3px_0_var(--color-ink-200)] transition hover:border-brand-400 hover:bg-brand-50 disabled:cursor-default" data-k="${k}"${o.lang ? ` lang="${o.lang}"` : ''}>${o.html}</button>`,
      )
      .join('');
    options.querySelectorAll<HTMLButtonElement>('[data-k]').forEach((b) => b.addEventListener('click', () => answer(Number(b.dataset.k))));
    r.onShow?.();
  }

  function answer(k: number) {
    if (answered) return;
    answered = true;
    const r = rounds[i]!;
    const ok = k === r.answer;
    if (ok) score++;
    options.querySelectorAll<HTMLButtonElement>('[data-k]').forEach((b) => {
      const idx = Number(b.dataset.k);
      b.disabled = true;
      b.dataset.state = idx === r.answer ? 'correct' : idx === k ? 'wrong' : 'dim';
    });
    feedback.className = feedback.className.replace(/\bbg-\S+/g, '').trim();
    feedback.classList.add(ok ? 'bg-leaf-50' : 'bg-danger-50');
    feedbackText.innerHTML = `<p class="font-black ${ok ? 'text-leaf-700' : 'text-danger-600'}">${ok ? bi('quiz.correct') : bi('grammar.wrong')}</p>${r.explain ?? ''}`;
    next.innerHTML = i === rounds.length - 1 ? `${bi('quiz.finish')} 🏁` : `${bi('quiz.next')} <span aria-hidden="true">→</span>`;
    feedback.hidden = false;
    scoreEl.innerHTML = bi('quiz.score', { n: score });
    r.onAnswer?.(ok);
    next.focus({ preventScroll: true });
  }

  function finish() {
    const total = rounds.length;
    const ratio = total ? score / total : 0;
    const stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : ratio > 0 ? 1 : 0;
    q('[data-pg-result-score]').innerHTML = bi('quiz.resultScore', { score, total });
    q('[data-pg-result-stars]').innerHTML = [1, 2, 3].map((n) => `<span class="${n <= stars ? '' : 'opacity-20 grayscale'}">⭐</span>`).join('');
    q('[data-pg-result-message]').innerHTML = bi(ratio === 1 ? 'quiz.msgPerfect' : ratio >= 0.8 ? 'quiz.msgGreat' : ratio >= 0.5 ? 'quiz.msgGood' : 'quiz.msgTry');
    show('result');
  }

  root.querySelectorAll('[data-pg-start]').forEach((b) => b.addEventListener('click', () => void start()));
  next.addEventListener('click', () => {
    if (i < rounds.length - 1) {
      i++;
      render();
    } else finish();
  });
  root.addEventListener('keydown', (e) => {
    if (screens.play.hidden || answered) return;
    const idx = ['1', '2', '3', '4'].indexOf(e.key);
    if (idx >= 0 && idx < rounds[i]!.options.length) {
      e.preventDefault();
      answer(idx);
    }
  });
}
