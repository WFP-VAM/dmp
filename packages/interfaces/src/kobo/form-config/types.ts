import { DisasterType } from '../constants';

/**
 * Field types, aligned with XLSForm question types so that a config can later
 * be checked against, or generated from, the form definition (Kobo or ODK).
 */
export type FieldType =
  | 'integer'
  | 'decimal'
  | 'text'
  | 'date'
  | 'datetime'
  | 'select_one'
  | 'select_multiple';

/**
 * Where a field is shown.
 * - table: form review / validation tables
 * - report: detailed reports (aggregated per province / commune)
 * - summary: summary report (headline figures)
 * - hidden: stored and validated, never shown
 */
export type Visibility = 'table' | 'report' | 'summary' | 'hidden';

/**
 * How a field is rolled up across submissions in reports. `countByChoice`
 * counts the submissions per choice, shown as one report column per choice
 * named `<key>_<choice>`.
 */
export type Aggregate = 'sum' | 'none' | 'countByChoice';

/** Mirrors XLSForm `constraint` expressions that DMP enforces when editing. */
export interface FieldConstraint {
  /** `. >= min` */
  min?: number;
  /** `. <= max` */
  max?: number;
  /** exact string length, e.g. 2 for province codes */
  length?: number;
  /** regular expression the raw string value must match */
  pattern?: string;
}

/** Table hints. Columns follow the order of `FormConfig.fields`. */
export interface FieldDisplay {
  /** Column width in px, the table default is used when unset. */
  width?: number;
  /** Bold header, and highlighted cells outside the detailed report. */
  emphasis?: boolean;
}

/** Report-only layout of a field. */
export interface ReportDisplay {
  /** Width of the report column, or of each choice column for `countByChoice`. */
  width?: number;
  /** Width of single choice columns of a `countByChoice` field, by choice value. */
  choiceWidths?: Record<string, number>;
  /** Header group path in the report, replaces `group`. */
  group?: string;
}

export interface FieldDef<
  K extends string = string,
  P extends string = string,
  O extends boolean = boolean,
> {
  /** App-level identifier, also the key of the field in `FormConfig.fields`. */
  key: K;
  /** Path of the value in a Kobo submission, e.g. `g3/g4/TNumDeath`. */
  koboPath: P;
  type: FieldType;
  /** The opposite of `required` in the XLSForm. */
  optional: O;
  visibility: Visibility[];
  /** UI grouping, must be listed in `FormConfig.sectionOrder`. */
  section: string;
  /** Translation key of the label. Required unless the field is hidden or meta. */
  labelKey?: string;
  /** Defaults to `sum` for numeric fields and `none` otherwise. */
  aggregate?: Aggregate;
  /** Choice values, required for select_one / select_multiple. */
  allowedValues?: string[];
  constraint?: FieldConstraint;
  /** Translation keys of the choice labels, by choice value. */
  choiceLabelKeys?: Record<string, string>;
  /**
   * Header group the column sits under inside its section's table, e.g.
   * `deathToll`. Nested groups are written as a path, outer group first, e.g.
   * `plantation/crops`. Fields of a group must be next to each other in `fields`.
   */
  group?: string;
  display?: FieldDisplay;
  /** Overrides for the detailed report, which can lay the field out differently. */
  report?: ReportDisplay;
  /** Free-form note for maintainers. */
  note?: string;
}

export interface FormConfig<K extends string = string> {
  formType: DisasterType;
  sectionOrder: string[];
  /** Title header group of each section's table, e.g. `victimsAffected`. */
  sectionGroups?: Record<string, string>;
  fields: Record<K, FieldDef<K>>;
}
