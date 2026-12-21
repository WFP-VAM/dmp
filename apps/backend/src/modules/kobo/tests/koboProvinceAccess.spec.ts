import { ForbiddenException } from '@nestjs/common';
import { DROUGHT, FLOOD, INCIDENT } from '@wfp-dmp/interfaces';

import { assertLocationInProvince } from '../koboProvinceAccess';

describe('assertLocationInProvince', () => {
  it('lets callers with no province change any location', () => {
    expect(() =>
      assertLocationInProvince(undefined, FLOOD, { 'g2/Province': '10', 'g2/District': '1004' }),
    ).not.toThrow();
  });

  it('accepts location fields inside the province, empty ones, and bodies without them', () => {
    const body = { 'g2/Province': '24', 'g2/District': '2401', 'g2/Commune': null };

    expect(() => assertLocationInProvince('24', FLOOD, body)).not.toThrow();
    expect(() => assertLocationInProvince('24', FLOOD, { 'g2/Commune': '' })).not.toThrow();
    expect(() =>
      assertLocationInProvince('24', FLOOD, { 'g3/g3_1/NumVillAff': '2' }),
    ).not.toThrow();
  });

  it('accepts location codes sent as numbers when they stay inside the province', () => {
    expect(() =>
      assertLocationInProvince('24', FLOOD, {
        'g2/Province': 24,
        'g2/District': 2401,
        'g2/Commune': 240103,
      }),
    ).not.toThrow();
  });

  it.each([
    [FLOOD, { 'g2/Province': '10' }],
    [FLOOD, { 'g2/Province': 10 }],
    [FLOOD, { 'g2/Province': null }],
    [FLOOD, { 'g2/District': '1004' }],
    [DROUGHT, { 'group_yu9nq00/Commune': '100402' }],
    [INCIDENT, { 'G2/District': 1004 }],
  ] as const)('rejects a %s edit that leaves the province: %p', (disasterType, body) => {
    expect(() => assertLocationInProvince('24', disasterType, body)).toThrow(ForbiddenException);
  });
});
