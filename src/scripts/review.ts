/**
 * Spaced-repetition review session (/review).
 * Words come from the Leitner schedule in progress.ts; each answer is graded
 * automatically (multiple choice) and moves the word between boxes.
 */
import type { WordSummary } from '../data/vocabulary';
import { bi, biLocalized, escapeHtml } from './i18n';
import { t } from '../i18n/ui';
import { dateKey, getDueIds, getSrsStats, loadProgress, logReviewSession, PROGRESS_EVENT, SRS_SESSION_SIZE, srsAnswer } from './progress';
import { shuffle } from './quiz';
import { preloadClip, say } from './speech';
import { loadWords } from './words';

type Mode = 'picture' | 'meaning' | 'listen';

interface Item {
  word: WordSummary;
  mode: Mode;
  options: WordSummary[];
  /** first attempt in this session counts for the schedule */
  first: boolean;
}

export function initReview(): void {
  const root = document.querySelector<HTMLElement>('[data-review]');
  if (!root) return;
  const q = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const screens = {
    overview: q('[data-review-screen="overview"]'),
    play: q('[data-review-screen="play"]'),
    result: q('[data-review-screen="result"]'),
  };
  const startBtn = q<HTMLButtonElement>('[data-review-start]');
  const show = (name: keyof typeof screens) => {
    for (const [k, el] of Object.entries(screens)) el.hidden = k !== name;
  };

  let words: WordSummary[] = [];
  let byId = new Map<string, WordSummary>();
  let queue: Item[] = [];
  let done = 0;
  let total = 0;
  let firstRight = 0;
  let current: Item | null = null;
  let answered = false;

  /* ------------------------------ overview ------------------------------ */
  function renderOverview() {
    const state = loadProgress();
    const st = getSrsStats(state);
    const set = (id: string, v: number) => (q(`[data-srs-stat="${id}"]`).textContent = String(v));
    set('due', st.dueToday);
    set('tomorrow', st.dueTomorrow);
    set('total', st.total);
    set('mastered', (st.boxes[4] ?? 0) + (st.boxes[5] ?? 0));
    st.boxes.forEach((n, i) => (q(`[data-srs-box="${i + 1}"]`).textContent = String(n)));
    const n = Math.min(st.dueToday, SRS_SESSION_SIZE);
    q('[data-review-ready]').hidden = n === 0;
    q('[data-review-empty]').hidden = n > 0;
    q('[data-review-start-label]').innerHTML = `🧠 ${bi('review.start', { n })}`;
    startBtn.disabled = n === 0 || words.length === 0;
  }

  /* ------------------------------ session ------------------------------- */
  function makeItem(w: WordSummary, box: number): Item {
    const mode: Mode = box <= 2 ? 'picture' : box <= 4 ? 'meaning' : 'listen';
    const label = (x: WordSummary) => (mode === 'meaning' ? x.vietnamese : x.english).toLowerCase();
    const seen = new Set([label(w)]);
    const pool = [...shuffle(words.filter((x) => x.category === w.category && x.id !== w.id)), ...shuffle(words)];
    const distractors: WordSummary[] = [];
    for (const x of pool) {
      if (distractors.length === 3) break;
      if (x.id === w.id || seen.has(label(x))) continue;
      seen.add(label(x));
      distractors.push(x);
    }
    return { word: w, mode, options: shuffle([w, ...distractors]), first: true };
  }

  function start() {
    const state = loadProgress();
    const ids = getDueIds(state).filter((id) => byId.has(id));
    if (!ids.length) return;
    queue = ids.map((id) => makeItem(byId.get(id)!, state.srs[id]?.box ?? 1));
    queue.forEach((it) => preloadClip(it.word.audio));
    total = queue.length;
    done = 0;
    firstRight = 0;
    show('play');
    next();
    screens.play.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function next() {
    current = queue.shift() ?? null;
    if (!current) return finish();
    answered = false;
    const { word: w, mode } = current;
    q('[data-rv-counter]').innerHTML = bi('quiz.questionOf', { i: Math.min(done + 1, total), n: total });
    q('[data-rv-left]').textContent = `🧠 ${queue.length + 1}`;
    q('[data-rv-bar]').style.width = `${Math.round((done / total) * 100)}%`;
    q('[data-rv-feedback]').hidden = true;

    const listenBtn = `<button type="button" class="btn btn-primary btn-lg size-24 rounded-full text-4xl" data-speak="${escapeHtml(w.english)}" data-audio="${escapeHtml(w.audio)}" aria-label="Play">🔊</button>`;
    q('[data-rv-prompt]').innerHTML =
      mode === 'picture'
        ? `<p class="font-extrabold text-ink-700">${bi('review.qPicture')}</p><img src="${escapeHtml(w.image)}" alt="" width="160" height="160" class="mx-auto mt-3 size-36 sm:size-40" />`
        : mode === 'meaning'
          ? `<p class="font-extrabold text-ink-700">${bi('review.qMeaning')}</p><p class="mt-3 text-5xl font-black text-ink-900" lang="en">${escapeHtml(w.english)}</p><p class="mt-1 text-ink-400" lang="en">${escapeHtml(w.phonetic)}</p>`
          : `<p class="font-extrabold text-ink-700">${bi('review.qListen')}</p><div class="mt-4 flex justify-center">${listenBtn}</div>`;

    const opts = q('[data-rv-options]');
    opts.innerHTML = current.options
      .map(
        (o, k) =>
          `<button type="button" class="quiz-option flex min-h-16 items-center gap-3 rounded-2xl border-2 border-ink-200 bg-white px-4 py-3 text-left text-lg font-extrabold text-ink-800 shadow-[0_3px_0_var(--color-ink-200)] transition hover:border-brand-400 hover:bg-brand-50 disabled:cursor-default" data-k="${k}" lang="${mode === 'meaning' ? 'vi' : 'en'}">
            <span class="grid size-8 shrink-0 place-items-center rounded-lg bg-ink-100 text-sm font-black text-ink-500" aria-hidden="true">${'ABCD'[k]}</span>${escapeHtml(mode === 'meaning' ? o.vietnamese : o.english)}</button>`,
      )
      .join('');
    opts.querySelectorAll<HTMLButtonElement>('[data-k]').forEach((b) => b.addEventListener('click', () => answer(Number(b.dataset.k))));
    if (mode === 'listen') window.setTimeout(() => say(w.english, w.audio), 300);
  }

  function answer(k: number) {
    if (answered || !current) return;
    answered = true;
    const it = current;
    const ok = it.options[k]!.id === it.word.id;
    q('[data-rv-options]')
      .querySelectorAll<HTMLButtonElement>('[data-k]')
      .forEach((b) => {
        const o = it.options[Number(b.dataset.k)]!;
        b.disabled = true;
        b.dataset.state = o.id === it.word.id ? 'correct' : Number(b.dataset.k) === k ? 'wrong' : 'dim';
      });

    let schedule = '';
    if (it.first) {
      const card = srsAnswer(it.word.id, ok);
      if (ok) firstRight++;
      const days = Math.round((Date.parse(card.due) - Date.parse(dateKey())) / 86400000); // both local dates
      const when = (lang: 'vi' | 'en') => (days <= 1 ? t('review.tomorrow', lang) : t('review.inDays', lang, { n: days }));
      schedule = ok ? biLocalized('review.next', { vi: { when: when('vi') }, en: { when: when('en') } }) : bi('review.again');
    }
    if (ok) done++;
    else {
      // Practise it again later in this session (not counted for the schedule).
      queue.splice(Math.min(3, queue.length), 0, { ...it, first: false, options: shuffle(it.options) });
    }

    const w = it.word;
    const fb = q('[data-rv-feedback]');
    fb.className = fb.className.replace(/\bbg-\S+/g, '').trim();
    fb.classList.add(ok ? 'bg-leaf-50' : 'bg-danger-50');
    q('[data-rv-feedback-text]').innerHTML = `
      <p class="font-black ${ok ? 'text-leaf-700' : 'text-danger-600'}">${ok ? bi('quiz.correct') : bi('grammar.wrong')}</p>
      <p class="mt-1 flex items-center gap-2 text-ink-700"><img src="${escapeHtml(w.image)}" alt="" width="40" height="40" class="size-10" />
        <span><b lang="en">${escapeHtml(w.english)}</b> <span class="text-ink-400">${escapeHtml(w.phonetic)}</span> – <span lang="vi">${escapeHtml(w.vietnamese)}</span></span></p>
      ${schedule ? `<p class="mt-1 text-sm font-bold text-ink-500">⏱ ${schedule}</p>` : ''}`;
    q('[data-rv-next]').innerHTML = queue.length ? `${bi('quiz.next')} →` : `${bi('quiz.finish')} 🏁`;
    fb.hidden = false;
    q('[data-rv-bar]').style.width = `${Math.round((done / total) * 100)}%`;
    say(w.english, w.audio);
    q('[data-rv-next]').focus({ preventScroll: true });
  }

  function finish() {
    logReviewSession(firstRight, total);
    const r = total ? firstRight / total : 0;
    const stars = r >= 0.9 ? 3 : r >= 0.6 ? 2 : 1;
    q('[data-rv-result-text]').innerHTML = bi('review.doneText', { score: firstRight, total });
    q('[data-rv-result-stars]').innerHTML = [1, 2, 3].map((n) => `<span class="${n <= stars ? '' : 'opacity-20 grayscale'}">⭐</span>`).join('');
    const more = getDueIds().filter((id) => byId.has(id)).length;
    const moreBtn = q<HTMLButtonElement>('[data-rv-more]');
    moreBtn.hidden = more === 0;
    moreBtn.innerHTML = `🧠 ${bi('review.more', { n: more })}`;
    show('result');
    q('[data-rv-result-title]').focus({ preventScroll: true });
  }

  startBtn.addEventListener('click', start);
  q('[data-rv-next]').addEventListener('click', next);
  q('[data-rv-more]').addEventListener('click', start);
  q('[data-rv-overview]').addEventListener('click', () => {
    renderOverview();
    show('overview');
  });
  root.addEventListener('keydown', (e) => {
    if (screens.play.hidden || answered) return;
    const idx = ['1', '2', '3', '4'].indexOf(e.key);
    if (idx >= 0) {
      e.preventDefault();
      answer(idx);
    }
  });
  window.addEventListener(PROGRESS_EVENT, () => {
    if (!screens.overview.hidden) renderOverview();
  });

  renderOverview();
  void loadWords().then((ws) => {
    words = ws;
    byId = new Map(ws.map((w) => [w.id, w]));
    renderOverview();
  });
}
