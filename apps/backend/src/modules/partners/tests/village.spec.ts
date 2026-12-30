import { resolveVillage } from '../village';

describe('resolveVillage', () => {
  it('restores the leading zero Kobo drops in provinces 01-09', () => {
    expect(resolveVillage('1020101')).toEqual({
      villageCode: '01020101',
      communeCode: '010201',
    });
    expect(resolveVillage('01020101')).toEqual(resolveVillage('1020101'));
    expect(resolveVillage('10010101')).toEqual({
      villageCode: '10010101',
      communeCode: '100101',
    });
  });

  // The commune column of the Kobo village choices is wrong for these villages.
  it.each([
    ['8010901', '080109'], // 80109 in Kobo
    ['8120202', '081202'], // 081203 in Kobo
    ['21070901', '210709'], // 210 in Kobo
    ['25031401', '250314'], // 150314 in Kobo
    ['5090226', '050902'], // empty in Kobo
  ])('gives village %s its real commune', (village, commune) => {
    expect(resolveVillage(village)?.communeCode).toBe(commune);
  });

  it.each(['9999999', '102010', '010201011', 'abc', 'toString', ''])(
    'does not resolve the unknown code %p',
    (village) => {
      expect(resolveVillage(village)).toBeUndefined();
    },
  );
});
