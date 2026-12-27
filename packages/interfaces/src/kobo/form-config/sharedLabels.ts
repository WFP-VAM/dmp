/**
 * Column labels that several fields share, translated once under
 * `table.COMMON.label` in the frontend translations.
 */
export const SHARED_LABELS = [
  'affected',
  'damaged',
  'people',
  'families',
  'men',
  'women',
  'children',
  'elderly',
  'disabled',
  'villagesAffected',
  'totalPeople',
  'totalDead',
  'evacuated',
  'dead',
  'missing',
  'schools',
  'students',
  'withWater',
  'dry',
] as const;

export type SharedLabel = typeof SHARED_LABELS[number];

export const getSharedLabelKey = (label: SharedLabel): string => `table.COMMON.label.${label}`;
