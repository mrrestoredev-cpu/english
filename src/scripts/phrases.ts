/**
 * Phrase situation page (/phrases/[slug]):
 *  1. each phrase: listen (global [data-speak]) + say it with the microphone
 *  2. dialogue: play the whole conversation with the current line highlighted
 *  3. role-play: the app plays one side, the child speaks the other
 */
import type { DialogueLine, Role } from '../data/phrases';
import { addPhraseResult, recordSpoken } from './progress';
import { bi, biLocalized, escapeHtml, tr } from './i18n';
import { say, stopAll } from './speech';
import { abortListening, grantConsent, hasConsent, isRecognitionSupported, listenOnce, stopListening, type ListenResult } from './speaking';
import { scoreSentence, type SentenceResult } from './pronunciation';

export interface PhrasePageData {
  slug: string;
  roles: { a: Role; b: Role };
  dialogue: (DialogueLine & { audio: string })[];
}

const PAUSE_BETWEEN_LINES_MS = 450;
const MIC_SVG = `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"></rect><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"></path></svg>`;

const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

/** Play a line and resolve when it has finished (or could not play). */
function playLine(text: string, audio: string): Promise<void> {
  return new Promise((resolve) => {
    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      resolve();
    };
    if (!say(text, audio, { onEnd: end })) window.setTimeout(end, 1200);
    // Safety net: never hang on a clip that neither ends nor errors.
    window.setTimeout(end, 12000);
  });
}

function errorKey(e: NonNullable<ListenResult['error']>) {
  return e === 'not-allowed' ? 'speak.notAllowed' : e === 'audio-capture' ? 'speak.noMic' : e === 'network' ? 'speak.network' : 'speak.noSpeech';
}

function wordsHtml(r: SentenceResult): string {
  return r.words
    .map((w) => (w.ok ? `<span class="text-leaf-700">${escapeHtml(w.text)}</span>` : `<span class="text-danger-600 underline decoration-wavy decoration-2 underline-offset-4">${escapeHtml(w.text)}</span>`))
    .join(' ');
}

function feedbackHtml(r: SentenceResult): string {
  const tone = r.grade === 'perfect' ? 'bg-leaf-50 text-leaf-700' : r.grade === 'close' ? 'bg-sun-50 text-sun-700' : 'bg-danger-50 text-danger-600';
  const msg = r.grade === 'perfect' ? 'speak.perfect' : r.grade === 'close' ? 'speak.close' : 'speak.retry';
  return `<div class="mt-3 rounded-2xl p-3 ${tone}">
    <p class="font-black">${bi(msg)}</p>
    <p class="mt-1 text-lg font-extrabold" lang="en">${wordsHtml(r)}</p>
    <p class="mt-1 text-sm text-ink-600">${bi('speak.youSaid')} <span lang="en" class="font-bold">“${escapeHtml(r.heard)}”</span> · ${bi('speak.score', { n: r.score })}</p>
  </div>`;
}

function consentHtml(): string {
  return `<div class="mt-3 rounded-2xl border-2 border-sun-300 bg-sun-50 p-4 text-left" data-consent>
    <p class="font-black text-sun-700">👨‍👩‍👧 ${bi('speak.consentTitle')}</p>
    <p class="mt-1 text-sm text-ink-700">${bi('speak.consentText')}</p>
    <button type="button" class="btn btn-accent btn-sm mt-3" data-consent-ok>${bi('speak.consentOk')}</button>
  </div>`;
}

/** Ask a parent once (shared with the other speaking features), then run `then`. */
function withConsent(box: HTMLElement, then: () => void): void {
  if (hasConsent()) return then();
  box.innerHTML = consentHtml();
  const ok = box.querySelector<HTMLButtonElement>('[data-consent-ok]')!;
  ok.focus();
  ok.addEventListener('click', () => {
    grantConsent();
    box.innerHTML = '';
    then();
  });
}

