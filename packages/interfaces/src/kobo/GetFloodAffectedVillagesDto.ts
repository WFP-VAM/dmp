import { IsDateString, IsOptional } from 'class-validator';

export class GetFloodAffectedVillagesDto {
  @IsDateString() readonly startDate!: string;
  @IsDateString() readonly endDate!: string;
  // Accepted for compatibility with IDPoor's sync-task bookkeeping; not used to filter results.
  // Results are filtered by disaster event date, not by submission-modification time.
  @IsOptional() @IsDateString() readonly lastSyncTime?: string;
}

export interface FloodAffectedVillageDto {
  gazetteerCode: string;
  gazetteerLevel: 'village';
  communeCode: string;
  floodAffected: true;
  disasterDate: string;
  submissionId: number;
}
