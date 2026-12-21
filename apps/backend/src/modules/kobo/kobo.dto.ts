import { KOBO_SUBMISSION_ID_PATTERN } from '@wfp-dmp/interfaces';
import { IsString, Matches } from 'class-validator';

export class KoboSubmissionIdParamDto {
  @IsString() @Matches(KOBO_SUBMISSION_ID_PATTERN) readonly id!: string;
}
