import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { FieldDef, validateAnswers } from '@wfp-dmp/interfaces';

/**
 * Validates a PATCH body against form field definitions: only declared
 * answers, each matching its type, choices and constraint. Replaces the
 * class-validator DTOs for the forms that have a config.
 */
@Injectable()
export class AnswersValidationPipe implements PipeTransform<unknown, unknown> {
  constructor(private readonly fields: FieldDef[]) {}

  transform(value: unknown): unknown {
    const errors = validateAnswers(this.fields, value, { partial: true });
    if (errors.length > 0) {
      throw new BadRequestException(errors);
    }

    return value;
  }
}
