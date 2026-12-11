/**
 * Grammar practice engine for /grammar/[slug].
 * Exercise types: choose (fill the gap), order (build the sentence),
 * picture (match sentence → picture), speak (say the sentence).
 * Data comes from <script type="application/json" id="grammar-data">.
 */
import { bi, escapeHtml, tr } from './i18n';
import { addGrammarResult } from './progress';
import { isRecognitionSupported, grantConsent, hasConsent, listenOnce, stopListening } from './speaking';
import { scoreSentence } from './pronunciation';
import { preloadClip, say } from './speech';
import { shuffle } from './quiz';

export type ResolvedExercise =
  | { type: 'choose'; prompt: string; options: string[]; answer: string; sentence: string; vi: string; audio: string; image?: string }
  | { type: 'order'; sentence: string; vi: string; audio: string; image?: string }
  | { type: 'picture'; sentence: string; vi: string; audio: string; images: string[] }
  | { type: 'speak'; sentence: string; vi: string; audio: string; image?: string };

interface GrammarData {
  slug: string;
  exercises: ResolvedExercise[];
}

/** Split "The apples are red." → tokens ["The","apples","are","red"] + "." */
export function tokenize(sentence: string): { tokens: string[]; end: string } {
  const m = sentence.trim().match(/^(.*?)([.!?]*)$/)!;
  return { tokens: m[1]!.split(/\s+/).filter(Boolean), end: m[2] ?? '' };
}

