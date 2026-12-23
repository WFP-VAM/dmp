import { KoboCommonKeys } from '@wfp-dmp/interfaces';
import { Dayjs } from 'dayjs';
import { mapKeys, omit, pickBy } from 'lodash';

import { DroughtFormType } from 'components/FormValidation/DroughtFormValidation/DroughtFormType';
import { FloodFormType } from 'components/FormValidation/FloodFormValidation/FloodFormType';
import { IncidentFormType } from 'components/FormValidation/IncidentFormValidation/IncidentFormType';

export const formatFormToRaw = (
  formValues: FloodFormType | DroughtFormType | IncidentFormType,
  commonKeysMapping: Record<string, string>,
  specificKeysMapping: Record<string, string>,
) => {
  const commonData: Omit<
    Record<KoboCommonKeys, string | null>,
    'id' | 'validationStatus' | 'submissionTime' | 'village'
  > & { village: string[] } = {
    province: formValues.region.province[0],
    district: formValues.region.district[0],
    commune: formValues.region.commune[0],
    village: formValues.region.village,
    location: formValues.region.commune[0],
    entryName: formValues.interviewer,
    disTyp: formValues.disTyp,
    phone: formValues.phone,
    entryDate: toKoboDate(formValues.reportDate),
    disasterDate: toKoboDate(formValues.incidentDate),
  };

  const specificData = omit(formValues.specific, ['id']);

  const koboFormatData = {
    ...mapKeys(commonData, (_, key) => commonKeysMapping[key]),
    ...mapKeys(specificData, (_, key) => specificKeysMapping[key]),
  };

  return Object.fromEntries(
    Object.entries(koboFormatData)
      .filter(([key]) => key !== '' && key !== 'undefined')
      .map(([key, value]) => [key, toKoboValue(value)]),
  );
};

/**
 * The answers that differ from the loaded submission, so that saving one field
 * never rewrites, or revalidates, the others. A cleared answer is sent as `null`.
 */
export const formatChangesToRaw = <
  T extends FloodFormType | DroughtFormType | IncidentFormType,
>(
  initialValues: T,
  formValues: T,
  commonKeysMapping: Record<string, string>,
  specificKeysMapping: Record<string, string>,
): Record<string, string | null> => {
  const initial = formatFormToRaw(
    initialValues,
    commonKeysMapping,
    specificKeysMapping,
  );
  const current = formatFormToRaw(
    formValues,
    commonKeysMapping,
    specificKeysMapping,
  );

  return pickBy(current, (value, key) => value !== (initial[key] ?? null));
};

/** `null` for a date that was cleared or only partly typed. */
const toKoboDate = (date: Dayjs | null): string | null =>
  date?.isValid() === true ? date.format('YYYY-MM-DD') : null;

const toKoboList = (values: readonly unknown[]): string | null => {
  const joined = values.join(' ');

  return joined === '' ? null : joined;
};

const toKoboValue = (value: unknown): string | null => {
  if (value === '' || value === undefined || value === null) {
    return null;
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  if (typeof value === 'string') {
    return value;
  }

  if (Array.isArray(value)) {
    return toKoboList(value);
  }

  return null;
};
