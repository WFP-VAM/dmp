import { KoboCommonKeys } from '../mapping/commonKeys';
import { FieldDef } from './types';

/**
 * Group names differ between forms (`g1`/`g2` for flood, `G1`/`G2` for
 * incident, `group_ve4vz14`/`group_yu9nq00` for drought), so common fields are
 * built from the form's group names instead of being copied in every form.
 */
export interface CommonFieldGroups {
  /** Group holding the reporter questions (q_Enum, q_Phone...). */
  reporter: string;
  /** Group holding the location questions (Province, District...). */
  location: string;
  /** Name of the village question, `village` or `Village` depending on the form. */
  villageField: string;
}

export type CommonFieldKey =
  | KoboCommonKeys.id
  | KoboCommonKeys.entryName
  | KoboCommonKeys.phone
  | KoboCommonKeys.entryDate
  | KoboCommonKeys.province
  | KoboCommonKeys.district
  | KoboCommonKeys.commune
  | KoboCommonKeys.village
  | KoboCommonKeys.disasterDate
  | KoboCommonKeys.disTyp
  | KoboCommonKeys.validationStatus
  | KoboCommonKeys.submissionTime
  | 'formhubUuid'
  | 'start'
  | 'end'
  | 'reporterFunction'
  | 'version'
  | 'instanceId'
  | 'deprecatedId'
  | 'xformIdString'
  | 'uuid'
  | 'attachments'
  | 'status'
  | 'geolocation'
  | 'tags'
  | 'notes'
  | 'submittedBy';

export const COMMON_SECTION = 'common';

const meta = (
  key: CommonFieldKey,
  koboPath: string,
  type: FieldDef['type'],
  optional = false,
): FieldDef<CommonFieldKey> => ({
  key,
  koboPath,
  type,
  optional,
  visibility: ['meta'],
  section: COMMON_SECTION,
});

const reporterFields = (
  group: string,
): Partial<Record<CommonFieldKey, FieldDef<CommonFieldKey>>> => ({
  [KoboCommonKeys.entryName]: {
    key: KoboCommonKeys.entryName,
    koboPath: `${group}/q_Enum`,
    type: 'text',
    optional: false,
    visibility: ['table'],
    section: COMMON_SECTION,
    labelKey: 'forms_table.headers.entry_name',
  },
  reporterFunction: {
    key: 'reporterFunction',
    koboPath: `${group}/q_Funtion`,
    type: 'text',
    optional: true,
    visibility: ['hidden'],
    section: COMMON_SECTION,
    note: '"q_Funtion" is a typo in the live XLSForm. Do not fix it here or ingestion breaks.',
  },
  [KoboCommonKeys.phone]: {
    key: KoboCommonKeys.phone,
    koboPath: `${group}/q_Phone`,
    type: 'text',
    optional: true,
    visibility: ['table'],
    section: COMMON_SECTION,
    labelKey: 'forms_table.headers.phone',
  },
  [KoboCommonKeys.entryDate]: {
    key: KoboCommonKeys.entryDate,
    koboPath: `${group}/Date_report`,
    type: 'date',
    optional: false,
    visibility: ['table'],
    section: COMMON_SECTION,
    labelKey: 'forms_table.headers.entry_date',
  },
});

const locationField = (
  key: KoboCommonKeys.province | KoboCommonKeys.district | KoboCommonKeys.commune,
  koboPath: string,
  length: number,
): FieldDef<CommonFieldKey> => ({
  key,
  koboPath,
  type: 'text',
  optional: false,
  visibility: ['table', 'report', 'summary'],
  section: COMMON_SECTION,
  labelKey: `forms_table.headers.${key}`,
  constraint: { length },
});

const locationFields = (
  group: string,
  villageField: string,
): Partial<Record<CommonFieldKey, FieldDef<CommonFieldKey>>> => ({
  [KoboCommonKeys.province]: locationField(KoboCommonKeys.province, `${group}/Province`, 2),
  [KoboCommonKeys.district]: locationField(KoboCommonKeys.district, `${group}/District`, 4),
  [KoboCommonKeys.commune]: locationField(KoboCommonKeys.commune, `${group}/Commune`, 6),
  [KoboCommonKeys.village]: {
    key: KoboCommonKeys.village,
    koboPath: `${group}/${villageField}`,
    type: 'select_multiple',
    // The DTO validates it with a bare @IsString(), i.e. as required.
    optional: false,
    visibility: ['table', 'report'],
    section: COMMON_SECTION,
    labelKey: 'table.COMMON.column.village',
    allowedValuesFrom: 'gazetteer',
    note: 'Choices are the village codes of the gazetteer, filtered by commune.',
  },
  [KoboCommonKeys.disasterDate]: {
    key: KoboCommonKeys.disasterDate,
    koboPath: `${group}/Date_Dis`,
    type: 'date',
    optional: false,
    visibility: ['table'],
    section: COMMON_SECTION,
    labelKey: 'forms_table.headers.dis_date',
  },
  [KoboCommonKeys.disTyp]: {
    key: KoboCommonKeys.disTyp,
    koboPath: `${group}/DisTyp`,
    type: 'text',
    optional: false,
    visibility: ['table'],
    section: COMMON_SECTION,
    labelKey: 'forms_table.headers.dis_type',
    constraint: { pattern: '^[0-9]+$' },
  },
});

const metaFields = (): Partial<Record<CommonFieldKey, FieldDef<CommonFieldKey>>> => ({
  [KoboCommonKeys.id]: meta(KoboCommonKeys.id, '_id', 'integer'),
  formhubUuid: meta('formhubUuid', 'formhub/uuid', 'text'),
  start: meta('start', 'start', 'datetime'),
  end: meta('end', 'end', 'datetime'),
  version: meta('version', '__version__', 'text'),
  instanceId: meta('instanceId', 'meta/instanceID', 'text'),
  deprecatedId: meta('deprecatedId', 'meta/deprecatedID', 'text', true),
  xformIdString: meta('xformIdString', '_xform_id_string', 'text'),
  uuid: meta('uuid', '_uuid', 'text'),
  attachments: meta('attachments', '_attachments', 'json'),
  status: meta('status', '_status', 'text'),
  geolocation: meta('geolocation', '_geolocation', 'json'),
  [KoboCommonKeys.submissionTime]: meta(
    KoboCommonKeys.submissionTime,
    '_submission_time',
    'datetime',
  ),
  tags: meta('tags', '_tags', 'json'),
  notes: meta('notes', '_notes', 'json'),
  [KoboCommonKeys.validationStatus]: meta(
    KoboCommonKeys.validationStatus,
    '_validation_status',
    'json',
    true,
  ),
  submittedBy: meta('submittedBy', '_submitted_by', 'text', true),
});

/** Fields shared by every Kobo form: system metadata, reporter and location. */
export const buildCommonFields = ({
  reporter,
  location,
  villageField,
}: CommonFieldGroups): Record<CommonFieldKey, FieldDef<CommonFieldKey>> =>
  ({
    ...metaFields(),
    ...reporterFields(reporter),
    ...locationFields(location, villageField),
  } as Record<CommonFieldKey, FieldDef<CommonFieldKey>>);
