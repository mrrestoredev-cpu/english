import type { WordSummary as ClientWord } from '../data/vocabulary';

let cache: Promise<ClientWord[]> | null = null;

/** All words from /data/words.json (fetched once per page, then HTTP-cached). */
export function loadWords(): Promise<ClientWord[]> {
  cache ??= fetch('/data/words.json')
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<ClientWord[]>;
    })
    .catch((err) => {
      cache = null; // allow a retry
      throw err;
    });
  return cache;
}
