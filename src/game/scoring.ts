export function calculateAccuracy(correctChars: number, mistakes: number): number {
  const total = correctChars + mistakes;
  if (total === 0) return 100;
  return Math.round((correctChars / total) * 100);
}

export function calculateWpm(correctChars: number, elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  const minutes = elapsedMs / 1000 / 60;
  return Math.round((correctChars / 5) / minutes);
}
