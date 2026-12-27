import { buildColumnsBySection, getAggregate } from './factories';
import { FieldDef, FormConfig, Visibility } from './types';

/**
 * One table column. Usually one field; a `countByChoice` field gives one
 * column per choice in the report, keyed `<field key>_<choice>`.
 */
export interface LayoutColumn<K extends string = string> {
  key: string;
  field: FieldDef<K>;
  /** Set on the per-choice columns of a `countByChoice` field. */
  choice?: string;
  /** Translation key of the header. */
  labelKey?: string;
  width?: number;
  emphasis?: boolean;
  /** Header group path, outer group first, e.g. `plantation/crops`. */
  group?: string;
}

/** Consecutive columns of a section that share a header group path (or none). */
export interface ColumnRun<K extends string = string> {
  group?: string;
  columns: LayoutColumn<K>[];
}

/** UI-agnostic description of one table: its title group and its column runs. */
export interface SectionLayout<K extends string = string> {
  section: string;
  titleGroup?: string;
  columns: LayoutColumn<K>[];
  runs: ColumnRun<K>[];
}

export const splitGroupPath = (group: string | undefined): string[] =>
  group === undefined ? [] : group.split('/');

// The report can override the width and header group of a field.
const getPlacement = (field: FieldDef, isReport: boolean) => {
  const report = isReport ? field.report : undefined;

  return {
    width: report?.width ?? field.display?.width,
    group: report?.group ?? field.group,
  };
};

/** Choice columns have their own label, `table.<FORM>.column.<key>_<choice>`. */
const getChoiceLabelKey = (config: FormConfig, key: string): string =>
  `table.${config.formType}.column.${key}`;

const toColumns = <K extends string>(
  config: FormConfig,
  field: FieldDef<K>,
  visibility: Visibility,
): LayoutColumn<K>[] => {
  const isReport = visibility === 'report';
  const base = { field, emphasis: field.display?.emphasis, ...getPlacement(field, isReport) };
  const choices =
    isReport && getAggregate(field) === 'countByChoice' ? field.allowedValues ?? [] : [];
  if (choices.length === 0) {
    return [{ ...base, key: field.key, labelKey: field.labelKey }];
  }

  return choices.map((choice) => ({
    ...base,
    key: `${field.key}_${choice}`,
    choice,
    labelKey: getChoiceLabelKey(config, `${field.key}_${choice}`),
    width: field.report?.choiceWidths?.[choice] ?? base.width,
  }));
};

const toRuns = <K extends string>(columns: LayoutColumn<K>[]): ColumnRun<K>[] =>
  columns.reduce<ColumnRun<K>[]>((runs, column) => {
    const last = runs.length > 0 ? runs[runs.length - 1] : undefined;
    if (last !== undefined && last.group === column.group) {
      last.columns.push(column);

      return runs;
    }

    return [...runs, { group: column.group, columns: [column] }];
  }, []);

/**
 * One layout per section, in `sectionOrder` order. Pass `sections` to keep only
 * some of them, in the order given.
 */
export const buildSectionLayouts = <K extends string>(
  config: FormConfig<K>,
  visibility: Visibility,
  sections?: string[],
): SectionLayout<K>[] => {
  const bySection = buildColumnsBySection(config, visibility);
  const selected =
    sections === undefined
      ? bySection
      : sections.flatMap((section) => bySection.filter((entry) => entry.section === section));

  return selected.map(({ section, fields }) => {
    const columns = fields.flatMap((field) => toColumns(config, field, visibility));

    return {
      section,
      titleGroup: config.sectionGroups?.[section],
      columns,
      runs: toRuns(columns),
    };
  });
};

/** Header groups used in a config, nested groups included, for translation checks. */
export const getHeaderGroups = (config: FormConfig): string[] => [
  ...new Set([
    ...Object.values<FieldDef>(config.fields).flatMap((field) => [
      ...splitGroupPath(field.group),
      ...splitGroupPath(field.report?.group),
    ]),
    ...Object.values(config.sectionGroups ?? {}),
  ]),
];
