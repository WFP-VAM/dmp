import { buildKoboPathMap } from '../form-config/factories';
import {
  droughtFormConfig,
  DroughtSpecificField,
  droughtSpecificFields,
  DroughtSpecificKey,
} from '../form-config/forms/drought.config';

/**
 * Kept for existing imports. Both values are derived from `droughtFormConfig`,
 * which is now the single place where drought fields are declared.
 */
export const DroughtSpecific = Object.fromEntries(
  Object.keys(droughtSpecificFields).map((key) => [key, key]),
) as { readonly [K in DroughtSpecificKey]: K };

// Keeps each path as a literal type so that `form[droughtSpecificKeys.x]` is a string.
export const droughtSpecificKeys = buildKoboPathMap(droughtFormConfig) as {
  readonly [F in DroughtSpecificField as F['key']]: F['koboPath'];
};
