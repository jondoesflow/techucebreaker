export const MAX_POINTS = 1000;

export function computePoints(
  correct: boolean,
  elapsedSec: number,
  timeLimitSec: number,
): number {
  if (!correct) return 0;
  const clamped = Math.max(0, Math.min(elapsedSec, timeLimitSec));
  const ratio = timeLimitSec > 0 ? clamped / timeLimitSec : 0;
  return Math.round(MAX_POINTS * (1 - 0.5 * ratio));
}
