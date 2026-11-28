import { FieldDef, FormConfig, PathReader, Visibility } from './types';

const NUMERIC_TYPES: FieldDef['type'][] = ['integer', 'decimal'];

export const isNumericField = (field: FieldDef): boolean => NUMERIC_TYPES.includes(field.type);

export const getAggregate = (field: FieldDef): 'sum' | 'none' =>
  field.aggregate ?? (isNumericField(field) ? 'sum' : 'none');

export const getFields = <K extends string>(config: FormConfig<K>): FieldDef<K>[] =>
  Object.values<FieldDef<K>>(config.fields);

/** Kobo submissions are flat: `{ "g3/g4/TNumDeath": "3" }`. */
export const flatPathReader: PathReader = (submission, koboPath) => submission[koboPath];

/**
 * ODK Central's OData feed nests values by group:
 * `{ g3: { g4: { TNumDeath: "3" } } }`. Same koboPath, different traversal.
 */
export const nestedPathReader: PathReader = (submission, koboPath) =>
  koboPath.split('/').reduce<unknown>((value, segment) => {
    if (value === null || typeof value !== 'object') {
      return undefined;
    }

    return (value as Record<string, unknown>)[segment];
  }, submission);

/** app key -> koboPath, replaces hand-written maps such as `floodSpecificKeys`. */
export const buildKoboPathMap = <K extends string>(config: FormConfig<K>): Record<K, string> =>
  Object.fromEntries(getFields(config).map((field) => [field.key, field.koboPath])) as Record<
    K,
    string
  >;

/** koboPath -> app key, used to translate edited app values back to Kobo paths. */
export const buildKeyByKoboPathMap = <K extends string>(config: FormConfig<K>): Record<string, K> =>
  Object.fromEntries(getFields(config).map((field) => [field.koboPath, field.key]));

/** Maps a raw submission to app keys. Unknown paths are dropped. */
export const mapSubmission = <K extends string>(
  config: FormConfig<K>,
  submission: Record<string, unknown>,
  readPath: PathReader = flatPathReader,
): Partial<Record<K, unknown>> =>
  Object.fromEntries(
    getFields(config)
      .map((field) => [field.key, readPath(submission, field.koboPath)] as const)
      .filter(([, value]) => value !== undefined),
  ) as Partial<Record<K, unknown>>;

const isEmpty = (value: unknown): boolean => value === undefined || value === null || value === '';

/** koboPaths of required fields missing from a submission. */
export const findMissingRequiredFields = (
  config: FormConfig,
  submission: Record<string, unknown>,
  readPath: PathReader = flatPathReader,
): string[] =>
  getFields(config)
    .filter((field) => !field.optional && isEmpty(readPath(submission, field.koboPath)))
    .map((field) => field.koboPath);

/** Fields visible in a context, in `sectionOrder` order. */
export const getVisibleFields = <K extends string>(
  config: FormConfig<K>,
  visibility: Visibility,
): FieldDef<K>[] =>
  getFields(config)
    .filter((field) => field.visibility.includes(visibility))
    .sort(
      (a, b) => config.sectionOrder.indexOf(a.section) - config.sectionOrder.indexOf(b.section),
    );

/** UI-agnostic column groups, one per section, for tables and reports. */
export const buildColumnsBySection = <K extends string>(
  config: FormConfig<K>,
  visibility: Visibility,
): { section: string; fields: FieldDef<K>[] }[] => {
  const fields = getVisibleFields(config, visibility);

  return config.sectionOrder
    .map((section) => ({ section, fields: fields.filter((field) => field.section === section) }))
    .filter((group) => group.fields.length > 0);
};

const toNumber = (value: unknown): number => {
  const numberValue = Number(value);

  return Number.isFinite(numberValue) ? numberValue : 0;
};

/** Sums every `report` field whose aggregate is `sum` across rows keyed by app key. */
export const aggregateSubmissions = <K extends string>(
  config: FormConfig<K>,
  rows: Partial<Record<K, unknown>>[],
): Partial<Record<K, number>> =>
  Object.fromEntries(
    getVisibleFields(config, 'report')
      .filter((field) => getAggregate(field) === 'sum')
      .map((field) => [
        field.key,
        rows.reduce((total, row) => total + toNumber(row[field.key]), 0),
      ]),
  ) as Partial<Record<K, number>>;

/** Every label translation key the form needs. */
export const buildTranslationKeys = (config: FormConfig): string[] =>
  [
    ...new Set(
      getFields(config).flatMap((field) => [
        ...(field.labelKey === undefined ? [] : [field.labelKey]),
        ...Object.values(field.choiceLabelKeys ?? {}),
      ]),
    ),
  ].sort();

/** Flags submissions coming from a Kobo form version this config wasn't checked against. */
export const checkFormVersion = (
  config: FormConfig,
  version: string | undefined,
): 'known' | 'unknown' | 'missing' => {
  if (version === undefined || version === '') {
    return 'missing';
  }

  return config.knownVersions.includes(version) ? 'known' : 'unknown';
};
