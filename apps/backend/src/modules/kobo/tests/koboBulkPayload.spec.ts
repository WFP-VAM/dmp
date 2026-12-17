import { toKoboBulkData } from '../koboBulkPayload';

describe('toKoboBulkData', () => {
  it('stringifies numbers, clears empty answers and drops unmapped keys', () => {
    expect(
      toKoboBulkData({
        'g3/g3_1/g3_2/NumFamAff': 50,
        undefined: '010203',
        empty: '',
        cleared: null,
        missing: undefined,
        ok: '1',
      }),
    ).toEqual({
      'g3/g3_1/g3_2/NumFamAff': '50',
      empty: '',
      cleared: '',
      ok: '1',
    });
  });
});
