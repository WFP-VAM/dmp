import { GridColDef } from '@mui/x-data-grid';
import { DisasterType, FORM_REGISTRY } from '@wfp-dmp/interfaces';
import { ReactElement } from 'react';

import { floodReportTablesMapping } from 'components/Report/FloodReport/floodReportTablesMapping';
import { flattenMessages } from 'services/intl';
import { getConfigTables, getTableSections } from 'utils/formConfigTables';

import en from '../../translations/en.json';
import km from '../../translations/km.json';

const messages = { en: flattenMessages(en), km: flattenMessages(km) };

const getHeaderKey = (column: GridColDef): string => {
  const header = column.renderHeader?.({ field: column.field } as never) as
    | ReactElement<{ children: ReactElement<{ id: string }> }>
    | undefined;

  return header?.props.children.props.id ?? '';
};

const findMissing = (columns: GridColDef[]) =>
  columns
    .map(getHeaderKey)
    .filter(key => !(key in messages.en) || !(key in messages.km));

describe('table headers', () => {
  it.each(
    (Object.keys(FORM_REGISTRY) as DisasterType[]).flatMap(form => [
      [form, 'table'] as const,
      [form, 'report'] as const,
    ]),
  )('has every %s %s header in both languages', (form, visibility) => {
    const config = FORM_REGISTRY[form];
    const tables = getConfigTables(
      config,
      visibility,
      getTableSections(config),
    );

    expect(tables.length).toBeGreaterThan(0);
    expect(findMissing(tables.flatMap(table => table.columns(true)))).toEqual(
      [],
    );
  });

  it('has every flood report header, hand-written tables included', () => {
    const columns = floodReportTablesMapping.flatMap(({ columns: cols }) =>
      typeof cols === 'function' ? cols(true) : cols,
    );

    expect(findMissing(columns)).toEqual([]);
  });
});
