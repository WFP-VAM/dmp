import { field } from '../fieldBuilders';
import { AnswersOf, KoboSubmissionMeta, QueryResponse } from '../submission';
import { FieldDef } from '../types';
import { FloodSpecificField, floodSpecificFields } from './flood.config';

const shared = <K extends string, P extends string, O extends boolean>(
  definition: Omit<FieldDef<K, P, O>, 'visibility' | 'section'>,
): FieldDef<K, P, O> => field({ ...definition, visibility: ['hidden'], section: '' });

/**
 * Reporter, location and disaster type questions of the flood form. They are
 * shown by the common form header, not by the config tables, so they stay out
 * of `floodFormConfig.fields`.
 */
export const floodSharedFieldList = [
  shared({ key: 'entryName', koboPath: 'g1/q_Enum', type: 'text', optional: false }),
  shared({ key: 'function', koboPath: 'g1/q_Funtion', type: 'text', optional: true }),
  shared({ key: 'phone', koboPath: 'g1/q_Phone', type: 'text', optional: true }),
  shared({ key: 'entryDate', koboPath: 'g1/Date_report', type: 'date', optional: false }),
  shared({
    key: 'province',
    koboPath: 'g2/Province',
    type: 'text',
    optional: false,
    constraint: { length: 2 },
  }),
  shared({
    key: 'district',
    koboPath: 'g2/District',
    type: 'text',
    optional: false,
    constraint: { length: 4 },
  }),
  shared({
    key: 'commune',
    koboPath: 'g2/Commune',
    type: 'text',
    optional: false,
    constraint: { length: 6 },
  }),
  // select_multiple in Kobo: space separated village codes.
  shared({ key: 'village', koboPath: 'g2/village', type: 'text', optional: true }),
  shared({ key: 'disasterDate', koboPath: 'g2/Date_Dis', type: 'date', optional: false }),
  shared({
    key: 'disTyp',
    koboPath: 'g2/DisTyp',
    type: 'text',
    optional: false,
    constraint: { pattern: '^[0-9]+$' },
  }),
];

type FloodSharedField = typeof floodSharedFieldList[number];

/** The answers of a flood submission, keyed by Kobo path. */
export type FloodAnswers = AnswersOf<FloodSharedField | FloodSpecificField>;

/** A flood submission as Kobo returns it, derived from the flood fields. */
export type FloodDto = KoboSubmissionMeta & FloodAnswers;

export type FloodQueryResponseDto = QueryResponse<FloodDto>;

/** Every answer the app may write back to a flood submission. */
export const floodAnswerFields: FieldDef[] = [
  ...floodSharedFieldList,
  ...Object.values<FieldDef>(floodSpecificFields),
];
