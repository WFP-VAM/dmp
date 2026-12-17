import { AnswersOf, KoboSubmissionMeta, QueryResponse } from '../submission';
import { FieldDef } from '../types';
import { IncidentSpecificField, incidentSpecificFields } from './incident.config';
import { buildSharedFieldList, shared } from './shared.submission';

/** Reporter, location and disaster type questions of the incident form. */
export const incidentSharedFieldList = [
  ...buildSharedFieldList('G1', 'G2', 'Village', false),
  // Free text shown when the disaster type is "other".
  shared({ key: 'specify', koboPath: 'G2/Specify', type: 'text', optional: true }),
];

type IncidentSharedField = typeof incidentSharedFieldList[number];

/** The answers of a incident submission, keyed by Kobo path. */
export type IncidentAnswers = AnswersOf<IncidentSharedField | IncidentSpecificField>;

/** A incident submission as Kobo returns it, derived from the incident fields. */
export type IncidentDto = KoboSubmissionMeta & IncidentAnswers;

export type IncidentQueryResponseDto = QueryResponse<IncidentDto>;

/** Every answer the app may write back to a incident submission. */
export const incidentAnswerFields: FieldDef[] = [
  ...incidentSharedFieldList,
  ...Object.values<FieldDef>(incidentSpecificFields),
];
