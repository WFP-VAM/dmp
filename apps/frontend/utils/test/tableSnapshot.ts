import {
  GridColDef,
  GridColumnGroupingModel,
  GridColumnNode,
} from '@mui/x-data-grid';
import { ReactElement } from 'react';

import { ColumnSetupParams } from 'utils/tableFormatting';

/**
 * Plain description of a table's settings, used to check that the tables built
 * from the form config match the hand-written ones they replace.
 */
export interface TableSettingsLike {
  columns: GridColDef[];
  columnGroup: GridColumnGroupingModel;
  groupParams?: ColumnSetupParams;
}

type Element = ReactElement<{
  id?: string;
  fontWeight?: unknown;
  children?: Element;
}>;

const callHeader = (column: GridColDef): Element | undefined =>
  column.renderHeader?.({
    field: column.field,
    colDef: column,
  } as never) as Element | undefined;

const snapshotColumn = (column: GridColDef) => {
  const header = callHeader(column);
  const options = (column as { valueOptions?: unknown }).valueOptions;

  return {
    field: column.field,
    width: column.width,
    type: column.type,
    headerId: header?.props.children?.props.id,
    fontWeight: header?.props.fontWeight,
    highlighted:
      typeof column.cellClassName === 'function'
        ? (column.cellClassName as () => string)()
        : undefined,
    ...(options === undefined ? {} : { valueOptions: options }),
  };
};

type NodeSnapshot =
  | { field: string }
  | { groupId: string; headerId?: string; children: NodeSnapshot[] };

const snapshotNode = (node: GridColumnNode): NodeSnapshot => {
  if ('field' in node) return { field: node.field };
  const header = node.renderHeaderGroup?.({} as never) as Element | undefined;

  return {
    groupId: node.groupId,
    headerId: header?.props.id,
    children: node.children.map(snapshotNode),
  };
};

export const snapshotTable = ({
  columns,
  columnGroup,
  groupParams,
}: TableSettingsLike) => ({
  columns: columns.map(snapshotColumn),
  columnGroup: columnGroup.map(snapshotNode),
  ...(groupParams === undefined
    ? {}
    : {
        groupParams: {
          groupId: groupParams.groupId,
          disaster: groupParams.disaster,
          additionalChildren: groupParams.additionalChildren.map(snapshotNode),
        },
      }),
});

/** Labels select choices with their translation id. */
export const idIntl = {
  formatMessage: ({ id }: { id: string }) => id,
} as never;
