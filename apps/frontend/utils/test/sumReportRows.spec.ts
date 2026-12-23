import { sumReportRows } from 'utils/sumReportRows';

describe('sumReportRows', () => {
  it('sums columns that the first row does not have', () => {
    expect(
      sumReportRows([
        { province: '01', NumVillAff: 1, Electric_1: 1, village: ['a'] },
        { province: '01', NumVillAff: 2, Electric_2: 1 },
        { province: '01', Electric_2: 1, village: ['b'] },
      ]),
    ).toEqual({
      province: '01',
      NumVillAff: 3,
      Electric_1: 1,
      Electric_2: 2,
      village: ['a', 'b'],
    });
  });

  it('keeps empty columns empty', () => {
    expect(
      sumReportRows([{ NumVillAff: undefined }, { NumVillAff: undefined }]),
    ).toEqual({ NumVillAff: undefined });
  });
});
