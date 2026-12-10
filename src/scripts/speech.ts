/**
 * English pronunciation via the Web Speech API (speechSynthesis).
 * Gracefully degrades when the browser has no speech support.
 */
import { bi } from './i18n';
import { toast } from './toast';

let cachedVoice: SpeechSynthesisVoice | null | undefined;
let warnedNoVoice = false;

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

function pickVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const norm = (l: string) => l.replace('_', '-').toLowerCase();
  const enUS = voices.filter((v) => norm(v.lang) === 'en-us');
  // Prefer natural/high-quality voices when available.
  const preferred = enUS.find((v) => /samantha|google us english|aria|jenny|natural/i.test(v.name));
  return preferred ?? enUS.find((v) => v.localService) ?? enUS[0] ?? voices.find((v) => norm(v.lang).startsWith('en')) ?? null;
}

if (isSpeechSupported()) {
  const refresh = () => (cachedVoice = pickVoice());
  refresh();
  window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
}

export interface SpeakOptions {
  rate?: number;
  onEnd?: () => void;
}

/** Speak English text. Returns false (and shows a message) if unsupported. */
export function speak(text: string, { rate = 0.85, onEnd }: SpeakOptions = {}): boolean {
  if (!isSpeechSupported()) {
    toast(bi('speech.unsupported'), 'warning', 4500);
    return false;
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  if (cachedVoice === undefined || cachedVoice === null) cachedVoice = pickVoice();
  if (cachedVoice) u.voice = cachedVoice;
  else if (!warnedNoVoice && synth.getVoices().length > 0) {
    warnedNoVoice = true;
    toast(bi('speech.noVoice'), 'info', 4000);
  }
  u.rate = rate;
  u.pitch = 1.05;
  if (onEnd) {
    u.onend = onEnd;
    u.onerror = onEnd;
  }
  synth.speak(u);
  return true;
}
