import { plainToClass } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString, validateSync } from 'class-validator';

export enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

class EnvironmentVariables {
  @IsEnum(Environment)
  NODE_ENV!: Environment;

  @IsNumber()
  SERVER_PORT!: number;

  @IsString()
  SECRET_KEY!: string;

  @IsString()
  POSTGRES_USER!: string;

  @IsString()
  POSTGRES_PASSWORD!: string;

  @IsString()
  POSTGRES_HOST!: string;

  @IsNumber()
  POSTGRES_PORT!: number;

  @IsString()
  POSTGRES_DATABASE!: string;

  @IsString()
  TYPEORM_ENTITIES!: string;

  @IsString()
  TYPEORM_MIGRATIONS!: string;

  // We must keep all booleans as strings as long as this issue is not resolved: https://github.com/typestack/class-transformer/issues/550
  @IsString()
  TYPEORM_SYNCHRONIZE!: string;

  @IsString()
  ALLOWED_HOST!: string;

  @IsString()
  SUPERADMIN_USERNAME!: string;

  @IsString()
  SUPERADMIN_PASSWORD!: string;

  @IsString()
  ADMINJS_COOKIE_SECRET!: string;

  @IsString()
  ADMINJS_SESSION_SECRET!: string;

  @IsString()
  KOBO_TOKEN!: string;

  @IsString()
  FLOOD_ASSET_ID!: string;

  @IsString()
  DROUGHT_ASSET_ID!: string;

  @IsString()
  INCIDENT_ASSET_ID!: string;

  @IsString()
  WEBHOOK_TOKEN!: string;

  @IsString()
  TELEGRAM_BOT_TOKEN!: string;

  @IsString()
  TELEGRAM_PCDM_CHAT_ID!: string;

  @IsString()
  TELEGRAM_NCDM_CHAT_ID!: string;

  // Separate read-only Kobo credential for the partners API, so rotating it never touches
  // the validation workflow token (KOBO_TOKEN).
  // Optional until the partners module is deployed/enabled for a given environment.
  @IsOptional()
  @IsString()
  KOBO_PUBLIC_API_TOKEN?: string;

  // Comma-separated "partnerName:apiKey" pairs, e.g. "idpoor:abc123,someOtherPartner:def456".
  @IsOptional()
  @IsString()
  PARTNER_API_KEYS?: string;
}

export const validate = (config: Record<string, unknown>): EnvironmentVariables => {
  const validatedConfig = plainToClass(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validatedConfig, { skipMissingProperties: false });

  if (errors.length > 0) {
    throw new Error(errors.toString());
  }

  return validatedConfig;
};
