import { toKoboBulkData } from '../koboBulkPayload';

describe('toKoboBulkData', () => {
  it('stringifies numbers, drops nulls, and keeps an empty string', () => {
    expect(
      toKoboBulkData({
        'g3/g3_1/g3_2/NumFamAff': 50,
        undefined: '010203',
        empty: '',
        missing: null,
        ok: '1',
      }),
    ).toEqual({
      'g3/g3_1/g3_2/NumFamAff': '50',
      empty: '',
      ok: '1',
    });
  });
});
