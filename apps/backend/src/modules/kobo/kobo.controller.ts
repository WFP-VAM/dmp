import { RolesGuard } from '@auth/role.guard';
import { UseProvince } from '@auth/user.decorator';
import { Get } from '@decorators/httpDecorators';
import {
  Body,
  Controller,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OriginGuard } from '@utils/originGuard';
import {
  DisasterDtoType,
  DisasterType,
  DROUGHT,
  droughtAnswerFields,
  FLOOD,
  floodAnswerFields,
  GetFormDto,
  GetFormsDto,
  INCIDENT,
  incidentAnswerFields,
  PatchDroughtFormDto,
  PatchFloodFormDto,
  PatchIncidentFormDto,
  PatchValidationStatusDto,
  ValidationStatusDto,
} from '@wfp-dmp/interfaces';
import { isAxiosError } from 'axios';

import { AnswersValidationPipe } from './answersValidation.pipe';
import { KoboSubmissionIdParamDto } from './kobo.dto';
import { KoboService } from './kobo.service';
import { assertLocationInProvince } from './koboProvinceAccess';

const KOBO_WRITER_ROLES = ['admin', 'ncdm', 'pcdm'];

@Controller('kobo')
export class KoboController {
  constructor(private readonly koboService: KoboService) {}

  @Get('last-forms/:numDays')
  async getLastForms(
    @UseProvince() province: string | undefined,
    @Param('numDays') numDays: number,
  ): Promise<DisasterDtoType[]> {
    const [floodResp, droughtResp, incidentResp] = await Promise.all([
      this.koboService.getLastForms(numDays, FLOOD, province),
      this.koboService.getLastForms(numDays, DROUGHT, province),
      this.koboService.getLastForms(numDays, INCIDENT, province),
    ]);

    return [...floodResp.results, ...droughtResp.results, ...incidentResp.results];
  }

  @Get('forms')
  async getForms(
    @UseProvince() provinceToEnforce: string | undefined,
    @Query() filters: GetFormsDto,
  ): Promise<DisasterDtoType[]> {
    const province = provinceToEnforce === undefined ? filters.province : provinceToEnforce;

    // axios set an empty list as no query params
    if (filters.disTyps === undefined) return [];

    const response = await this.koboService.getForms({
      disTyps: filters.disTyps,
      province,
      district: filters.district,
      commune: filters.commune,
      startDate: filters.startDate,
      endDate: filters.endDate,
    });

    return response.results;
  }

  @Get('form/:disasterType/:id')
  async getForm(
    @UseProvince() province: string | undefined,
    @Param() params: GetFormDto,
  ): Promise<DisasterDtoType> {
    return this.readForm(province, params.disasterType, params.id);
  }

  @Patch('form/validationStatus')
  @OriginGuard()
  @UseGuards(new RolesGuard(KOBO_WRITER_ROLES))
  async patchValidationStatus(
    @UseProvince() province: string | undefined,
    @Body() body: PatchValidationStatusDto,
  ): Promise<ValidationStatusDto> {
    await this.assertFormInProvince(province, body.disasterType, body.id);

    return this.koboService.patchValidationStatus(
      body.disasterType,
      body.id,
      body.validationStatusValue,
    );
  }

  @Patch(`form/${FLOOD}/:id`)
  @OriginGuard()
  @UseGuards(new RolesGuard(KOBO_WRITER_ROLES))
  async patchFloodForm(
    @UseProvince() province: string | undefined,
    @Param() { id }: KoboSubmissionIdParamDto,
    @Body(new AnswersValidationPipe(floodAnswerFields)) body: PatchFloodFormDto,
  ): Promise<{ status: number }> {
    return this.patchForm(province, FLOOD, id, body);
  }

  @Patch(`form/${DROUGHT}/:id`)
  @OriginGuard()
  @UseGuards(new RolesGuard(KOBO_WRITER_ROLES))
  async patchDroughtForm(
    @UseProvince() province: string | undefined,
    @Param() { id }: KoboSubmissionIdParamDto,
    @Body(new AnswersValidationPipe(droughtAnswerFields)) body: PatchDroughtFormDto,
  ): Promise<{ status: number }> {
    return this.patchForm(province, DROUGHT, id, body);
  }

  @Patch(`form/${INCIDENT}/:id`)
  @OriginGuard()
  @UseGuards(new RolesGuard(KOBO_WRITER_ROLES))
  async patchIncidentForm(
    @UseProvince() province: string | undefined,
    @Param() { id }: KoboSubmissionIdParamDto,
    @Body(new AnswersValidationPipe(incidentAnswerFields)) body: PatchIncidentFormDto,
  ): Promise<{ status: number }> {
    return this.patchForm(province, INCIDENT, id, body);
  }

  private async patchForm(
    province: string | undefined,
    disasterType: DisasterType,
    id: string,
    body: PatchFloodFormDto | PatchDroughtFormDto | PatchIncidentFormDto,
  ): Promise<{ status: number }> {
    await this.assertFormInProvince(province, disasterType, id);
    assertLocationInProvince(province, disasterType, body as Record<string, unknown>);
    const status = await this.koboService.patchForm(disasterType, id, body);

    return { status };
  }

  // A caller scoped to a province (PCDM) may only write records of that province.
  private async assertFormInProvince(
    province: string | undefined,
    disasterType: DisasterType,
    id: string,
  ): Promise<void> {
    if (province !== undefined) await this.readForm(province, disasterType, id);
  }

  // A missing record, or one outside the caller's province, is a 404 so the caller cannot tell
  // those cases apart. Any other failure to read the record is rethrown.
  private async readForm(
    province: string | undefined,
    disasterType: DisasterType,
    id: string,
  ): Promise<DisasterDtoType> {
    try {
      return await this.koboService.getForm(province, disasterType, id);
    } catch (error) {
      if (this.isMissingRecord(error)) throw new NotFoundException();

      throw error;
    }
  }

  private isMissingRecord(error: unknown): boolean {
    if (error instanceof NotFoundException) return true;

    return isAxiosError(error) && error.response?.status === HttpStatus.NOT_FOUND;
  }
}
