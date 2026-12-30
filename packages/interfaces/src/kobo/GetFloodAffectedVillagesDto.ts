import { IsDateString, IsOptional, IsString, Matches } from 'class-validator';

// Kobo stores the disaster date as YYYY-MM-DD and compares it as text, so a date with a time would
// silently leave out reports of the first day.
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const dateOnlyMessage = { message: '$property must be a YYYY-MM-DD date' };

export class GetFloodAffectedVillagesDto {
  @Matches(DATE_ONLY, dateOnlyMessage)
  @IsDateString({ strict: true })
  readonly startDate!: string;

  @Matches(DATE_ONLY, dateOnlyMessage)
  @IsDateString({ strict: true })
  readonly endDate!: string;

  // Accepted for compatibility with IDPoor's sync-task bookkeeping; not used to filter results.
  // Results are filtered by disaster event date, not by submission-modification time.
  // Its format is not checked, so that a value nothing reads cannot fail a request.
  @IsOptional() @IsString() readonly lastSyncTime?: string;
}

export interface FloodAffectedVillageDto {
  gazetteerCode: string;
  gazetteerLevel: 'village';
  communeCode: string;
  floodAffected: true;
  disasterDate: string;
  submissionId: number;
}
