import type { ValidationStatusDto } from '../ValidationStatusDto';
import { checkFieldValue } from './checkValue';
import { FieldDef } from './types';

/** Metadata Kobo adds to every submission, whatever the form. */
export interface KoboSubmissionMeta {
  readonly _id: number;
  readonly 'formhub/uuid': string;
  readonly start: string;
  readonly end: string;
  readonly __version__: string;
  readonly 'meta/instanceID': string;
  readonly 'meta/deprecatedID'?: string;
  readonly _xform_id_string: string;
  readonly _uuid: string;
  readonly _attachments: unknown[];
  readonly _status: string;
  readonly _geolocation: (number | null)[];
  readonly _submission_time: string;
  readonly _tags: unknown[];
  readonly _notes: unknown[];
  readonly _validation_status: ValidationStatusDto | Record<string, undefined>;
  readonly _submitted_by: string | null;
}

type AnyFieldDef = FieldDef;

/** The answers of a submission, keyed by Kobo path, derived from field definitions. */
export type AnswersOf<F extends AnyFieldDef> = {
  readonly [D in F as D['optional'] extends true ? never : D['koboPath']]: string;
} & {
  readonly [D in F as D['optional'] extends true ? D['koboPath'] : never]?: string;
};

export interface QueryResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ValidateAnswersOptions {
  /** Only check the answers present in the body, as for a PATCH. */
  partial?: boolean;
}

/**
 * Checks a body of answers against field definitions. Returns one message per
 * problem, `<koboPath>: <reason>`, empty when the body is valid. Paths that
 * no field declares are reported too.
 */
export const validateAnswers = (
  fields: FieldDef[],
  body: unknown,
  { partial = false }: ValidateAnswersOptions = {},
): string[] => {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return ['body must be an object'];
  }
  const answers = body as Record<string, unknown>;
  const byPath = new Map(fields.map((field) => [field.koboPath, field]));

  const unknownPaths = Object.keys(answers)
    .filter((path) => !byPath.has(path))
    .map((path) => `${path}: unknown field`);

  const fieldErrors = fields.flatMap((field) => {
    const value = answers[field.koboPath];
    if (partial && value === undefined) return [];
    const error = checkFieldValue(field, value);

    return error === undefined ? [] : [`${field.koboPath}: ${error}`];
  });

  return [...unknownPaths, ...fieldErrors];
};