export function initPhrasePage(): void {
  const root = document.querySelector<HTMLElement>('[data-phrase-page]');
  let data: PhrasePageData;
  try {
    data = JSON.parse(document.getElementById('phrase-data')?.textContent ?? '') as PhrasePageData;
  } catch {
    return;
  }
  if (!root) return;
  const canListen = isRecognitionSupported();
  let listeningBtn: HTMLButtonElement | null = null;

  /* ---------- 1. Say each phrase ---------- */
  const mics = root.querySelectorAll<HTMLButtonElement>('[data-phrase-mic]');
  if (canListen) mics.forEach((m) => (m.hidden = false));
  else root.querySelector<HTMLElement>('[data-phrases-unsupported]')!.hidden = false;

  mics.forEach((mic) => {
    const row = mic.closest<HTMLElement>('[data-phrase-row]')!;
    const out = row.querySelector<HTMLElement>('[data-phrase-result]')!;
    const sentence = mic.dataset.phraseMic!;
    const setListening = (on: boolean) => {
      mic.classList.toggle('is-listening', on);
      mic.setAttribute('aria-pressed', String(on));
      listeningBtn = on ? mic : null;
    };
    const listen = async () => {
      stopPlayAll();
      setListening(true);
      out.innerHTML = `<p class="mt-2 text-sm font-extrabold text-brand-700">${bi('speak.listening')}</p>`;
      const res = await listenOnce();
      setListening(false);
      if (res.error === 'aborted') {
        out.innerHTML = '';
        return;
      }
      if (res.error) {
        out.innerHTML = `<p class="mt-3 rounded-2xl bg-tangerine-50 p-3 font-bold text-tangerine-600">${bi(errorKey(res.error))}</p>`;
        return;
      }
      const r = scoreSentence(sentence, res.alternatives);
      out.innerHTML = feedbackHtml(r);
      if (r.grade !== 'retry') recordSpoken();
    };
    mic.addEventListener('click', () => {
      if (listeningBtn === mic) return stopListening(); // tap again = done
      if (listeningBtn) abortListening();
      withConsent(out, () => void listen());
    });
  });

  /* ---------- 2. Play the whole dialogue ---------- */
  const playBtn = root.querySelector<HTMLButtonElement>('[data-play-all]')!;
  const lines = [...root.querySelectorAll<HTMLElement>('[data-dialogue] [data-line]')];
  let playToken = 0;
  const setPlayUi = (on: boolean) => {
    playBtn.setAttribute('aria-pressed', String(on));
    playBtn.querySelector('[data-play-icon]')!.textContent = on ? '■' : '▶';
    playBtn.querySelector('[data-play-label]')!.innerHTML = bi(on ? 'phrases.stop' : 'phrases.playAll');
    if (!on) lines.forEach((l) => l.classList.remove('is-playing'));
  };
  function stopPlayAll() {
    if (playBtn.getAttribute('aria-pressed') !== 'true') return;
    playToken++;
    stopAll();
    setPlayUi(false);
  }
  playBtn.addEventListener('click', async () => {
    if (playBtn.getAttribute('aria-pressed') === 'true') return stopPlayAll();
    if (listeningBtn) abortListening();
    stopRoleplay();
    const token = ++playToken;
    setPlayUi(true);
    for (let i = 0; i < data.dialogue.length; i++) {
      const d = data.dialogue[i]!;
      lines.forEach((l, j) => l.classList.toggle('is-playing', j === i));
      lines[i]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      await playLine(d.en, d.audio);
      if (token !== playToken) return;
      await wait(PAUSE_BETWEEN_LINES_MS);
      if (token !== playToken) return;
    }
    setPlayUi(false);
  });

  /* ---------- 3. Role-play ---------- */
  const rp = root.querySelector<HTMLElement>('[data-roleplay]')!;
  const pick = rp.querySelector<HTMLElement>('[data-role-pick]')!;
  const stage = rp.querySelector<HTMLElement>('[data-stage]')!;
  const log = rp.querySelector<HTMLElement>('[data-stage-log]')!;
  const turn = rp.querySelector<HTMLElement>('[data-stage-turn]')!;
  let rpToken = 0;

  function stopRoleplay() {
    rpToken++;
    if (listeningBtn) abortListening();
  }

  const bubble = (d: DialogueLine, mine: boolean, mark = '') => {
    const r = data.roles[d.who];
    const li = document.createElement('li');
    li.className = `flex items-end gap-2 ${mine ? 'flex-row-reverse' : ''}`;
    li.innerHTML = `<span class="grid size-10 shrink-0 place-items-center rounded-full bg-ink-50 text-2xl" aria-hidden="true">${r.emoji}</span>
      <div class="max-w-[85%] rounded-2xl px-4 py-2.5 ${mine ? 'rounded-br-md bg-tangerine-50' : 'rounded-bl-md bg-brand-50'}">
        <p class="text-xs font-black text-ink-500">${escapeHtml(r.name)}${mark}</p>
        <p class="text-lg font-bold leading-snug text-ink-900" lang="en">${escapeHtml(d.en)}</p>
        <p class="text-sm text-ink-500" lang="vi">${escapeHtml(d.vi)}</p>
      </div>`;
    log.append(li);
    li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  /** The child's line. Resolves true when said well, false when skipped. */
  function childTurn(d: DialogueLine & { audio: string }, token: number): Promise<boolean> {
    return new Promise((resolve) => {
      const finish = (ok: boolean) => {
        if (token !== rpToken) return;
        turn.innerHTML = '';
        resolve(ok);
      };
      turn.innerHTML = `<div class="rounded-2xl border-2 border-tangerine-400 bg-tangerine-50 p-4 text-center">
        <p class="font-black text-tangerine-600">${bi(canListen ? 'phrases.yourTurn' : 'phrases.readTurn')}</p>
        <p class="mt-2 text-2xl font-black leading-snug text-ink-900" lang="en">${escapeHtml(d.en)}</p>
        <p class="mt-1 text-ink-500" lang="vi">${escapeHtml(d.vi)}</p>
        <div data-turn-box></div>
        <div class="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button type="button" class="btn btn-secondary btn-sm" data-hear><span aria-hidden="true">🔊</span> ${bi('phrases.hear')}</button>
          ${
            canListen
              ? `<button type="button" class="sp-mic" data-turn-mic aria-pressed="false" aria-label="${escapeHtml(tr('speak.tapToSpeak'))}">${MIC_SVG}</button>`
              : `<button type="button" class="btn btn-primary btn-sm" data-turn-next>${bi('phrases.next')} →</button>`
          }
          ${canListen ? `<button type="button" class="btn btn-ghost btn-sm" data-turn-skip>${bi('phrases.skipLine')}</button>` : ''}
        </div>
        <p class="mt-2 min-h-5 text-sm font-extrabold text-brand-700" data-turn-label>${canListen ? bi('speak.tapToSpeak') : ''}</p>
      </div>`;
      const box = turn.querySelector<HTMLElement>('[data-turn-box]')!;
      const label = turn.querySelector<HTMLElement>('[data-turn-label]')!;
      turn.querySelector('[data-hear]')!.addEventListener('click', () => {
        if (listeningBtn) abortListening();
        say(d.en, d.audio);
      });
      turn.querySelector('[data-turn-next]')?.addEventListener('click', () => finish(true));
      turn.querySelector('[data-turn-skip]')?.addEventListener('click', () => {
        if (listeningBtn) abortListening();
        finish(false);
      });
      const mic = turn.querySelector<HTMLButtonElement>('[data-turn-mic]');
      if (!mic) return;
      const listen = async () => {
        mic.classList.add('is-listening');
        mic.setAttribute('aria-pressed', 'true');
        listeningBtn = mic;
        label.innerHTML = bi('speak.listening');
        const res = await listenOnce();
        if (listeningBtn === mic) listeningBtn = null;
        if (token !== rpToken) return;
        mic.classList.remove('is-listening');
        mic.setAttribute('aria-pressed', 'false');
        label.innerHTML = bi('speak.tapToSpeak');
        if (res.error === 'aborted') return;
        if (res.error) {
          box.innerHTML = `<p class="mt-3 rounded-2xl bg-tangerine-50 p-3 font-bold text-tangerine-600">${bi(errorKey(res.error))}</p>`;
          return;
        }
        const r = scoreSentence(d.en, res.alternatives);
        if (r.grade === 'retry') {
          box.innerHTML = feedbackHtml(r);
          return;
        }
        recordSpoken();
        box.innerHTML = `<p class="mt-3 font-black text-leaf-700">${bi('phrases.good')} ${bi('speak.score', { n: r.score })}</p>`;
        await wait(700);
        finish(true);
      };
      mic.addEventListener('click', () => {
        if (listeningBtn === mic) return stopListening();
        withConsent(box, () => void listen());
      });
      mic.focus();
    });
  }

  async function run(role: 'a' | 'b') {
    stopPlayAll();
    const token = ++rpToken;
    pick.hidden = true;
    stage.hidden = false;
    log.innerHTML = '';
    turn.innerHTML = '';
    let good = 0;
    let mine = 0;
    for (const d of data.dialogue) {
      if (token !== rpToken) return;
      if (d.who === role) {
        mine++;
        const ok = await childTurn(d, token);
        if (token !== rpToken) return;
        if (ok) good++;
        bubble(d, true, ok ? ' <span class="text-leaf-600">✓</span>' : '');
        await wait(300);
      } else {
        bubble(d, false);
        await playLine(d.en, d.audio);
        if (token !== rpToken) return;
        await wait(PAUSE_BETWEEN_LINES_MS);
      }
    }
    if (token !== rpToken) return;
    const other = role === 'a' ? 'b' : 'a';
    addPhraseResult(data.slug, role);
    turn.innerHTML = `<div class="rounded-2xl bg-leaf-50 p-5 text-center">
      <p class="text-4xl" aria-hidden="true">🎉</p>
      <p class="mt-2 text-xl font-black text-leaf-700">${bi('phrases.done')}</p>
      ${canListen ? `<p class="mt-1 font-bold text-ink-600">${bi('phrases.doneScore', { n: good, total: mine })}</p>` : ''}
      <div class="mt-4 flex flex-wrap justify-center gap-3">
        <button type="button" class="btn btn-primary btn-sm" data-again="${other}">${biLocalized('phrases.tryOther', { vi: { name: data.roles[other].nameVi ?? data.roles[other].name }, en: { name: data.roles[other].name } })}</button>
        <button type="button" class="btn btn-secondary btn-sm" data-again="${role}">${bi('phrases.again')}</button>
      </div>
    </div>`;
    turn.querySelectorAll<HTMLButtonElement>('[data-again]').forEach((b) => b.addEventListener('click', () => void run(b.dataset.again as 'a' | 'b')));
    turn.querySelector<HTMLButtonElement>('[data-again]')?.focus();
  }

  rp.querySelector('[data-stage-restart]')!.addEventListener('click', () => {
    stopRoleplay();
    stopAll();
    stage.hidden = true;
    pick.hidden = false;
    pick.querySelector<HTMLButtonElement>('[data-role]')?.focus();
  });

  pick.querySelectorAll<HTMLButtonElement>('[data-role]').forEach((b) => b.addEventListener('click', () => void run(b.dataset.role as 'a' | 'b')));
}
