import { IsEnum, IsIn, IsString, Matches } from 'class-validator';

import { KOBO_SUBMISSION_ID_PATTERN } from './GetFormDto';
import { ValidationStatusValue } from './ValidationStatusDto';
import { DisasterType, DROUGHT, FLOOD, INCIDENT } from './constants';

export class PatchValidationStatusDto {
  @IsIn([FLOOD, DROUGHT, INCIDENT])
  readonly disasterType!: DisasterType;
  @IsString() @Matches(KOBO_SUBMISSION_ID_PATTERN) readonly id!: string;
  @IsEnum(ValidationStatusValue) readonly validationStatusValue!: ValidationStatusValue;
}
