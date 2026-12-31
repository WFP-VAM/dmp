import { FLOOD } from '@wfp-dmp/interfaces';
import { createIntl } from 'react-intl';

import { reportHeaders, reportRow } from './reportHeaders';
import { getColumnSetup, getGroupSetup } from './tableFormatting';

const intl = createIntl({
  locale: 'km',
  messages: {
    'table.FLOOD.groupId.house': 'ផ្ទះ',
    'table.FLOOD.groupId.school': 'សាលា',
    'table.FLOOD.column.h': 'រងផលប៉ះពាល់',
    'table.FLOOD.column.s': 'រងផលប៉ះពាល់',
  },
});

it('qualifies duplicate translated labels without changing the field IDs', () => {
  const columns = ['h', 's'].map(field =>
    getColumnSetup({ field, disaster: FLOOD }),
  );
  const groups = ['house', 'school'].map((groupId, index) => ({
    ...getGroupSetup(groupId, FLOOD),
    children: [{ field: columns[index].field }],
  }));
  const result = reportHeaders(columns, groups, intl);
  expect(result.map(c => c.headerName)).toEqual([
    'ផ្ទះ / រងផលប៉ះពាល់',
    'សាលា / រងផលប៉ះពាល់',
  ]);
  expect(result.map(c => c.field)).toEqual(['h', 's']);
});

it('keeps an existing header and falls back to the field without losing duplicate keys', () => {
  const columns = [
    { field: 'first', headerName: 'Total' },
    { field: 'second', headerName: 'Total' },
    { field: 'third', headerName: 'Total (2)' },
    { field: 'province' },
  ];
  expect(reportHeaders(columns, [], intl).map(c => c.headerName)).toEqual([
    'Total',
    'Total (3)',
    'Total (2)',
    'province',
  ]);
});

it('exports JSON under display labels and preserves zeros and empty cells', () => {
  const columns = [
    { field: 'n', headerName: 'Total' },
    { field: 'next', headerName: 'Total' },
    { field: 'hidden', disableExport: true },
  ];
  const values: Record<string, number> = { n: 0, hidden: 5 };
  expect(
    reportRow(reportHeaders(columns, [], intl), field => values[field]),
  ).toEqual({
    Total: 0,
    'Total (2)': null,
  });
});
