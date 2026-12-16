/** Taps needed before a rate is shown. */
export const MIN_TAPS = 4;
/** A pause longer than this starts a new measurement. */
export const MAX_GAP_MS = 3000;
/** Only the most recent taps count, so the rate follows the pulse. */
export const TAP_WINDOW = 12;

export type Zone = "low" | "normal" | "high";

export function addTap(taps: readonly number[], now: number): number[] {
  const last = taps.at(-1);
  if (last !== undefined && now - last > MAX_GAP_MS) return [now];
  return [...taps, now].slice(-TAP_WINDOW);
}

export function computeBpm(taps: readonly number[]): number | null {
  if (taps.length < MIN_TAPS) return null;
  const first = taps[0];
  const last = taps.at(-1);
  if (first === undefined || last === undefined || last <= first) return null;
  return Math.round(((taps.length - 1) * 60000) / (last - first));
}

/** Resting adult ranges: under 60 low, 60 to 100 normal, over 100 high. */
export function zoneFor(bpm: number): Zone {
  if (bpm < 60) return "low";
  if (bpm <= 100) return "normal";
  return "high";
}

export function summarize(values: readonly number[]) {
  if (values.length === 0) return null;
  const total = values.reduce((sum, v) => sum + v, 0);
  return {
    min: Math.min(...values),
    max: Math.max(...values),
    avg: Math.round(total / values.length),
  };
}
