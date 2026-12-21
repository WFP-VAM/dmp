import { AnswersOf, KoboSubmissionMeta, QueryResponse } from '../submission';
import { FieldDef } from '../types';
import { DroughtSpecificField, droughtSpecificFields } from './drought.config';
import { buildSharedFieldList } from './shared.submission';

/** Reporter, location and disaster type questions of the drought form. */
export const droughtSharedFieldList = [
  ...buildSharedFieldList('group_ve4vz14', 'group_yu9nq00', 'village', true),
];

type DroughtSharedField = typeof droughtSharedFieldList[number];

/** The answers of a drought submission, keyed by Kobo path. */
export type DroughtAnswers = AnswersOf<DroughtSharedField | DroughtSpecificField>;

/** A drought submission as Kobo returns it, derived from the drought fields. */
export type DroughtDto = KoboSubmissionMeta & DroughtAnswers;

export type DroughtQueryResponseDto = QueryResponse<DroughtDto>;

/** Every answer the app may write back to a drought submission. */
export const droughtAnswerFields: FieldDef[] = [
  ...droughtSharedFieldList,
  ...Object.values<FieldDef>(droughtSpecificFields),
];
