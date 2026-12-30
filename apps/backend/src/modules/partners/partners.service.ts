import { HttpService } from '@nestjs/axios';
import {
  BadGatewayException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Environment } from '@root/env.validation';
import {
  FLOOD,
  FloodAffectedVillageDto,
  FloodDto,
  FloodQueryResponseDto,
  floodSharedKeys,
  ValidationStatusValue,
} from '@wfp-dmp/interfaces';
import { isAxiosError } from 'axios';

import { AssetId } from '../kobo/constants';
import { getAllKoboPages } from '../kobo/koboPages';
import { getVillageCommune } from './villageCommune';

// Local escape hatch, to try the endpoint on Kobo data nobody has approved yet. Ignored unless
// NODE_ENV is development, so a deployed environment can never return unapproved reports.
const shouldSkipApprovalFilter = () =>
  process.env.NODE_ENV === Environment.Development &&
  process.env.PARTNER_SKIP_APPROVAL_FILTER === 'true';

const isEmpty = (value: string | undefined) => value === undefined || value === '';

@Injectable()
export class PartnersService {
  private readonly logger = new Logger(PartnersService.name);

  constructor(private readonly httpService: HttpService) {}

  async getFloodAffectedVillages(
    startDate: string,
    endDate: string,
  ): Promise<FloodAffectedVillageDto[]> {
    const submissions = await this.getApprovedFloods(startDate, endDate);

    return submissions.flatMap((submission) => this.toAffectedVillages(submission));
  }

  private async getApprovedFloods(startDate: string, endDate: string): Promise<FloodDto[]> {
    if (isEmpty(process.env.KOBO_PUBLIC_API_TOKEN)) {
      throw new ServiceUnavailableException('The partner API is not configured');
    }

    // Approved-only filter is enforced here, not by Kobo permissions: Kobo's "View submissions"
    // grant ignores validation status. The service account behind this HttpService
    // (KOBO_PUBLIC_API_TOKEN) can technically see all submissions; every call from this service
    // must include this filter.
    const query = {
      ...(shouldSkipApprovalFilter()
        ? {}
        : { '_validation_status.uid': ValidationStatusValue.approved }),
      [floodSharedKeys.disasterDate]: { $gte: startDate, $lte: endDate },
    };

    try {
      const { results } = await getAllKoboPages<FloodQueryResponseDto>(
        this.httpService,
        `assets/${AssetId[FLOOD]}/data.json`,
        { query },
      );

      return results;
    } catch (error: unknown) {
      if (!isAxiosError(error)) throw error;

      // Only the status is logged: the full error holds the Kobo token in its request headers.
      this.logger.error(
        `Kobo request failed: ${error.response?.status ?? error.code ?? 'unknown'}`,
      );
      throw new BadGatewayException('Could not read flood reports from Kobo');
    }
  }

  // Kobo stores a select_multiple answer as space-separated choice codes ("1020101 1020104").
  private toAffectedVillages(submission: FloodDto): FloodAffectedVillageDto[] {
    const villageCodes = (submission[floodSharedKeys.village] ?? '').split(/\s+/).filter(Boolean);

    if (villageCodes.length === 0) {
      this.logger.warn(`submission=${submission._id}: approved flood report without a village`);
    }

    return villageCodes.flatMap((villageCode): FloodAffectedVillageDto[] => {
      const communeCode = getVillageCommune(villageCode);

      if (communeCode === undefined) {
        this.logger.warn(
          `submission=${submission._id}: left out village code ${villageCode}, not in a known commune`,
        );

        return [];
      }

      return [
        {
          gazetteerCode: villageCode,
          gazetteerLevel: 'village',
          communeCode,
          floodAffected: true,
          disasterDate: submission[floodSharedKeys.disasterDate],
          submissionId: submission._id,
        },
      ];
    });
  }
}
