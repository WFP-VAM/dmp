import { floodFormConfig, FormConfig } from '@wfp-dmp/interfaces';
import { createIntl } from 'react-intl';

import { floodReportTablesMapping } from 'components/Report/FloodReport/floodReportTablesMapping';
import { getConfigTables, getTableSections } from 'utils/formConfigTables';

import en from '../../translations/en.json';

const config = floodFormConfig as FormConfig;
const intl = createIntl({
  locale: 'en',
  messages: {
    'table.FLOOD.dropdowns.RicePriceUp': en.table.FLOOD.dropdowns.RicePriceUp,
    'table.FLOOD.dropdowns.RicePriceStable':
      en.table.FLOOD.dropdowns.RicePriceStable,
  },
});

describe('getConfigTables', () => {
  const tables = getConfigTables(config, 'table', getTableSections(config), {
    intl,
  });

  it('builds one table per flood section', () => {
    expect(tables.map(table => table.groupParams.groupId)).toEqual([
      'victimsAffected',
      'victimsAffected',
      'houseSocial',
      'agriculture',
      'infrastructure',
      'irrigation',
      'shelterNeeds',
      'educationNeeds',
      'waterNeeds',
      'healthNeeds',
      'foodNeeds',
    ]);
  });

  it('groups columns and keeps ungrouped ones under the title', () => {
    const [affected] = tables;

    expect(affected.groupParams.additionalChildren).toEqual([
      { field: 'NumVillAff' },
    ]);
    expect(affected.columnGroup.map(group => group.groupId)).toEqual([
      'totalAffected',
      'deathToll',
      'missing',
      'injured',
    ]);
  });

  it('highlights headline columns outside the detailed report', () => {
    const column = (detailed: boolean) =>
      tables[0].columns(detailed).find(col => col.field === 'NumTDeath');
    const className = (detailed: boolean) =>
      (column(detailed)?.cellClassName as () => string)();

    expect(className(false)).toBe('highlighted-cell');
    expect(className(true)).toBe('');
  });

  it('labels select choices', () => {
    const ricePrice = tables[10]
      .columns(false)
      .find(col => col.field === 'RicePrice');

    expect(ricePrice).toMatchObject({
      type: 'singleSelect',
      width: 200,
      valueOptions: [
        { value: '1', label: en.table.FLOOD.dropdowns.RicePriceUp },
        { value: '2', label: en.table.FLOOD.dropdowns.RicePriceStable },
        { value: '', label: '' },
      ],
    });
  });

  it('only titles the leading ungrouped columns in the report', () => {
    const waterNeeds = (table: { groupParams: { groupId: string } }) =>
      table.groupParams.groupId === 'waterNeeds';
    const validationTable = tables.find(waterNeeds);
    const reportTable = floodReportTablesMapping.find(waterNeeds);

    expect(validationTable?.groupParams.additionalChildren).toEqual([
      { field: 'TimeAceWa' },
      { field: 'NuFamNoWaEq' },
      { field: 'NuFamNoLat' },
    ]);
    expect(reportTable?.groupParams.additionalChildren).toEqual([]);
  });

  it('keeps the report-specific food and threat tables in the report', () => {
    expect(
      floodReportTablesMapping.map(table => table.groupParams.groupId),
    ).toHaveLength(12);
  });
});
