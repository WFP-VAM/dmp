import Mapping from '../webhook/mapping.json';

const VILLAGE_CODE_LENGTH = 8;
const COMMUNE_CODE_LENGTH = 6;

const communeCodes = new Set(Object.keys(Mapping.commune));

/**
 * The commune of a village, or undefined when the code is not in a known commune.
 *
 * A gazetteer village code is its commune code plus two digits. Kobo drops the leading zero in
 * provinces 01-09 (1020101 is in commune 010201). The `commune` column of the Kobo village choices
 * is not used: for about 270 villages it is mistyped, often as a code that does not exist
 * (80109 instead of 080109).
 */
export const getVillageCommune = (villageCode: string): string | undefined => {
  if (!/^\d{7,8}$/.test(villageCode)) return undefined;

  const communeCode = villageCode.padStart(VILLAGE_CODE_LENGTH, '0').slice(0, COMMUNE_CODE_LENGTH);

  return communeCodes.has(communeCode) ? communeCode : undefined;
};
