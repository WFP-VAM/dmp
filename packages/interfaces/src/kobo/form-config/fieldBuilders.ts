import { DisasterType } from '../constants';
import { getSharedLabelKey, SharedLabel } from './sharedLabels';
import { FieldDef, FieldDisplay, ReportDisplay, Visibility } from './types';

interface CountOptions {
  /** Label shared with other fields. Defaults to the field's own `table.<FORM>.column.<key>`. */
  label?: SharedLabel;
  /** Also shown in the summary report. */
  summary?: boolean;
  /** Stored and validated, never shown. */
  hidden?: boolean;
  width?: number;
  emphasis?: boolean;
  /** Report-only width or header group. */
  report?: ReportDisplay;
  note?: string;
}

const getCountVisibility = (hidden: boolean, summary: boolean): Visibility[] => {
  if (hidden) return ['hidden'];

  return summary ? ['table', 'report', 'summary'] : ['table', 'report'];
};

const getCountDisplay = (width?: number, emphasis?: boolean): { display?: FieldDisplay } =>
  width === undefined && emphasis === undefined
    ? {}
    : {
        display: {
          ...(width === undefined ? {} : { width }),
          ...(emphasis === undefined ? {} : { emphasis }),
        },
      };

/**
 * Short-hands for declaring a form's fields. Most fields are counts: an
 * optional integer, at least 0, shown in the tables and the detailed report,
 * labelled `table.<FORM>.column.<key>` unless `label` names a shared label.
 * `section` and `group` set the table placement of the fields they wrap.
 */
export const createFieldBuilders = (formType: DisasterType) => {
  const count = <K extends string, P extends string>(
    key: K,
    koboPath: P,
    { label, summary = false, hidden = false, width, emphasis, report, note }: CountOptions = {},
  ): FieldDef<K, P, true> => ({
    key,
    koboPath,
    type: 'integer',
    optional: true,
    visibility: getCountVisibility(hidden, summary),
    section: '',
    ...(hidden
      ? {}
      : {
          labelKey:
            label === undefined ? `table.${formType}.column.${key}` : getSharedLabelKey(label),
        }),
    constraint: { min: 0 },
    ...getCountDisplay(width, emphasis),
    ...(report === undefined ? {} : { report }),
    ...(note === undefined ? {} : { note }),
  });

  // Generic over the field type, not its key, and left unconstrained so that
  // the keys of the wrapped fields stay literals instead of widening to string.
  // Nesting `group` calls builds a group path, outer group first.
  const group = <F extends { group?: string }>(name: string, fields: F[]): F[] =>
    fields.map((fieldDef) => ({
      ...fieldDef,
      group: fieldDef.group === undefined ? name : `${name}/${fieldDef.group}`,
    }));

  const section = <F>(name: string, fields: F[]): F[] =>
    fields.map((fieldDef) => ({ ...fieldDef, section: name }));

  return { count, group, section };
};

/** Declares a field in full; keeps its key, path and optionality as literal types. */
export const field = <K extends string, P extends string, O extends boolean>(
  definition: FieldDef<K, P, O>,
): FieldDef<K, P, O> => definition;

export const toFieldRecord = <K extends string>(fields: FieldDef<K>[]): Record<K, FieldDef<K>> =>
  Object.fromEntries(fields.map((fieldDef) => [fieldDef.key, fieldDef])) as Record<K, FieldDef<K>>;
