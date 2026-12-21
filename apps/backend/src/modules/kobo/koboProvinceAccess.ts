import { ForbiddenException } from '@nestjs/common';
import { DisasterType, koboKeys } from '@wfp-dmp/interfaces';

const isEmpty = (value: unknown) => value === null || value === undefined || value === '';

// Answer validation accepts a finite number and checks it as a string, without rewriting the body.
const asLocationCode = (value: unknown): string | undefined => {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);

  return undefined;
};

const isCodeInProvince = (value: unknown, province: string) => {
  if (isEmpty(value)) return true;
  const code = asLocationCode(value);

  return code?.startsWith(province) === true;
};

// Villages are space separated codes. Kobo drops their leading zero in provinces 01-09
// (1020101 is in province 01), so each code is padded to its full length first.
const areVillagesInProvince = (value: unknown, province: string) => {
  if (isEmpty(value)) return true;
  const codes = asLocationCode(value)?.split(/\s+/).filter(Boolean);

  return codes?.every((code) => code.padStart(8, '0').startsWith(province)) === true;
};

// A caller scoped to a province (PCDM) must not move a record out of that province through the
// location fields of a form edit. The province, when sent, must be theirs. District, commune and
// village codes start with their province code; an empty value moves nothing and is allowed.
export const assertLocationInProvince = (
  province: string | undefined,
  disasterType: DisasterType,
  body: Record<string, unknown>,
): void => {
  if (province === undefined) return;

  const keys = koboKeys[disasterType];
  const sent = (key: string) => Object.prototype.hasOwnProperty.call(body, key);
  const provinceMoved = sent(keys.province) && asLocationCode(body[keys.province]) !== province;
  const areaMoved = [keys.district, keys.commune].some(
    (key) => sent(key) && !isCodeInProvince(body[key], province),
  );

  const villagesMoved = sent(keys.village) && !areVillagesInProvince(body[keys.village], province);

  if (provinceMoved || areaMoved || villagesMoved) {
    throw new ForbiddenException('A report cannot be moved out of your province');
  }
};
