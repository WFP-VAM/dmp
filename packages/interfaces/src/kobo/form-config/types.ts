import { DisasterType } from '../constants';

/**
 * Field types, aligned with XLSForm question types so that a config can later
 * be generated from the form definition (Kobo asset content or ODK Central
 * form schema).
 */
export type FieldType =
  | 'integer'
  | 'decimal'
  | 'text'
  | 'date'
  | 'datetime'
  | 'select_one'
  | 'select_multiple'
  // Kobo system values that are arrays or objects (_attachments, _geolocation...)
  | 'json';

/**
 * Where a field is shown.
 * - table: form review / validation tables
 * - report: detailed reports (aggregated per province / commune)
 * - summary: summary report (headline figures)
 * - hidden: stored and validated, never shown
 * - meta: Kobo system fields
 */
export type Visibility = 'table' | 'report' | 'summary' | 'hidden' | 'meta';

/** How a field is rolled up across submissions in reports. */
export type Aggregate = 'sum' | 'none';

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

export interface FieldDef<K extends string = string> {
  /** App-level identifier, also the key of the field in `FormConfig.fields`. */
  key: K;
  /** Path of the value in a Kobo submission, e.g. `g3/g4/TNumDeath`. */
  koboPath: string;
  type: FieldType;
  /** Mirrors `@IsOptional()` on the DTO / `required` in the XLSForm. */
  optional: boolean;
  visibility: Visibility[];
  /** UI grouping, must be listed in `FormConfig.sectionOrder`. */
  section: string;
  /** Translation key of the label. Required unless the field is hidden or meta. */
  labelKey?: string;
  /** Defaults to `sum` for numeric fields and `none` otherwise. */
  aggregate?: Aggregate;
  /** Choice values, required for select_one / select_multiple. */
  allowedValues?: string[];
  /** Set instead of `allowedValues` when the choices come from another list. */
  allowedValuesFrom?: 'gazetteer';
  constraint?: FieldConstraint;
  /** Free-form note for maintainers. */
  note?: string;
}

export interface FormConfig<K extends string = string> {
  formType: DisasterType;
  displayName: string;
  /** Name of the env var holding the Kobo asset id of the form. */
  assetIdEnvVar: string;
  /** Kobo `__version__` values this config has been checked against. */
  knownVersions: string[];
  sectionOrder: string[];
  fields: Record<K, FieldDef<K>>;
}

/** Reads the value at a `koboPath` from a raw submission. */
export type PathReader = (submission: Record<string, unknown>, koboPath: string) => unknown;
