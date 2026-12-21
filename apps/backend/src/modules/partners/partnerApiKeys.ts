import { createHash } from 'crypto';

const hashKey = (apiKey: string): string => createHash('sha256').update(apiKey).digest('hex');

export interface PartnerApiKeys {
  findPartner: (apiKey: string | undefined) => string | undefined;
  /** Positions (from 1) of the entries that are not a "partnerName:apiKey" pair. */
  invalidEntries: number[];
}

/**
 * Parses comma-separated "partnerName:apiKey" pairs, e.g. "idpoor:abc123,otherPartner:def456".
 * A key may contain ":". An entry without a name or a key is never accepted as a credential.
 * Keys are looked up by hash, so the response time says nothing about how close a guess is.
 */
export const parsePartnerApiKeys = (raw: string | undefined): PartnerApiKeys => {
  const partnersByKeyHash = new Map<string, string>();
  const invalidEntries: number[] = [];

  (raw ?? '').split(',').forEach((entry, index) => {
    if (entry.trim() === '') return;

    const separator = entry.indexOf(':');
    const partnerName = entry.slice(0, Math.max(separator, 0)).trim();
    const apiKey = entry.slice(separator + 1).trim();

    if (partnerName === '' || apiKey === '') {
      invalidEntries.push(index + 1);

      return;
    }

    partnersByKeyHash.set(hashKey(apiKey), partnerName);
  });

  return {
    findPartner: (apiKey) =>
      apiKey === undefined ? undefined : partnersByKeyHash.get(hashKey(apiKey)),
    invalidEntries,
  };
};
