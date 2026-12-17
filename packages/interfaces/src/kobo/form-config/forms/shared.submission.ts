import { field } from '../fieldBuilders';
import { FieldDef } from '../types';

const shared = <K extends string, P extends string, O extends boolean>(
  definition: Omit<FieldDef<K, P, O>, 'visibility' | 'section'>,
): FieldDef<K, P, O> => field({ ...definition, visibility: ['hidden'], section: '' });

/**
 * Reporter, location and disaster type questions, common to every form but
 * under form-specific Kobo groups. They are shown by the common form header,
 * not by the config tables, so they stay out of the forms' `fields`. Only the
 * drought form lets the reporter name be skipped.
 */
export const buildSharedFieldList = <
  R extends string,
  L extends string,
  V extends string,
  O extends boolean,
>(
  reporterGroup: R,
  locationGroup: L,
  villageName: V,
  entryNameOptional: O,
) => [
  shared({
    key: 'entryName',
    koboPath: `${reporterGroup}/q_Enum` as const,
    type: 'text',
    optional: entryNameOptional,
  }),
  shared({
    key: 'function',
    koboPath: `${reporterGroup}/q_Funtion` as const,
    type: 'text',
    optional: true,
  }),
  shared({
    key: 'phone',
    koboPath: `${reporterGroup}/q_Phone` as const,
    type: 'text',
    optional: true,
  }),
  shared({
    key: 'entryDate',
    koboPath: `${reporterGroup}/Date_report` as const,
    type: 'date',
    optional: false,
  }),
  shared({
    key: 'province',
    koboPath: `${locationGroup}/Province` as const,
    type: 'text',
    optional: false,
    constraint: { length: 2 },
  }),
  shared({
    key: 'district',
    koboPath: `${locationGroup}/District` as const,
    type: 'text',
    optional: false,
    constraint: { length: 4 },
  }),
  shared({
    key: 'commune',
    koboPath: `${locationGroup}/Commune` as const,
    type: 'text',
    optional: false,
    constraint: { length: 6 },
  }),
  // select_multiple in Kobo: space separated village codes.
  shared({
    key: 'village',
    koboPath: `${locationGroup}/${villageName}` as const,
    type: 'text',
    optional: true,
  }),
  shared({
    key: 'disasterDate',
    koboPath: `${locationGroup}/Date_Dis` as const,
    type: 'date',
    optional: false,
  }),
  shared({
    key: 'disTyp',
    koboPath: `${locationGroup}/DisTyp` as const,
    type: 'text',
    optional: false,
    constraint: { pattern: '^[0-9]+$' },
  }),
];

export { shared };
