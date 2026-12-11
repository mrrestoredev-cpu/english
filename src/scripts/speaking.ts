/**
 * Speaking practice: the child says the word/sentence, the browser's speech
 * recognition (Web Speech API) turns it into text, and pronunciation.ts grades it.
 *
 * Privacy: we never record, upload or store audio ourselves. Some browsers
 * (Chrome, Safari) send audio to their own recognition service; on-device
 * recognition is used whenever the browser offers it. The feature stays
 * disabled until a parent confirms the notice (stored in LocalStorage).
 */
import type { ClientWord } from '../data/vocabulary';
import { bi, escapeHtml } from './i18n';
import { scoreSentence, scoreWord, type Grade } from './pronunciation';
import { recordSpoken } from './progress';
import { stopAll } from './speech';

const CONSENT_KEY = 'ek:mic-consent';

/* ---------- Minimal typings (not in every TS DOM lib) ---------- */
interface RecAlternative {
  transcript: string;
  confidence: number;
}
interface RecResultEvent extends Event {
  results: ArrayLike<ArrayLike<RecAlternative> & { isFinal: boolean }>;
}
interface RecErrorEvent extends Event {
  error: string;
}
interface Recognizer extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  processLocally?: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: RecResultEvent) => void) | null;
  onerror: ((e: RecErrorEvent) => void) | null;
  onend: (() => void) | null;
}
interface RecognizerCtor {
  new (): Recognizer;
  available?: (opts: { langs: string[]; processLocally: boolean }) => Promise<string>;
}

