import type { GridColDef, GridColumnNode } from '@mui/x-data-grid';
import type { IntlShape } from 'react-intl';

// The grid exports headerName, not the React elements used by renderHeader.
export const reportHeaders = (
  columns: GridColDef[],
  groups: GridColumnNode[],
  intl: IntlShape,
): GridColDef[] => {
  const label = (node: GridColumnNode | GridColDef, fallback: string) =>
    !('reportLabelId' in node) || typeof node.reportLabelId !== 'string'
      ? fallback
      : intl.formatMessage({
          id: node.reportLabelId,
          defaultMessage: fallback,
        });

  const paths = new Map<string, string[]>();
  const visit = (nodes: GridColumnNode[], path: string[]) => {
    nodes.forEach(node => {
      if ('field' in node) {
        paths.set(node.field, path);
      } else {
        visit(node.children, [...path, label(node, node.groupId)]);
      }
    });
  };
  visit(groups, []);

  const names = columns.map(column =>
    label(column, column.headerName ?? column.field),
  );
  const counts = new Map<string, number>();
  names.forEach(name => counts.set(name, (counts.get(name) ?? 0) + 1));
  const used = new Set<string>();

  return columns.map((column, index) => {
    const name = names[index];
    const path = paths.get(column.field) ?? [];
    const qualified =
      counts.get(name) !== 1 ? [...path, name].join(' / ') : name;
    let headerName = qualified;
    let suffix = 2;
    while (
      used.has(headerName) ||
      (headerName !== name && counts.has(headerName))
    ) {
      headerName = `${qualified} (${suffix++})`;
    }
    used.add(headerName);

    return { ...column, headerName };
  });
};

export const reportRow = (
  columns: Pick<GridColDef, 'field' | 'headerName' | 'disableExport'>[],
  cell: (field: string) => unknown,
): Record<string, unknown> =>
  Object.fromEntries(
    columns
      .filter(column => column.disableExport !== true)
      .map(({ field, headerName }) => [
        headerName ?? field,
        cell(field) ?? null,
      ]),
  );
