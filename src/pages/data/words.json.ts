/**
 * Static JSON of every word (built to /data/words.json).
 * Loaded lazily by the quiz and dashboard so pages stay small; cached by the
 * browser and shared between pages.
 */
import { toWordSummary, vocabulary } from '../../data/vocabulary';

export function GET() {
  return new Response(JSON.stringify(vocabulary.map(toWordSummary)), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
