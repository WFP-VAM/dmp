import Mapping from '../webhook/mapping.json';

const VILLAGE_CODE_LENGTH = 8;
const COMMUNE_CODE_LENGTH = 6;

const communeCodes = new Set(Object.keys(Mapping.commune));

export interface Village {
  villageCode: string;
  communeCode: string;
}

/**
 * The 8-digit gazetteer code of a village and its commune, or undefined when the code is not in a
 * known commune.
 *
 * A gazetteer village code is its commune code plus two digits. Kobo drops the leading zero in
 * provinces 01-09 (1020101 is village 01020101, in commune 010201). The `commune` column of the
 * Kobo village choices is not used: for about 270 villages it is mistyped, often as a code that
 * does not exist (80109 instead of 080109).
 */
export const resolveVillage = (koboCode: string): Village | undefined => {
  if (!/^\d{7,8}$/.test(koboCode)) return undefined;

  const villageCode = koboCode.padStart(VILLAGE_CODE_LENGTH, '0');
  const communeCode = villageCode.slice(0, COMMUNE_CODE_LENGTH);

  return communeCodes.has(communeCode) ? { villageCode, communeCode } : undefined;
};
