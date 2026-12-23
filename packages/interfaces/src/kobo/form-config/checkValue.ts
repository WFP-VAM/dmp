import { FieldDef, FieldType } from './types';

/** Why a value does not fit its field, `undefined` when it does. */
export type FieldValueError = 'required' | 'type' | 'min' | 'max' | 'length' | 'pattern' | 'choice';

const TYPE_PATTERNS: Partial<Record<FieldType, RegExp>> = {
  integer: /^-?\d+$/,
  decimal: /^-?\d+(\.\d+)?$/,
  date: /^\d{4}-\d{2}-\d{2}$/,
  datetime: /^\d{4}-\d{2}-\d{2}T/,
};

/** `undefined`, `null` and `''` all mean that the question has no answer. */
export const isEmptyValue = (value: unknown): boolean =>
  value === undefined || value === null || value === '';

const toAnswer = (value: unknown): string | undefined => {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);

  return undefined;
};

const checkType = (field: FieldDef, answer: string): FieldValueError | undefined => {
  const pattern = TYPE_PATTERNS[field.type];
  if (pattern !== undefined && !pattern.test(answer)) return 'type';
  if ((field.type === 'date' || field.type === 'datetime') && Number.isNaN(Date.parse(answer))) {
    return 'type';
  }

  return undefined;
};

const checkChoices = (field: FieldDef, answer: string): FieldValueError | undefined => {
  if (field.allowedValues === undefined) return undefined;
  const choices = field.type === 'select_multiple' ? answer.split(' ') : [answer];

  return choices.every((choice) => field.allowedValues?.includes(choice) === true)
    ? undefined
    : 'choice';
};

type ConstraintRule = [
  error: FieldValueError,
  isBroken: (answer: string, constraint: NonNullable<FieldDef['constraint']>) => boolean,
];

const CONSTRAINT_RULES: ConstraintRule[] = [
  ['min', (answer, { min }) => min !== undefined && Number(answer) < min],
  ['max', (answer, { max }) => max !== undefined && Number(answer) > max],
  ['length', (answer, { length }) => length !== undefined && answer.length !== length],
  ['pattern', (answer, { pattern }) => pattern !== undefined && !new RegExp(pattern).test(answer)],
];

const checkConstraint = (field: FieldDef, answer: string): FieldValueError | undefined => {
  const constraint = field.constraint ?? {};

  return CONSTRAINT_RULES.find(([, isBroken]) => isBroken(answer, constraint))?.[0];
};

/**
 * Checks one answer against its field: type, choices and `constraint`.
 * Kobo stores every answer as a string; numbers are accepted for convenience.
 */
export const checkFieldValue = (field: FieldDef, value: unknown): FieldValueError | undefined => {
  if (isEmptyValue(value)) return field.optional ? undefined : 'required';
  const answer = toAnswer(value);
  if (answer === undefined) return 'type';

  return checkType(field, answer) ?? checkChoices(field, answer) ?? checkConstraint(field, answer);
};
