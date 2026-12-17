import { Aggregate, FieldDef, FormConfig, Visibility } from './types';

const NUMERIC_TYPES: FieldDef['type'][] = ['integer', 'decimal'];

export const isNumericField = (field: FieldDef): boolean => NUMERIC_TYPES.includes(field.type);

export const getAggregate = (field: FieldDef): Aggregate =>
  field.aggregate ?? (isNumericField(field) ? 'sum' : 'none');

export const getFields = <K extends string>(config: FormConfig<K>): FieldDef<K>[] =>
  Object.values<FieldDef<K>>(config.fields);

/** app key -> koboPath, replaces hand-written maps such as `floodSpecificKeys`. */
export const buildKoboPathMap = <K extends string>(config: FormConfig<K>): Record<K, string> =>
  Object.fromEntries(getFields(config).map((field) => [field.key, field.koboPath])) as Record<
    K,
    string
  >;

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

/** Keys summed across submissions in reports: numeric fields not marked `aggregate: 'none'`. */
export const getSumKeys = <K extends string>(config: FormConfig<K>): K[] =>
  getFields(config)
    .filter((field) => getAggregate(field) === 'sum')
    .map((field) => field.key);

/** Keys counted per choice in reports (`aggregate: 'countByChoice'`). */
export const getCountByChoiceKeys = <K extends string>(config: FormConfig<K>): K[] =>
  getFields(config)
    .filter((field) => getAggregate(field) === 'countByChoice')
    .map((field) => field.key);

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
