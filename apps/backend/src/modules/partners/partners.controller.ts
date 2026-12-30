import { Get } from '@decorators/httpDecorators';
import { BadRequestException, Controller, Logger, Query, Req, UseGuards } from '@nestjs/common';
import { FloodAffectedVillageDto, GetFloodAffectedVillagesDto } from '@wfp-dmp/interfaces';

import { PartnerApiKeyGuard, PartnerRequest } from './partnerApiKey.guard';
import { PartnersService } from './partners.service';

const DAY_IN_MS = 24 * 60 * 60 * 1000;
// A year, leap years included. Keeps one request from loading every report from Kobo.
const MAX_RANGE_IN_DAYS = 366;

@Controller('partners')
export class PartnersController {
  private readonly logger = new Logger(PartnersController.name);

  constructor(private readonly partnersService: PartnersService) {}

  @Get('flood-affected-villages', { isPublic: true })
  @UseGuards(PartnerApiKeyGuard)
  async getFloodAffectedVillages(
    @Req() request: PartnerRequest,
    @Query() filters: GetFloodAffectedVillagesDto,
  ): Promise<FloodAffectedVillageDto[]> {
    // Kobo would answer an inverted range with no reports, which reads as "no floods".
    if (filters.startDate > filters.endDate) {
      throw new BadRequestException('startDate must not be after endDate');
    }

    const rangeInMs = Date.parse(filters.endDate) - Date.parse(filters.startDate);
    if (rangeInMs > MAX_RANGE_IN_DAYS * DAY_IN_MS) {
      throw new BadRequestException('The date range must not be longer than one year');
    }

    // Minimal audit trail: who queried what, when.
    this.logger.log(
      `partner=${request.partnerName ?? 'unknown'} startDate=${filters.startDate} endDate=${
        filters.endDate
      }`,
    );

    return this.partnersService.getFloodAffectedVillages(filters.startDate, filters.endDate);
  }
}
