/** Learning dashboard (/learning) – everything is computed from real LocalStorage data. */
import type { CategorySlug, Localized, ProgressState } from '../types';
import type { WordSummary as ClientWord } from '../data/vocabulary';
import { bi, biLocalized, biText, escapeHtml, getLang, tr } from './i18n';
import { getLastDays, getSrsStats, getStreak, getTodayStats, loadProgress, PROGRESS_EVENT, resetProgress } from './progress';
import { toast } from './toast';
import { loadWords } from './words';

interface DashData {
  categories: { slug: CategorySlug; name: Localized; icon: string; wordIds: string[] }[];
  grammar: { slug: string; pattern: string }[];
  phrases: { slug: string; title: Localized }[];
}

function timeAgo(iso: string): string {
  const diff = Math.max(0, Date.now() - Date.parse(iso));
  const min = Math.floor(diff / 60000);
  if (min < 1) return bi('learning.justNow');
  if (min < 60) return bi('learning.minutesAgo', { n: min });
  const h = Math.floor(min / 60);
  if (h < 24) return bi('learning.hoursAgo', { n: h });
  return bi('learning.daysAgo', { n: Math.floor(h / 24) });
}

export function initDashboard(): void {
  let data: DashData;
  try {
    data = JSON.parse(document.getElementById('dash-data')?.textContent ?? '') as DashData;
  } catch {
    return;
  }
  // Word details (recent words, activity text) load lazily from /data/words.json.
  const wordById = new Map<string, ClientWord>();
  const validIds = new Set(data.categories.flatMap((c) => c.wordIds));
  const catBySlug = new Map(data.categories.map((c) => [c.slug, c]));
  const q = (sel: string) => document.querySelector<HTMLElement>(sel)!;
  const topicName = (slug: string) => {
    const c = catBySlug.get(slug as CategorySlug);
    return c ? biText(c.name) : bi('learning.allTopics');
  };

  function render(state: ProgressState) {
    const learnedValid = state.learnedWords.filter((id) => validIds.has(id));
    const learnedSet = new Set(learnedValid);
    // A lesson is complete when every word currently in it is learned (topics can grow over time).
    const lessons = data.categories.filter((c) => c.wordIds.length > 0 && c.wordIds.every((id) => learnedSet.has(id)));
    const today = getTodayStats(state);

    q('[data-stat="words"]').textContent = String(learnedValid.length);
    q('[data-stat="lessons"]').textContent = String(lessons.length);
    q('[data-stat="streak"]').textContent = String(getStreak(state));
    q('[data-stat="today"]').textContent = String(today.words);
    q('[data-stat="today-detail"]').innerHTML = bi('learning.todayDetail', { words: today.words, quizzes: today.quizzes, grammar: today.grammar, spoken: today.spoken });

    // Spaced repetition
    const srs = getSrsStats(state);
    q('[data-review-summary]').innerHTML = srs.dueToday
      ? bi('review.dashboardText', { n: srs.dueToday })
      : bi('review.dashboardNone', { n: srs.dueTomorrow });

    // Continue learning: last studied topic if not finished, else first unfinished topic.
    const lastId = state.recentWords.find((id) => validIds.has(id));
    const unfinished = data.categories.find((c) => c.wordIds.some((id) => !learnedSet.has(id)));
    const lastCat = lastId ? data.categories.find((c) => c.wordIds.includes(lastId)) : undefined;
    let href = '/quiz';
    if (lastCat && lastCat.wordIds.some((id) => !learnedSet.has(id))) {
      const nextId = lastCat.wordIds.find((id) => !learnedSet.has(id))!;
      href = `/vocabulary/${lastCat.slug}#${nextId}`;
    } else if (unfinished) {
      const nextId = unfinished.wordIds.find((id) => !learnedSet.has(id))!;
      href = `/vocabulary/${unfinished.slug}#${nextId}`;
    }
    (q('[data-continue-link]') as HTMLAnchorElement).href = href;

    // Week chart (real daily data)
    const days = getLastDays(7, state);
    const max = Math.max(1, ...days.map((d) => d.stat.words));
    const locale = getLang() === 'en' ? 'en-GB' : 'vi-VN';
    q('[data-week-chart]').innerHTML = days
      .map(({ date, stat }) => {
        const [y, m, d] = date.split('-').map(Number);
        const label = new Date(y!, m! - 1, d!).toLocaleDateString(locale, { weekday: 'short' });
        const h = Math.round((stat.words / max) * 100);
        const active = stat.words + stat.studied + stat.quizzes + stat.spoken + stat.grammar > 0;
        return `<div class="flex h-full flex-col items-center justify-end gap-1.5">
          <span class="text-xs font-black text-ink-600">${stat.words || ''}</span>
          <div class="w-full max-w-10 rounded-t-xl ${active ? 'bg-brand-500' : 'bg-ink-100'}" style="height:${Math.max(h, 6)}%" title="${date}: ${stat.words}"></div>
          <span class="text-xs font-bold text-ink-500">${escapeHtml(label)}</span>
        </div>`;
      })
      .join('');
    q('[data-week-chart]').setAttribute('aria-label', days.map((d) => `${d.date}: ${d.stat.words}`).join(', '));

    // Recent words
    const recent = state.recentWords.map((id) => wordById.get(id)).filter((w): w is ClientWord => !!w).slice(0, 9);
    q('[data-recent-empty]').hidden = recent.length > 0;
    q('[data-recent-words]').innerHTML = recent
      .map(
        (w) => `<li><a href="/vocabulary/${w.category}#${w.id}" class="flex flex-col items-center rounded-2xl p-2 text-center hover:bg-ink-50">
          <img src="${escapeHtml(w.image)}" alt="" width="56" height="56" loading="lazy" class="size-14" />
          <span class="mt-1 text-sm font-extrabold" lang="en">${escapeHtml(w.english)}</span>
          ${learnedSet.has(w.id) ? '<span class="text-xs font-bold text-leaf-600">✓</span>' : ''}
        </a></li>`,
      )
      .join('');

    // Activity
    const activity = state.activity.slice(0, 8);
    q('[data-activity-empty]').hidden = activity.length > 0;
    q('[data-activity]').innerHTML = activity
      .map((a) => {
        let icon = '⭐';
        let text = '';
        if (a.type === 'word') {
          const w = wordById.get(a.ref);
          if (!w) return '';
          text = bi('learning.activityWord', { word: w.english });
        } else if (a.type === 'spelling') {
          icon = '✏️';
          const c = catBySlug.get(a.ref as CategorySlug);
          const score = a.detail ?? '';
          text = c
            ? biLocalized('learning.activitySpelling', { vi: { topic: c.name.vi, score }, en: { topic: c.name.en, score } })
            : biLocalized('learning.activitySpelling', { vi: { topic: 'tất cả chủ đề', score }, en: { topic: 'all topics', score } });
        } else if (a.type === 'review') {
          icon = '🧠';
          text = bi('learning.activityReview', { score: a.detail ?? '' });
        } else if (a.type === 'grammar') {
          icon = '🧩';
          const g = data.grammar.find((x) => x.slug === a.ref);
          if (!g) return '';
          text = bi('learning.activityGrammar', { topic: g.pattern, score: a.detail ?? '' });
        } else if (a.type === 'phrases') {
          icon = '💬';
          const p = data.phrases.find((x) => x.slug === a.ref);
          if (!p) return '';
          text = biLocalized('learning.activityPhrases', { vi: { topic: p.title.vi }, en: { topic: p.title.en } });
        } else if (a.type === 'lesson') {
          icon = '🏅';
          const c = catBySlug.get(a.ref as CategorySlug);
          if (!c) return '';
          text = biLocalized('learning.activityLesson', { vi: { topic: c.name.vi }, en: { topic: c.name.en } });
        } else {
          icon = '🎯';
          const c = catBySlug.get(a.ref as CategorySlug);
          const score = a.detail ?? '';
          text = c
            ? biLocalized('learning.activityQuiz', { vi: { topic: c.name.vi, score }, en: { topic: c.name.en, score } })
            : biLocalized('learning.activityQuiz', {
                vi: { topic: 'tất cả chủ đề', score },
                en: { topic: 'all topics', score },
              });
        }
        return `<li class="flex items-center gap-3 rounded-2xl bg-ink-50 px-4 py-3">
          <span aria-hidden="true" class="text-xl">${icon}</span>
          <span class="flex-1 font-bold">${text}</span>
          <span class="shrink-0 text-xs font-semibold text-ink-400">${timeAgo(a.at)}</span>
        </li>`;
      })
      .join('');

    // Grammar
    const doneGrammar = data.grammar.filter((g) => state.grammar[g.slug]?.completed).length;
    q('[data-grammar-progress]').innerHTML = bi('learning.grammarProgress', { done: doneGrammar, total: data.grammar.length });
    const donePhrases = data.phrases.filter((p) => (state.phrases[p.slug]?.roles.length ?? 0) > 0).length;
    q('[data-phrases-progress]').innerHTML = bi('learning.phrasesProgress', { done: donePhrases, total: data.phrases.length });

    // Quiz history
    const quizzes = state.quizHistory.slice(0, 5);
    q('[data-quiz-empty]').hidden = quizzes.length > 0;
    q('[data-quiz-list]').innerHTML = quizzes
      .map((r) => {
        const pct = Math.round((r.score / r.total) * 100);
        const color = pct >= 80 ? 'bg-leaf-100 text-leaf-700' : pct >= 50 ? 'bg-sun-100 text-sun-700' : 'bg-danger-100 text-danger-600';
        return `<li class="flex items-center justify-between gap-3 rounded-2xl bg-ink-50 px-4 py-3">
          <span class="font-bold">${topicName(r.category)}</span>
          <span class="flex items-center gap-3"><span class="text-xs font-semibold text-ink-400">${timeAgo(r.at)}</span>
          <span class="badge ${color} text-sm">${r.score}/${r.total}</span></span>
        </li>`;
      })
      .join('');
  }

  q('[data-reset]').addEventListener('click', () => {
    if (window.confirm(tr('learning.resetConfirm'))) {
      resetProgress();
      toast(bi('learning.resetDone'), 'info');
    }
  });

  render(loadProgress());
  void loadWords()
    .then((ws) => {
      ws.forEach((w) => wordById.set(w.id, w));
      render(loadProgress());
    })
    .catch(() => {
      /* offline: stats still work, word details stay hidden */
    });
  window.addEventListener(PROGRESS_EVENT, (e) => render((e as CustomEvent<ProgressState>).detail));
  window.addEventListener('ek:langchange', () => render(loadProgress()));
}
