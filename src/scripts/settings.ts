/** Voice + speed preferences, stored per device in LocalStorage. */
import { DEFAULT_VOICE, speeds, voices, type VoiceOption } from '../data/voices';

export const SETTINGS_KEY = 'ek:settings';
export const SETTINGS_EVENT = 'ek:settings';

export interface Settings {
  voice: VoiceOption['id'];
  speed: (typeof speeds)[number]['id'];
}

const DEFAULTS: Settings = { voice: DEFAULT_VOICE, speed: 'normal' };

export function getSettings(): Settings {
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') as Partial<Settings>;
    return {
      voice: voices.some((v) => v.id === raw.voice) ? (raw.voice as Settings['voice']) : DEFAULTS.voice,
      speed: speeds.some((s) => s.id === raw.speed) ? (raw.speed as Settings['speed']) : DEFAULTS.speed,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(patch: Partial<Settings>): Settings {
  const next = { ...getSettings(), ...patch };
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new CustomEvent(SETTINGS_EVENT, { detail: next }));
  return next;
}

export function currentVoice(): VoiceOption {
  const id = getSettings().voice;
  return voices.find((v) => v.id === id) ?? voices[0]!;
}

export function currentRate(): number {
  const id = getSettings().speed;
  return speeds.find((s) => s.id === id)?.rate ?? 1;
}

/** Map a default-voice URL (/audio/…) to the chosen voice; null = use device voice. */
export function voiceUrl(url: string | undefined, voice: VoiceOption = currentVoice()): string | null {
  if (!url || voice.prefix === null) return null;
  return url.startsWith('/audio/') ? voice.prefix + url.slice('/audio/'.length) : url;
}
