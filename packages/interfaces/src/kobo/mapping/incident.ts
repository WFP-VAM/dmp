import { buildKoboPathMap } from '../form-config/factories';
import {
  incidentFormConfig,
  IncidentSpecificField,
  incidentSpecificFields,
  IncidentSpecificKey,
} from '../form-config/forms/incident.config';

/**
 * Kept for existing imports. Both values are derived from `incidentFormConfig`,
 * which is now the single place where incident fields are declared.
 */
export const IncidentSpecific = Object.fromEntries(
  Object.keys(incidentSpecificFields).map((key) => [key, key]),
) as { readonly [K in IncidentSpecificKey]: K };

// Keeps each path as a literal type so that `form[incidentSpecificKeys.x]` is a string.
export const incidentSpecificKeys = buildKoboPathMap(incidentFormConfig) as {
  readonly [F in IncidentSpecificField as F['key']]: F['koboPath'];
};
