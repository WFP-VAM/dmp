import { IsIn, IsString, Matches } from 'class-validator';

import { DisasterType, DROUGHT, FLOOD, INCIDENT } from './constants';

// Kobo submission ids are numeric. Anything else could change the Kobo API path it is put in.
export const KOBO_SUBMISSION_ID_PATTERN = /^\d+$/;

export class GetFormDto {
  @IsIn([FLOOD, DROUGHT, INCIDENT])
  readonly disasterType!: DisasterType;
  @IsString() @Matches(KOBO_SUBMISSION_ID_PATTERN) readonly id!: string;
}
