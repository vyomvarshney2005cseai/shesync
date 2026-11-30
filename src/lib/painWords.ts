// Pain in words, not numbers: what she picks, and the number kept for reports and trends.
export const PAIN_WORDS = [
  { id: 'none', label: 'None', value: 0 },
  { id: 'mild', label: 'Mild', value: 2 },
  { id: 'moderate', label: 'Moderate', value: 5 },
  { id: 'severe', label: 'Severe', value: 7 },
  { id: 'very_severe', label: 'Very severe', value: 9 },
] as const;

/** Which word a saved pain number belongs to (older entries were 0–10). */
export function painIndex(value: number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  if (value <= 0) return 0;
  if (value <= 3) return 1;
  if (value <= 6) return 2;
  if (value <= 8) return 3;
  return 4;
}

export function painLabel(value: number | null | undefined): string {
  const i = painIndex(value);
  return i === null ? '' : PAIN_WORDS[i].label;
}
