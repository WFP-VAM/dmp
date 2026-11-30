import { floodFormConfig, FormConfig } from '@wfp-dmp/interfaces';
import { createIntl } from 'react-intl';

import { floodReportTablesMapping } from 'components/Report/FloodReport/floodReportTablesMapping';
import { getConfigTables, getTableSections } from 'utils/formConfigTables';

import en from '../../translations/en.json';

const { RicePriceUp, RicePriceStable } = en.table.FLOOD.dropdowns;
const intl = createIntl({
  locale: 'en',
  messages: {
    'table.FLOOD.dropdowns.RicePriceUp': RicePriceUp,
    'table.FLOOD.dropdowns.RicePriceStable': RicePriceStable,
  },
});
const config = floodFormConfig as FormConfig;
const tables = getConfigTables(config, 'table', getTableSections(config), {
  intl,
});
const findWaterNeeds = <T extends { groupParams: { groupId: string } }>(
  list: T[],
) => list.find(table => table.groupParams.groupId === 'waterNeeds');

describe('getConfigTables', () => {
  it('highlights headline columns outside the detailed report', () => {
    const className = (detailed: boolean) =>
      (
        tables[0].columns(detailed).find(col => col.field === 'NumTDeath')
          ?.cellClassName as () => string
      )();

    expect([className(false), className(true)]).toEqual([
      'highlighted-cell',
      '',
    ]);
  });

  it('labels select choices', () => {
    expect(
      tables[10].columns(false).find(col => col.field === 'RicePrice'),
    ).toMatchObject({
      type: 'singleSelect',
      valueOptions: [
        { value: '1', label: RicePriceUp },
        { value: '2', label: RicePriceStable },
        { value: '', label: '' },
      ],
    });
  });

  it('only titles the leading ungrouped columns in the report', () => {
    expect(findWaterNeeds(tables)?.groupParams.additionalChildren).toHaveLength(
      3,
    );
    expect(
      findWaterNeeds(floodReportTablesMapping)?.groupParams.additionalChildren,
    ).toEqual([]);
  });
});
