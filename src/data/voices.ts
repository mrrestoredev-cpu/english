import type { Localized } from '../types';

/**
 * Voices offered in the voice settings.
 * - Kokoro voices are pre-recorded by tools/tts (VOICE=<id> npm run generate).
 *   The default lives in /audio/…, others in /audio/v/<id>/… (same file names).
 * - "device" uses the browser's built-in speech synthesis.
 */
export interface VoiceOption {
  id: 'af_heart' | 'af_bella' | 'am_michael' | 'device';
  name: Localized;
  emoji: string;
  description: Localized;
  /** URL prefix replacing "/audio/"; null = browser voice */
  prefix: string | null;
}

export const DEFAULT_VOICE: VoiceOption['id'] = 'af_heart';

export const voices: VoiceOption[] = [
  {
    id: 'af_heart',
    name: { vi: 'Heart', en: 'Heart' },
    emoji: '👩',
    description: { vi: 'Giọng nữ ấm áp, dịu dàng (mặc định)', en: 'Warm, gentle female voice (default)' },
    prefix: '/audio/',
  },
  {
    id: 'af_bella',
    name: { vi: 'Bella', en: 'Bella' },
    emoji: '👧',
    description: { vi: 'Giọng nữ trong trẻo, vui tươi', en: 'Bright, cheerful female voice' },
    prefix: '/audio/v/af_bella/',
  },
  {
    id: 'am_michael',
    name: { vi: 'Michael', en: 'Michael' },
    emoji: '👨',
    description: { vi: 'Giọng nam trầm, rõ ràng', en: 'Calm, clear male voice' },
    prefix: '/audio/v/am_michael/',
  },
  {
    id: 'device',
    name: { vi: 'Giọng thiết bị', en: 'Device voice' },
    emoji: '📱',
    description: { vi: 'Giọng có sẵn trên thiết bị (chất lượng tùy máy)', en: 'Your device’s built-in voice (quality varies)' },
    prefix: null,
  },
];

export const speeds = [
  { id: 'slow', rate: 0.8, label: { vi: 'Chậm', en: 'Slow' }, emoji: '🐢' },
  { id: 'normal', rate: 1, label: { vi: 'Vừa', en: 'Normal' }, emoji: '🙂' },
  { id: 'fast', rate: 1.2, label: { vi: 'Nhanh', en: 'Fast' }, emoji: '🐇' },
] as const;

/** Short clip used for "Listen" in the settings (same text for every voice). */
export const SAMPLE_CLIP = '/audio/animals/cat-example.mp3';
export const SAMPLE_TEXT = 'I have a cat.';
