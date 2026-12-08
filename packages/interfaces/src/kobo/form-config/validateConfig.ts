import { getFields, isNumericField } from './factories';
import { FieldDef, FormConfig } from './types';

const SELECT_TYPES: FieldDef['type'][] = ['select_one', 'select_multiple'];
const UNLABELLED_VISIBILITIES = ['hidden'];

const findDuplicates = (values: string[]): string[] => [
  ...new Set(values.filter((value, index) => values.indexOf(value) !== index)),
];

const isShown = (field: FieldDef): boolean =>
  field.visibility.some((visibility) => !UNLABELLED_VISIBILITIES.includes(visibility));

type FieldRule = [isBroken: (field: FieldDef) => boolean, message: string];

const getFieldRules = (config: FormConfig): FieldRule[] => [
  [(field) => !config.sectionOrder.includes(field.section), 'section is not in sectionOrder'],
  [
    (field) => SELECT_TYPES.includes(field.type) && field.allowedValues === undefined,
    'select field has no allowedValues',
  ],
  [
    (field) => field.aggregate === 'sum' && !isNumericField(field),
    'aggregate "sum" on a non-numeric field',
  ],
  [
    (field) => field.aggregate === 'countByChoice' && field.allowedValues === undefined,
    'aggregate "countByChoice" on a field without allowedValues',
  ],
  [(field) => isShown(field) && field.labelKey === undefined, 'visible field has no labelKey'],
  [
    (field) =>
      Object.keys(field.choiceLabelKeys ?? {}).some(
        (value) => !(field.allowedValues ?? []).includes(value),
      ),
    'choiceLabelKeys has a value missing from allowedValues',
  ],
];

const getGroupPrefixes = (group: string | undefined): string[] =>
  (group ?? '')
    .split('/')
    .filter((segment) => segment !== '')
    .map((_, index, segments) => segments.slice(0, index + 1).join('/'));

/**
 * A header group, and each of its outer groups, must cover consecutive columns
 * of a single section, in the tables and in the report.
 */
const findSplitGroups = (config: FormConfig): string[] => {
  const fields = getFields(config);
  const groupOf = [
    (field: FieldDef) => field.group,
    (field: FieldDef) => field.report?.group ?? field.group,
  ];
  const maxDepth = Math.max(
    0,
    ...fields.flatMap((field) => groupOf.map((get) => getGroupPrefixes(get(field)).length)),
  );

  return [
    ...new Set(
      groupOf.flatMap((get) =>
        Array.from({ length: maxDepth }, (_, depth) => {
          const runs = fields
            .map((field) => {
              const prefixes = getGroupPrefixes(get(field));

              return depth < prefixes.length ? `${field.section}/${prefixes[depth]}` : '';
            })
            .filter((run, index, all) => index === 0 || all[index - 1] !== run);

          return findDuplicates(runs).filter((run) => run !== '');
        }).flat(),
      ),
    ),
  ];
};

/** Structural checks run in CI. Returns a list of errors, empty when the config is valid. */
export const validateConfig = (config: FormConfig): string[] => {
  const rules = getFieldRules(config);
  const fieldErrors = Object.entries<FieldDef>(config.fields).flatMap(([recordKey, field]) =>
    rules.filter(([isBroken]) => isBroken(field)).map(([, message]) => `${recordKey}: ${message}`),
  );
  const duplicatePaths = findDuplicates(getFields(config).map((field) => field.koboPath));

  return [
    ...fieldErrors,
    ...duplicatePaths.map((path) => `duplicate koboPath "${path}"`),
    ...findSplitGroups(config).map((group) => `group "${group}" is split`),
  ];
};
