import { timingSafeEqual } from 'crypto';

// Takes the same time wherever the first difference is, so a key cannot be guessed bit by bit.
const isSameKey = (candidate: string, apiKey: string): boolean => {
  const candidateBytes = Buffer.from(candidate);
  const apiKeyBytes = Buffer.from(apiKey);

  return (
    candidateBytes.length === apiKeyBytes.length && timingSafeEqual(candidateBytes, apiKeyBytes)
  );
};

export interface PartnerApiKeys {
  findPartner: (apiKey: string | undefined) => string | undefined;
  /** Positions (from 1) of the entries that are not a "partnerName:apiKey" pair. */
  invalidEntries: number[];
}

/**
 * Parses comma-separated "partnerName:apiKey" pairs, e.g. "idpoor:abc123,otherPartner:def456".
 * A key may contain ":". An entry without a name or a key is never accepted as a credential.
 */
export const parsePartnerApiKeys = (raw: string | undefined): PartnerApiKeys => {
  const partners: { partnerName: string; apiKey: string }[] = [];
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

    partners.push({ partnerName, apiKey });
  });

  return {
    findPartner: (apiKey) =>
      apiKey === undefined
        ? undefined
        : partners.find((partner) => isSameKey(apiKey, partner.apiKey))?.partnerName,
    invalidEntries,
  };
};
