import { parsePartnerApiKeys } from '../partnerApiKeys';

describe('parsePartnerApiKeys', () => {
  it('finds the partner of each key', () => {
    const { findPartner, invalidEntries } = parsePartnerApiKeys('idpoor:abc123, other : def456');

    expect(findPartner('abc123')).toBe('idpoor');
    expect(findPartner('def456')).toBe('other');
    expect(findPartner('abc')).toBeUndefined();
    expect(findPartner(undefined)).toBeUndefined();
    expect(invalidEntries).toEqual([]);
  });

  it('keeps a ":" that is part of the key', () => {
    const { findPartner } = parsePartnerApiKeys('idpoor:abc:123');

    expect(findPartner('abc:123')).toBe('idpoor');
    expect(findPartner('abc')).toBeUndefined();
  });

  it('never accepts an entry without a name or a key', () => {
    const { findPartner, invalidEntries } = parsePartnerApiKeys('idpoor:,:abc123,def456');

    expect(findPartner('')).toBeUndefined();
    expect(findPartner('abc123')).toBeUndefined();
    expect(findPartner('def456')).toBeUndefined();
    expect(invalidEntries).toEqual([1, 2, 3]);
  });

  it.each([undefined, '', ' , '])('accepts no key when the variable is %p', (raw) => {
    const { findPartner, invalidEntries } = parsePartnerApiKeys(raw);

    expect(findPartner('')).toBeUndefined();
    expect(invalidEntries).toEqual([]);
  });
});
