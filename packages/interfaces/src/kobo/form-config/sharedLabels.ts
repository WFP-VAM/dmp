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
  'villagesAffected', // # of Villages Affected
  'totalPeople',
  'totalDead',
  'evacuated', // livestock
  'dead', // livestock
  'missing', // livestock
  'schools',
  'students',
  'withWater', // water sources that still have water
  'dry', // water sources without water
] as const;

export type SharedLabel = typeof SHARED_LABELS[number];

export const getSharedLabelKey = (label: SharedLabel): string => `table.COMMON.label.${label}`;
