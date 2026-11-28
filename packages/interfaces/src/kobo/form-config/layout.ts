import { buildColumnsBySection } from './factories';
import { FieldDef, FormConfig, Visibility } from './types';

/** Consecutive columns of a section that share a header group (or none). */
export interface ColumnRun<K extends string = string> {
  group?: string;
  fields: FieldDef<K>[];
}

/** UI-agnostic description of one table: its title group and its column runs. */
export interface SectionLayout<K extends string = string> {
  section: string;
  titleGroup?: string;
  fields: FieldDef<K>[];
  runs: ColumnRun<K>[];
}

const toRuns = <K extends string>(fields: FieldDef<K>[]): ColumnRun<K>[] =>
  fields.reduce<ColumnRun<K>[]>((runs, field) => {
    const last = runs.length > 0 ? runs[runs.length - 1] : undefined;
    if (last !== undefined && last.group === field.group) {
      last.fields.push(field);

      return runs;
    }

    return [...runs, { group: field.group, fields: [field] }];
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

  return selected.map(({ section, fields }) => ({
    section,
    titleGroup: config.sectionGroups?.[section],
    fields,
    runs: toRuns(fields),
  }));
};

/** Header groups used in a config, for translation checks. */
export const getHeaderGroups = (config: FormConfig): string[] => [
  ...new Set([
    ...Object.values<FieldDef>(config.fields).flatMap((field) =>
      field.group === undefined ? [] : [field.group],
    ),
    ...Object.values(config.sectionGroups ?? {}),
  ]),
];
