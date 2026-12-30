import { AnswersOf, KoboSubmissionMeta, QueryResponse } from '../submission';
import { FieldDef } from '../types';
import { FloodSpecificField, floodSpecificFields } from './flood.config';
import { buildSharedFieldList } from './shared.submission';

/** Reporter, location and disaster type questions of the flood form. */
export const floodSharedFieldList = buildSharedFieldList('g1', 'g2', 'village', false);

type FloodSharedField = typeof floodSharedFieldList[number];

// Keeps each path as a literal type so that `form[floodSharedKeys.x]` is typed.
export const floodSharedKeys = Object.fromEntries(
  floodSharedFieldList.map((field) => [field.key, field.koboPath]),
) as { readonly [F in FloodSharedField as F['key']]: F['koboPath'] };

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
