import { buildKoboPathMap } from '../form-config/factories';
import {
  floodFormConfig,
  FloodSpecificField,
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

// Keeps each path as a literal type so that `form[floodSpecificKeys.x]` is a string.
export const floodSpecificKeys = buildKoboPathMap(floodFormConfig) as {
  readonly [F in FloodSpecificField as F['key']]: F['koboPath'];
};

export type FloodSpecificType = Record<FloodSpecificKey, string | undefined>;
