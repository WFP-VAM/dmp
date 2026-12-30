import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';

import { parsePartnerApiKeys } from './partnerApiKeys';

export interface PartnerRequest {
  headers: { 'x-api-key'?: string };
  partnerName?: string;
}

// A per-partner API key plus request logging is enough at the current partner scale.
@Injectable()
export class PartnerApiKeyGuard implements CanActivate {
  private readonly logger = new Logger(PartnerApiKeyGuard.name);
  private readonly apiKeys = parsePartnerApiKeys(process.env.PARTNER_API_KEYS);

  constructor() {
    if (this.apiKeys.invalidEntries.length > 0) {
      this.logger.warn(
        `PARTNER_API_KEYS: ignored invalid entries at positions ${this.apiKeys.invalidEntries.join(
          ', ',
        )}`,
      );
    }
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<PartnerRequest>();
    const partnerName = this.apiKeys.findPartner(request.headers['x-api-key']);

    if (partnerName === undefined) {
      throw new UnauthorizedException('Invalid or missing API key');
    }

    // Attach the resolved partner identity for downstream request logging.
    request.partnerName = partnerName;

    return true;
  }
}
