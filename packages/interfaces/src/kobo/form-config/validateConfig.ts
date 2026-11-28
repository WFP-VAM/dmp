import { getFields, isNumericField } from './factories';
import { FieldDef, FormConfig } from './types';

const SELECT_TYPES: FieldDef['type'][] = ['select_one', 'select_multiple'];
const UNLABELLED_VISIBILITIES = ['hidden', 'meta'];

const findDuplicates = (values: string[]): string[] => [
  ...new Set(values.filter((value, index) => values.indexOf(value) !== index)),
];

const isShown = (field: FieldDef): boolean =>
  field.visibility.some((visibility) => !UNLABELLED_VISIBILITIES.includes(visibility));

const hasChoices = (field: FieldDef): boolean =>
  field.allowedValues !== undefined || field.allowedValuesFrom !== undefined;

type FieldRule = [isBroken: (field: FieldDef, recordKey: string) => boolean, message: string];

const getFieldRules = (config: FormConfig): FieldRule[] => [
  [(field, recordKey) => field.key !== recordKey, 'key does not match its record key'],
  [(field) => !config.sectionOrder.includes(field.section), 'section is not in sectionOrder'],
  [
    (field) => SELECT_TYPES.includes(field.type) && !hasChoices(field),
    'select field has no allowedValues',
  ],
  [
    (field) => field.aggregate === 'sum' && !isNumericField(field),
    'aggregate "sum" on a non-numeric field',
  ],
  [(field) => isShown(field) && field.labelKey === undefined, 'visible field has no labelKey'],
  [(field) => field.visibility.length === 0, 'empty visibility'],
  [
    (field) =>
      Object.keys(field.choiceLabelKeys ?? {}).some(
        (value) => !(field.allowedValues ?? []).includes(value),
      ),
    'choiceLabelKeys has a value missing from allowedValues',
  ],
];

/** A header group must cover consecutive columns of a single section. */
const findSplitGroups = (config: FormConfig): string[] => {
  const runs = getFields(config)
    .map((field) => (field.group === undefined ? '' : `${field.section}/${field.group}`))
    .filter((run, index, all) => index === 0 || all[index - 1] !== run);

  return findDuplicates(runs).filter((run) => run !== '');
};

const findUnknownSectionGroups = (config: FormConfig): string[] =>
  Object.keys(config.sectionGroups ?? {}).filter(
    (section) => !config.sectionOrder.includes(section),
  );

/** Structural checks run in CI. Returns a list of errors, empty when the config is valid. */
export const validateConfig = (config: FormConfig): string[] => {
  const rules = getFieldRules(config);
  const fieldErrors = Object.entries<FieldDef>(config.fields).flatMap(([recordKey, field]) =>
    rules
      .filter(([isBroken]) => isBroken(field, recordKey))
      .map(([, message]) => `${recordKey}: ${message}`),
  );
  const duplicatePaths = findDuplicates(getFields(config).map((field) => field.koboPath));

  return [
    ...fieldErrors,
    ...duplicatePaths.map((path) => `duplicate koboPath "${path}"`),
    ...findDuplicates(config.sectionOrder).map((section) => `duplicate section "${section}"`),
    ...findSplitGroups(config).map((group) => `group "${group}" is split`),
    ...findUnknownSectionGroups(config).map(
      (section) => `sectionGroups has unknown section "${section}"`,
    ),
  ];
};
