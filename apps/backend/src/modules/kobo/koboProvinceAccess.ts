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

// A caller scoped to a province (PCDM) must not move a record out of that province through the
// location fields of a form edit. The province, when sent, must be theirs. District and commune
// codes start with their province code; an empty value moves nothing and is allowed.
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

  if (provinceMoved || areaMoved) {
    throw new ForbiddenException('A report cannot be moved out of your province');
  }
};
