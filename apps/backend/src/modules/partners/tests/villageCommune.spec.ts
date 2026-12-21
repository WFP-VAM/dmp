import { getVillageCommune } from '../villageCommune';

describe('getVillageCommune', () => {
  it('restores the leading zero Kobo drops in provinces 01-09', () => {
    expect(getVillageCommune('1020101')).toBe('010201');
    expect(getVillageCommune('01020101')).toBe('010201');
    expect(getVillageCommune('10010101')).toBe('100101');
  });

  // The commune column of the Kobo village choices is wrong for these villages.
  it.each([
    ['8010901', '080109'], // 80109 in Kobo
    ['8120202', '081202'], // 081203 in Kobo
    ['21070901', '210709'], // 210 in Kobo
    ['25031401', '250314'], // 150314 in Kobo
    ['5090226', '050902'], // empty in Kobo
  ])('gives village %s its real commune', (village, commune) => {
    expect(getVillageCommune(village)).toBe(commune);
  });

  it.each(['9999999', '102010', '010201011', 'abc', 'toString', ''])(
    'does not resolve the unknown code %p',
    (village) => {
      expect(getVillageCommune(village)).toBeUndefined();
    },
  );
});