function getCtor(): RecognizerCtor | null {
  const w = window as unknown as { SpeechRecognition?: RecognizerCtor; webkitSpeechRecognition?: RecognizerCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isRecognitionSupported(): boolean {
  return typeof window !== 'undefined' && getCtor() !== null;
}

let localChecked: Promise<boolean> | null = null;
/** True when the browser can recognise en-US fully on-device (Chrome 139+ when the language pack is installed). */
function canProcessLocally(): Promise<boolean> {
  localChecked ??= (async () => {
    const Ctor = getCtor();
    if (!Ctor?.available) return false;
    try {
      return (await Ctor.available({ langs: ['en-US'], processLocally: true })) === 'available';
    } catch {
      return false;
    }
  })();
  return localChecked;
}

export interface ListenResult {
  alternatives: string[];
  error?: 'no-speech' | 'not-allowed' | 'audio-capture' | 'network' | 'other' | 'aborted';
}

let active: Recognizer | null = null;

/** Listen once (stops automatically after the child finishes speaking). */
/** Tuning for children: short pauses are allowed, long silences end the turn. */
const SILENCE_AFTER_SPEECH_MS = 1400; // stop this long after the last recognised word
const MAX_WAIT_FOR_SPEECH_MS = 6000; // nothing heard at all → give up
const MAX_TOTAL_MS = 10000; // absolute cap for one turn
const END_WATCHDOG_MS = 1500; // some browsers never fire "end" after stop()

let abortedByUser = false;

/**
 * Listen once. Ends automatically when the child stops talking – we don't rely
 * only on the browser's own end-of-speech detection, which often keeps
 * listening in noisy rooms. Interim results are kept, so a turn that is cut
 * short still returns what was heard.
 */
export async function listenOnce(onInterim?: (text: string) => void): Promise<ListenResult> {
  const Ctor = getCtor();
  if (!Ctor) return { alternatives: [], error: 'other' };
  stopAll(); // don't let the recogniser hear our own audio
  const rec = new Ctor();
  rec.lang = 'en-US';
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 5;
  if (await canProcessLocally()) rec.processLocally = true;
  abortedByUser = false;

  return new Promise((resolve) => {
    let finalAlts: string[] = [];
    let interimAlts: string[] = [];
    let error: ListenResult['error'];
    let settled = false;
    let silenceTimer = 0;
    let watchdog = 0;

    const clearTimers = () => {
      window.clearTimeout(silenceTimer);
      window.clearTimeout(noSpeechTimer);
      window.clearTimeout(totalTimer);
      window.clearTimeout(watchdog);
    };
    const settle = () => {
      if (settled) return;
      settled = true;
      clearTimers();
      if (active === rec) active = null;
      if (abortedByUser) return resolve({ alternatives: [], error: 'aborted' });
      const alternatives = finalAlts.length ? finalAlts : interimAlts;
      if (alternatives.length) return resolve({ alternatives });
      resolve({ alternatives: [], error: error && error !== 'aborted' ? error : 'no-speech' });
    };
    /** Ask the recogniser to finish; force it if it doesn't. */
    const finishNow = () => {
      if (settled) return;
      try {
        rec.stop();
      } catch {
        /* already stopped */
      }
      window.clearTimeout(watchdog);
      watchdog = window.setTimeout(() => {
        try {
          rec.abort();
        } catch {
          /* ignore */
        }
        settle();
      }, END_WATCHDOG_MS);
    };

    const noSpeechTimer = window.setTimeout(() => {
      if (!interimAlts.length && !finalAlts.length) finishNow();
    }, MAX_WAIT_FOR_SPEECH_MS);
    const totalTimer = window.setTimeout(finishNow, MAX_TOTAL_MS);

    rec.onresult = (e) => {
      const last = e.results[e.results.length - 1]!;
      const alts = Array.from({ length: last.length }, (_, i) => last[i]!.transcript.trim()).filter(Boolean);
      if (!alts.length) return;
      if (last.isFinal) {
        finalAlts = alts;
        finishNow(); // we have a final answer – no need to keep listening
      } else {
        interimAlts = alts;
        onInterim?.(alts[0] ?? '');
        // Child paused: end the turn shortly after the last word.
        window.clearTimeout(silenceTimer);
        silenceTimer = window.setTimeout(finishNow, SILENCE_AFTER_SPEECH_MS);
      }
    };
    rec.addEventListener('speechend', () => {
      window.clearTimeout(silenceTimer);
      silenceTimer = window.setTimeout(finishNow, 300);
    });
    rec.onerror = (e) => {
      const map: Record<string, ListenResult['error']> = {
        'no-speech': 'no-speech',
        'not-allowed': 'not-allowed',
        'service-not-allowed': 'not-allowed',
        'audio-capture': 'audio-capture',
        network: 'network',
        aborted: 'aborted',
      };
      error = map[e.error] ?? 'other';
      // Permission / device errors: report right away.
      if (error === 'not-allowed' || error === 'audio-capture' || error === 'network') settle();
    };
    rec.onend = settle;
    active = rec;
    try {
      rec.start();
    } catch {
      error = 'other';
      settle();
    }
  });
}

/** The child tapped the mic again: finish now and use what was heard. */
export function stopListening(): void {
  const rec = active;
  if (!rec) return;
  try {
    rec.stop();
  } catch {
    /* ignore */
  }
  // The child is waiting: if the browser doesn't end promptly, abort
  // (interim text is still used).
  window.setTimeout(() => {
    if (active === rec) {
      try {
        rec.abort();
      } catch {
        /* ignore */
      }
    }
  }, 600);
}

/** Cancel without producing a result (e.g. the card changed). */
export function abortListening(): void {
  if (!active) return;
  abortedByUser = true;
  active.abort();
}

export function hasConsent(): boolean {
  try {
    return localStorage.getItem(CONSENT_KEY) === 'yes';
  } catch {
    return false;
  }
}

export function grantConsent(): void {
  try {
    localStorage.setItem(CONSENT_KEY, 'yes');
  } catch {
    /* session only */
  }
}

/* ------------------------------ Panel UI ------------------------------ */

export function initSpeakingPanel(): void {
  const panel = document.querySelector<HTMLElement>('[data-speak-practice]');
  if (!panel) return;
  const q = <T extends HTMLElement = HTMLElement>(s: string) => panel.querySelector<T>(s)!;
  const target = q('[data-sp-target]');
  const model = q<HTMLButtonElement>('[data-sp-model]');
  const mic = q<HTMLButtonElement>('[data-sp-mic]');
  const micLabel = q('[data-sp-mic-label]');
  const result = q('[data-sp-result]');
  const consent = q('[data-sp-consent]');
  const body = q('[data-sp-body]');
  const unsupported = q('[data-sp-unsupported]');
  const local = q('[data-sp-local]');
  const modeBtns = Array.from(panel.querySelectorAll<HTMLButtonElement>('[data-sp-mode]'));

  let word: ClientWord | null = null;
  let mode: 'word' | 'sentence' = 'word';
  let listening = false;

  if (!isRecognitionSupported()) {
    unsupported.hidden = false;
    body.hidden = true;
    return;
  }

  const showConsent = !hasConsent();
  consent.hidden = !showConsent;
  body.hidden = showConsent;
  q('[data-sp-consent-ok]').addEventListener('click', () => {
    grantConsent();
    consent.hidden = true;
    body.hidden = false;
    mic.focus();
  });
  void canProcessLocally().then((ok) => (local.hidden = !ok));

  function setListening(v: boolean) {
    listening = v;
    mic.setAttribute('aria-pressed', String(v));
    mic.classList.toggle('is-listening', v);
    micLabel.innerHTML = v ? bi('speak.listening') : bi('speak.tapToSpeak');
  }

  function renderTarget() {
    if (!word) return;
    const text = mode === 'word' ? word.english : word.example;
    target.textContent = text;
    target.classList.toggle('text-4xl', mode === 'word');
    target.classList.toggle('text-2xl', mode === 'sentence');
    model.dataset.speak = text;
    model.dataset.audio = mode === 'word' ? word.audio : word.exampleAudio;
    modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.spMode === mode)));
    result.innerHTML = '';
  }

  const gradeStyle: Record<Grade, { box: string; key: 'speak.perfect' | 'speak.close' | 'speak.retry'; stars: number }> = {
    perfect: { box: 'bg-leaf-50 text-leaf-700 border-leaf-200', key: 'speak.perfect', stars: 3 },
    close: { box: 'bg-sun-50 text-sun-700 border-sun-300', key: 'speak.close', stars: 2 },
    retry: { box: 'bg-danger-50 text-danger-600 border-danger-100', key: 'speak.retry', stars: 1 },
  };

  function showMessage(key: Parameters<typeof bi>[0], kind: 'warn' | 'info' = 'warn') {
    const cls = kind === 'warn' ? 'bg-tangerine-50 text-tangerine-600 border-tangerine-100' : 'bg-brand-50 text-brand-700 border-brand-100';
    result.innerHTML = `<p class="rounded-2xl border-2 p-4 font-bold ${cls}">${bi(key)}</p>`;
  }

  async function start() {
    if (!word) return;
    if (listening) {
      stopListening();
      return;
    }
    const text = mode === 'word' ? word.english : word.example;
    setListening(true);
    result.innerHTML = `<p class="text-center font-bold text-ink-400" data-sp-interim>…</p>`;
    const res = await listenOnce((interim) => {
      const el = result.querySelector('[data-sp-interim]');
      if (el) el.textContent = interim || '…';
    });
    setListening(false);

    if (res.error === 'aborted') {
      result.innerHTML = '';
      return;
    }
    if (res.error) {
      const map = {
        'no-speech': 'speak.noSpeech',
        'not-allowed': 'speak.notAllowed',
        'audio-capture': 'speak.noMic',
        network: 'speak.network',
        other: 'speak.error',
        aborted: 'speak.noSpeech',
      } as const;
      showMessage(map[res.error]);
      return;
    }

    let grade: Grade;
    let score: number;
    let heard: string;
    let sentenceHtml = '';
    if (mode === 'word') {
      ({ grade, score, heard } = scoreWord(text, res.alternatives));
    } else {
      const r = scoreSentence(text, res.alternatives);
      ({ grade, score, heard } = r);
      sentenceHtml = `<p class="mt-3 text-xl font-extrabold leading-relaxed text-ink-900" lang="en">${r.words
        .map((w) => (w.ok ? `<span class="text-leaf-700">${escapeHtml(w.text)}</span>` : `<span class="text-danger-600 underline decoration-wavy decoration-2 underline-offset-4">${escapeHtml(w.text)}</span>`))
        .join(' ')}</p>${r.words.some((w) => !w.ok) ? `<p class="mt-1 text-sm font-semibold text-ink-500">${bi('speak.missedHint')}</p>` : ''}`;
    }
    const g = gradeStyle[grade];
    if (grade === 'perfect') recordSpoken();
    result.innerHTML = `<div class="rounded-2xl border-2 p-4 ${g.box}">
        <div class="flex items-center justify-between gap-3">
          <p class="text-lg font-black">${bi(g.key)}</p>
          <p class="shrink-0 text-2xl" aria-hidden="true">${[1, 2, 3].map((i) => `<span class="${i <= g.stars ? '' : 'opacity-20 grayscale'}">⭐</span>`).join('')}</p>
        </div>
        <p class="mt-2 text-ink-700"><span class="font-bold">${bi('speak.youSaid')}</span> <span lang="en" class="font-extrabold">“${escapeHtml(heard)}”</span>
          <span class="ml-1 text-sm font-bold text-ink-500">(${bi('speak.score', { n: score })})</span></p>
        ${sentenceHtml}
      </div>`;
  }

  mic.addEventListener('click', () => void start());
  modeBtns.forEach((b) =>
    b.addEventListener('click', () => {
      mode = b.dataset.spMode === 'sentence' ? 'sentence' : 'word';
      renderTarget();
    }),
  );
  document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'm' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t instanceof Element && t.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (body.hidden) return;
    e.preventDefault();
    void start();
  });
  window.addEventListener('ek:card', (e) => {
    word = (e as CustomEvent<ClientWord>).detail;
    if (listening) abortListening();
    renderTarget();
  });
}
