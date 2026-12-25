import { Get } from '@decorators/httpDecorators';
import { BadRequestException, Controller, Logger, Query, Req, UseGuards } from '@nestjs/common';
import { FloodAffectedVillageDto, GetFloodAffectedVillagesDto } from '@wfp-dmp/interfaces';

import { PartnerApiKeyGuard, PartnerRequest } from './partnerApiKey.guard';
import { PartnersService } from './partners.service';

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

    // Minimal audit trail: who queried what, when.
    this.logger.log(
      `partner=${request.partnerName ?? 'unknown'} startDate=${filters.startDate} endDate=${
        filters.endDate
      }`,
    );

    return this.partnersService.getFloodAffectedVillages(filters.startDate, filters.endDate);
  }
}