export function initGrammarPractice(): void {
  let data: GrammarData;
  try {
    data = JSON.parse(document.getElementById('grammar-data')?.textContent ?? '') as GrammarData;
  } catch {
    return;
  }
  const root = document.querySelector<HTMLElement>('[data-gp]');
  if (!root) return;
  const q = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const screens = { intro: q('[data-gp-screen="intro"]'), play: q('[data-gp-screen="play"]'), result: q('[data-gp-screen="result"]') };
  const counter = q('[data-gp-counter]');
  const scoreEl = q('[data-gp-score]');
  const bar = q('#gp-progress');
  const label = q('[data-gp-label]');
  const image = q<HTMLImageElement>('[data-gp-image]');
  const area = q('[data-gp-area]');
  const feedback = q('[data-gp-feedback]');
  const feedbackText = q('[data-gp-feedback-text]');
  const nextBtn = q<HTMLButtonElement>('[data-gp-next]');

  let items: ResolvedExercise[] = [];
  let i = 0;
  let score = 0;
  let counted = 0; // exercises that count towards the total (skipped speaking doesn't)
  let answered = false;
  let mistakes: ResolvedExercise[] = [];

  const show = (name: keyof typeof screens) => {
    for (const [k, el] of Object.entries(screens)) el.hidden = k !== name;
  };

  function start() {
    items = data.exercises.slice();
    i = 0;
    score = 0;
    counted = 0;
    mistakes = [];
    items.forEach((ex) => preloadClip(ex.audio));
    show('play');
    render();
    screens.play.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function setProgress() {
    counter.innerHTML = bi('quiz.questionOf', { i: i + 1, n: items.length });
    scoreEl.innerHTML = bi('quiz.score', { n: score });
    bar.setAttribute('aria-valuenow', String(i));
    bar.setAttribute('aria-valuemax', String(items.length));
    const fill = bar.querySelector<HTMLElement>('[data-progress-fill]');
    if (fill) fill.style.width = `${Math.round((i / items.length) * 100)}%`;
  }

  const sentenceBlock = (ex: ResolvedExercise) =>
    `<span class="font-extrabold" lang="en">${escapeHtml(ex.sentence)}</span>
     <button type="button" class="btn btn-ghost btn-icon size-10 min-h-10 min-w-10" data-speak="${escapeHtml(ex.sentence)}" data-audio="${escapeHtml(ex.audio)}" aria-label="${escapeHtml(tr('common.listen'))}">🔊</button>`;

  /** Mark the current exercise; `correct === null` = skipped (not counted). */
  function finishItem(correct: boolean | null, extra = '') {
    if (answered) return;
    answered = true;
    const ex = items[i]!;
    if (correct !== null) {
      counted++;
      if (correct) score++;
      else mistakes.push(ex);
    }
    feedback.className = feedback.className.replace(/\bbg-\S+/g, '').trim();
    feedback.classList.add(correct === null ? 'bg-ink-50' : correct ? 'bg-leaf-50' : 'bg-danger-50');
    const head = correct === null ? bi('grammar.speakSkipped') : correct ? bi('quiz.correct') : bi('grammar.wrong');
    const color = correct === null ? 'text-ink-600' : correct ? 'text-leaf-700' : 'text-danger-600';
    feedbackText.innerHTML = `<p class="font-black ${color}">${head}</p>${extra}
      <p class="mt-1 flex flex-wrap items-center gap-1 text-ink-700"><span class="font-bold">${bi('grammar.correctSentence')}</span> ${sentenceBlock(ex)}</p>`;
    nextBtn.innerHTML = i === items.length - 1 ? `${bi('quiz.finish')} 🏁` : `${bi('quiz.next')} <span aria-hidden="true">→</span>`;
    feedback.hidden = false;
    scoreEl.innerHTML = bi('quiz.score', { n: score });
    if (ex.type !== 'speak' && correct !== null) say(ex.sentence, ex.audio);
    nextBtn.focus({ preventScroll: true });
  }

  function render() {
    const ex = items[i]!;
    answered = false;
    feedback.hidden = true;
    setProgress();
    const img = ex.type === 'picture' ? undefined : ex.image;
    image.hidden = !img;
    if (img) image.src = img;

    switch (ex.type) {
      case 'choose':
        return renderChoose(ex);
      case 'order':
        return renderOrder(ex);
      case 'picture':
        return renderPicture(ex);
      case 'speak':
        return renderSpeak(ex);
    }
  }

  function renderChoose(ex: Extract<ResolvedExercise, { type: 'choose' }>) {
    label.innerHTML = bi('grammar.qChoose');
    const [before, after] = ex.prompt.split('___');
    area.innerHTML = `
      <p class="text-center text-3xl font-black leading-snug text-ink-900" lang="en">${escapeHtml(before ?? '')}<span data-gap class="mx-1 inline-block min-w-20 border-b-4 border-dashed border-brand-300 px-2 text-brand-600">&nbsp;</span>${escapeHtml(after ?? '')}</p>
      <p class="mt-2 text-center text-ink-500" lang="vi">${escapeHtml(ex.vi)}</p>
      <div class="mt-6 grid gap-3 ${ex.options.length > 2 ? 'sm:grid-cols-3' : 'grid-cols-2'}">
        ${ex.options
          .map(
            (o) => `<button type="button" class="quiz-option min-h-16 rounded-2xl border-2 border-ink-200 bg-white px-4 py-3 text-xl font-black text-ink-800 shadow-[0_3px_0_var(--color-ink-200)] transition hover:border-brand-400 hover:bg-brand-50 disabled:cursor-default" data-opt="${escapeHtml(o)}" lang="en">${escapeHtml(o)}</button>`,
          )
          .join('')}
      </div>`;
    const btns = Array.from(area.querySelectorAll<HTMLButtonElement>('[data-opt]'));
    btns.forEach((b) =>
      b.addEventListener('click', () => {
        if (answered) return;
        const ok = b.dataset.opt === ex.answer;
        btns.forEach((x) => {
          x.disabled = true;
          x.dataset.state = x.dataset.opt === ex.answer ? 'correct' : x === b ? 'wrong' : 'dim';
        });
        const gap = area.querySelector<HTMLElement>('[data-gap]')!;
        gap.textContent = ex.answer;
        gap.classList.replace('border-dashed', 'border-solid');
        finishItem(ok);
      }),
    );
    btns[0]?.focus({ preventScroll: true });
  }

  function renderOrder(ex: Extract<ResolvedExercise, { type: 'order' }>) {
    label.innerHTML = bi('grammar.qOrder');
    const { tokens, end } = tokenize(ex.sentence);
    let bank = shuffle(tokens.map((t, idx) => ({ t, idx })));
    if (bank.every((b, k) => b.idx === k) && tokens.length > 1) bank = [...bank.slice(1), bank[0]!];
    const picked: { t: string; idx: number }[] = [];

    area.innerHTML = `
      <p class="text-center text-ink-500" lang="vi">${escapeHtml(ex.vi)}</p>
      <div data-answer class="mt-4 flex min-h-16 flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50/50 p-3" aria-label="Your sentence"></div>
      <div data-bank class="mt-4 flex flex-wrap justify-center gap-2"></div>
      <div class="mt-5 flex justify-center gap-3">
        <button type="button" class="btn btn-secondary btn-sm" data-clear>${bi('grammar.clear')}</button>
        <button type="button" class="btn btn-primary btn-sm" data-check disabled>${bi('grammar.check')}</button>
      </div>`;
    const answerEl = area.querySelector<HTMLElement>('[data-answer]')!;
    const bankEl = area.querySelector<HTMLElement>('[data-bank]')!;
    const check = area.querySelector<HTMLButtonElement>('[data-check]')!;
    const chip = (w: { t: string; idx: number }, where: 'bank' | 'answer') =>
      `<button type="button" lang="en" class="rounded-xl border-2 ${where === 'bank' ? 'border-ink-200 bg-white' : 'border-brand-300 bg-white'} px-4 py-2 text-lg font-black text-ink-800 shadow-[0_3px_0_var(--color-ink-200)] transition hover:-translate-y-0.5" data-chip="${w.idx}" data-where="${where}">${escapeHtml(w.t)}</button>`;

    const draw = () => {
      answerEl.innerHTML = picked.length
        ? picked.map((w) => chip(w, 'answer')).join('') + `<span class="text-2xl font-black text-ink-400">${escapeHtml(end)}</span>`
        : `<span class="text-sm font-bold text-ink-400">…</span>`;
      bankEl.innerHTML = bank.filter((w) => !picked.includes(w)).map((w) => chip(w, 'bank')).join('');
      check.disabled = picked.length !== tokens.length || answered;
    };
    area.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-chip]');
      if (!btn || answered) return;
      const w = bank.find((b) => b.idx === Number(btn.dataset.chip))!;
      if (btn.dataset.where === 'bank') picked.push(w);
      else picked.splice(picked.indexOf(w), 1);
      draw();
      if (picked.length === tokens.length) check.focus({ preventScroll: true });
    });
    area.querySelector('[data-clear]')!.addEventListener('click', () => {
      if (answered) return;
      picked.length = 0;
      draw();
    });
    check.addEventListener('click', () => {
      const built = picked.map((w) => w.t.toLowerCase()).join(' ');
      const ok = built === tokens.map((t) => t.toLowerCase()).join(' ');
      answerEl.classList.remove('border-dashed', 'border-brand-200');
      answerEl.classList.add(ok ? 'border-leaf-500' : 'border-danger-500');
      check.disabled = true;
      answerEl.querySelectorAll('button').forEach((b) => (b.disabled = true));
      bankEl.querySelectorAll('button').forEach((b) => (b.disabled = true));
      finishItem(ok);
    });
    draw();
  }

  function renderPicture(ex: Extract<ResolvedExercise, { type: 'picture' }>) {
    label.innerHTML = bi('grammar.qPicture');
    const opts = shuffle(ex.images.map((src, idx) => ({ src, ok: idx === 0 })));
    area.innerHTML = `
      <p class="flex flex-wrap items-center justify-center gap-1 text-center text-2xl">${sentenceBlock(ex)}</p>
      <p class="mt-1 text-center text-ink-500" lang="vi">${escapeHtml(ex.vi)}</p>
      <div class="mt-5 grid grid-cols-3 gap-3">
        ${opts
          .map(
            (o, k) => `<button type="button" class="quiz-option rounded-2xl border-4 border-transparent bg-white p-1 shadow-soft transition hover:border-brand-300" data-pic="${o.ok ? 1 : 0}" aria-label="${escapeHtml(tr('quiz.answerLabel', { n: k + 1 }))}">
              <img src="${escapeHtml(o.src)}" alt="" width="160" height="160" class="aspect-square w-full" /></button>`,
          )
          .join('')}
      </div>`;
    const btns = Array.from(area.querySelectorAll<HTMLButtonElement>('[data-pic]'));
    btns.forEach((b) =>
      b.addEventListener('click', () => {
        if (answered) return;
        btns.forEach((x) => {
          x.disabled = true;
          x.dataset.state = x.dataset.pic === '1' ? 'correct' : x === b ? 'wrong' : 'dim';
        });
        finishItem(b.dataset.pic === '1');
      }),
    );
    window.setTimeout(() => say(ex.sentence, ex.audio), 300);
  }

  function renderSpeak(ex: Extract<ResolvedExercise, { type: 'speak' }>) {
    label.innerHTML = bi('grammar.qSpeak');
    const supported = isRecognitionSupported();
    area.innerHTML = `
      <p class="flex flex-wrap items-center justify-center gap-1 text-center text-3xl">${sentenceBlock(ex)}</p>
      <p class="mt-1 text-center text-ink-500" lang="vi">${escapeHtml(ex.vi)}</p>
      <div data-consent hidden class="mt-4 rounded-2xl border-2 border-sun-300 bg-sun-50 p-4 text-left">
        <p class="font-black text-sun-700">👨‍👩‍👧 ${bi('speak.consentTitle')}</p>
        <p class="mt-1 text-sm text-ink-700">${bi('speak.consentText')}</p>
        <button type="button" class="btn btn-accent btn-sm mt-3" data-consent-ok>${bi('speak.consentOk')}</button>
      </div>
      <p data-unsupported hidden class="mt-4 rounded-2xl bg-ink-50 p-4 text-center font-bold text-ink-600">${bi('speak.unsupported')}</p>
      <div data-mic-wrap class="mt-5 flex flex-col items-center gap-2">
        <button type="button" class="sp-mic" data-mic aria-pressed="false" aria-label="${escapeHtml(tr('speak.tapToSpeak'))}">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"></rect><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"></path></svg>
        </button>
        <p class="text-sm font-extrabold text-brand-700" data-mic-label>${bi('speak.tapToSpeak')}</p>
      </div>
      <div data-speak-result class="mt-3" aria-live="polite"></div>
      <div class="mt-4 flex justify-center gap-3">
        <button type="button" class="btn btn-secondary btn-sm" data-retry hidden>${bi('grammar.tryAgain')}</button>
        <button type="button" class="btn btn-ghost btn-sm" data-skip>${bi('grammar.skip')}</button>
      </div>`;
    const consent = area.querySelector<HTMLElement>('[data-consent]')!;
    const micWrap = area.querySelector<HTMLElement>('[data-mic-wrap]')!;
    const mic = area.querySelector<HTMLButtonElement>('[data-mic]')!;
    const micLabel = area.querySelector<HTMLElement>('[data-mic-label]')!;
    const out = area.querySelector<HTMLElement>('[data-speak-result]')!;
    const retry = area.querySelector<HTMLButtonElement>('[data-retry]')!;
    const skip = area.querySelector<HTMLButtonElement>('[data-skip]')!;
    let tried = false;

    if (!supported) {
      area.querySelector<HTMLElement>('[data-unsupported]')!.hidden = false;
      micWrap.hidden = true;
    } else if (!hasConsent()) {
      consent.hidden = false;
      micWrap.hidden = true;
    }
    area.querySelector('[data-consent-ok]')!.addEventListener('click', () => {
      grantConsent();
      consent.hidden = true;
      micWrap.hidden = false;
      mic.focus();
    });

    const listen = async () => {
      if (answered) return;
      if (mic.classList.contains('is-listening')) {
        stopListening(); // tap again = I'm done
        return;
      }
      mic.classList.add('is-listening');
      mic.setAttribute('aria-pressed', 'true');
      micLabel.innerHTML = bi('speak.listening');
      retry.hidden = true;
      const res = await listenOnce();
      mic.classList.remove('is-listening');
      mic.setAttribute('aria-pressed', 'false');
      micLabel.innerHTML = bi('speak.tapToSpeak');
      if (res.error) {
        const key =
          res.error === 'not-allowed' ? 'speak.notAllowed' : res.error === 'audio-capture' ? 'speak.noMic' : res.error === 'network' ? 'speak.network' : 'speak.noSpeech';
        out.innerHTML = `<p class="rounded-2xl bg-tangerine-50 p-3 text-center font-bold text-tangerine-600">${bi(key)}</p>`;
        return;
      }
      tried = true;
      const r = scoreSentence(ex.sentence, res.alternatives);
      const words = r.words
        .map((w) => (w.ok ? `<span class="text-leaf-700">${escapeHtml(w.text)}</span>` : `<span class="text-danger-600 underline decoration-wavy decoration-2 underline-offset-4">${escapeHtml(w.text)}</span>`))
        .join(' ');
      const heard = `<p class="mt-1 text-sm text-ink-600">${bi('speak.youSaid')} <span lang="en" class="font-bold">“${escapeHtml(r.heard)}”</span> (${bi('speak.score', { n: r.score })})</p>
        <p class="mt-1 text-lg font-extrabold" lang="en">${words}</p>`;
      if (r.grade !== 'retry') {
        out.innerHTML = '';
        micWrap.hidden = true;
        skip.hidden = true;
        finishItem(true, heard);
      } else {
        out.innerHTML = `<div class="rounded-2xl bg-danger-50 p-3 text-center"><p class="font-bold text-danger-600">${bi('speak.retry')}</p>${heard}</div>`;
        retry.hidden = false;
        skip.innerHTML = bi('quiz.next');
      }
    };
    mic.addEventListener('click', () => void listen());
    retry.addEventListener('click', () => void listen());
    skip.addEventListener('click', () => {
      micWrap.hidden = true;
      skip.hidden = true;
      retry.hidden = true;
      out.innerHTML = '';
      finishItem(tried ? false : null);
    });
  }

  function finish() {
    const total = counted;
    const result = addGrammarResult(data.slug, score, Math.max(total, 1));
    const passed = total > 0 && score / total >= 0.7;
    const r = total ? score / total : 0;
    const stars = r >= 0.9 ? 3 : r >= 0.7 ? 2 : r > 0 ? 1 : 0;
    q('[data-gp-result-emoji]').textContent = passed ? '🏆' : '💪';
    q('[data-gp-result-score]').innerHTML = bi('quiz.resultScore', { score, total });
    q('[data-gp-result-stars]').innerHTML = [1, 2, 3].map((k) => `<span class="${k <= stars ? '' : 'opacity-20 grayscale'}">⭐</span>`).join('');
    q('[data-gp-result-message]').innerHTML = `${bi(passed ? 'grammar.passed' : 'grammar.notPassed')}
      <span class="mt-1 block text-sm font-bold text-ink-500">${bi('grammar.best', { score: result.best, total: result.total })}</span>`;
    q('[data-gp-next-lesson]').hidden = !passed;
    const list = q('[data-gp-mistakes]');
    q('[data-gp-mistakes-wrap]').hidden = mistakes.length === 0;
    list.innerHTML = mistakes
      .map(
        (ex) => `<li class="flex flex-wrap items-center gap-2 rounded-2xl bg-ink-50 px-4 py-3">${sentenceBlock(ex)}
          <span class="w-full text-sm text-ink-500" lang="vi">${escapeHtml(ex.vi)}</span></li>`,
      )
      .join('');
    show('result');
    q('#gp-result-title').focus({ preventScroll: true });
    screens.result.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  q('[data-gp-start]').addEventListener('click', start);
  q('[data-gp-retry]').addEventListener('click', start);
  nextBtn.addEventListener('click', () => {
    if (i < items.length - 1) {
      i++;
      render();
    } else finish();
  });
}
