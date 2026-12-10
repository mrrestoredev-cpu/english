/**
 * Build-time check: a Kokoro voice is offered only when every recording the
 * default voice has also exists for it (public/audio/v/<voice>/…).
 * Evaluated once per build.
 */
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { voices, type VoiceOption } from './voices';

const base = join(process.cwd(), 'public/audio');

function listMp3(dir: string, rel = ''): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) return e.name === 'v' && rel === '' ? [] : listMp3(join(dir, e.name), `${rel}${e.name}/`);
    return e.name.endsWith('.mp3') ? [`${rel}${e.name}`] : [];
  });
}

const defaultFiles = listMp3(base);

export const voiceReady: Record<VoiceOption['id'], boolean> = Object.fromEntries(
  voices.map((v) => {
    if (v.prefix === null || v.prefix === '/audio/') return [v.id, true];
    const dir = join(process.cwd(), 'public', v.prefix);
    return [v.id, defaultFiles.length > 0 && defaultFiles.every((f) => existsSync(join(dir, f)))];
  }),
) as Record<VoiceOption['id'], boolean>;
