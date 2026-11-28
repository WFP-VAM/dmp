import type { FloodDto } from '../FloodDto';
import { buildKoboPathMap } from '../form-config/factories';
import {
  floodFormConfig,
  floodSpecificFields,
  FloodSpecificKey,
} from '../form-config/forms/flood.config';

/**
 * Kept for existing imports. Both values are derived from `floodFormConfig`,
 * which is now the single place where flood fields are declared.
 */
export const FloodSpecific = Object.fromEntries(
  Object.keys(floodSpecificFields).map((key) => [key, key]),
) as { readonly [K in FloodSpecificKey]: K };

/** FloodDto keys holding a string answer, i.e. the question paths. */
type FloodDtoAnswerPath = {
  [P in keyof FloodDto]-?: FloodDto[P] extends string | undefined ? P : never;
}[keyof FloodDto];

// Typed as FloodDto answer paths so that `form[floodSpecificKeys.x]` is a
// string; the form-config tests check that every koboPath is declared on FloodDto.
export const floodSpecificKeys: Readonly<Record<FloodSpecificKey, FloodDtoAnswerPath>> =
  Object.fromEntries(
    Object.entries(buildKoboPathMap(floodFormConfig)).filter(([key]) => key in floodSpecificFields),
  ) as Record<FloodSpecificKey, FloodDtoAnswerPath>;

export type FloodSpecificType = Record<FloodSpecificKey, string | undefined>;
