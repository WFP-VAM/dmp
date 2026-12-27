import {
  GridColDef,
  GridColumnGroup,
  GridColumnGroupingModel,
  GridColumnNode,
} from '@mui/x-data-grid';
import {
  buildSectionLayouts,
  DisasterType,
  FieldDef,
  FormConfig,
  LayoutColumn,
  SectionLayout,
  splitGroupPath,
  Visibility,
} from '@wfp-dmp/interfaces';
import { IntlShape } from 'react-intl';

import { getFieldEditSetup } from './fieldInput';
import {
  ColumnSetupParams,
  getColumnSetup,
  getGroupSetup,
} from './tableFormatting';

export interface ConfigTableSettings {
  columns: (detailed: boolean) => GridColDef[];
  columnGroup: GridColumnGroupingModel;
  groupParams: ColumnSetupParams;
}

const getSelectOptions = (field: FieldDef, intl?: IntlShape) => ({
  type: 'singleSelect' as const,
  valueOptions: [
    ...(field.allowedValues ?? []).map(value => {
      const labelKey = field.choiceLabelKeys?.[value];

      return {
        value,
        label:
          labelKey === undefined || intl === undefined
            ? value
            : intl.formatMessage({ id: labelKey }),
      };
    }),
    { value: '', label: '' },
  ],
});

const toColumn = (
  config: FormConfig,
  column: LayoutColumn,
  detailed: boolean,
  intl?: IntlShape,
): GridColDef => {
  const { field } = column;
  const emphasis = column.emphasis === true;
  const isChoiceCount = column.choice !== undefined;

  return {
    ...getColumnSetup({
      field: column.key,
      disaster: config.formType,
      labelKey: column.labelKey,
      width: column.width,
      opts:
        field.type === 'select_one' && !isChoiceCount
          ? getSelectOptions(field, intl)
          : undefined,
      fontWeight: emphasis ? 'bold' : undefined,
      highlightColumn: emphasis && !detailed,
    }),
    ...(isChoiceCount ? {} : getFieldEditSetup(field)),
  };
};

const insertColumn = (
  level: GridColumnNode[],
  path: string[],
  key: string,
  disaster: DisasterType,
): void => {
  if (path.length === 0) {
    level.push({ field: key });

    return;
  }
  const last = level.length > 0 ? level[level.length - 1] : undefined;
  if (last !== undefined && 'groupId' in last && last.groupId === path[0]) {
    insertColumn(last.children, path.slice(1), key, disaster);

    return;
  }
  const group: GridColumnGroup = {
    ...getGroupSetup(path[0], disaster),
    children: [],
  };
  level.push(group);
  insertColumn(group.children, path.slice(1), key, disaster);
};

/**
 * Nests columns under their header group path. Consecutive columns that share
 * an outer group end up in the same group node.
 */
const buildGroupTree = (
  columns: LayoutColumn[],
  disaster: DisasterType,
): GridColumnNode[] => {
  const nodes: GridColumnNode[] = [];
  columns.forEach(column =>
    insertColumn(nodes, splitGroupPath(column.group), column.key, disaster),
  );

  return nodes;
};

export interface ConfigTablesOptions {
  /** Only needed for the labels of select columns. */
  intl?: IntlShape;
  /**
   * Only put the ungrouped columns that come before the first header group
   * under the table title. Ungrouped columns after a group get no title, as a
   * header group can only span adjacent columns and the report tables start
   * with location columns.
   */
  titleOnLeadingColumnsOnly?: boolean;
}

const getTitleRuns = (
  layout: SectionLayout,
  { titleOnLeadingColumnsOnly = false }: ConfigTablesOptions,
) => {
  const ungroupedRuns = layout.runs.filter(run => run.group === undefined);
  if (!titleOnLeadingColumnsOnly) {
    return ungroupedRuns;
  }
  const firstGroupIndex = layout.runs.findIndex(run => run.group !== undefined);

  return firstGroupIndex === -1
    ? ungroupedRuns
    : layout.runs.slice(0, firstGroupIndex);
};

const toTableSettings = (
  config: FormConfig,
  layout: SectionLayout,
  options: ConfigTablesOptions,
): ConfigTableSettings => ({
  columns: (detailed: boolean) =>
    layout.columns.map(column =>
      toColumn(config, column, detailed, options.intl),
    ),
  columnGroup: buildGroupTree(layout.columns, config.formType).filter(
    (node): node is GridColumnGroup => 'groupId' in node,
  ),
  groupParams: {
    groupId: layout.titleGroup ?? layout.section,
    disaster: config.formType,
    additionalChildren: getTitleRuns(layout, options).flatMap(run =>
      run.columns.map(column => ({ field: column.key })),
    ),
  },
});

/**
 * One table per section, built from the form config.
 */
export const getConfigTables = (
  config: FormConfig,
  visibility: Visibility,
  sections: string[],
  options: ConfigTablesOptions = {},
): ConfigTableSettings[] =>
  buildSectionLayouts(config, visibility, sections).map(layout =>
    toTableSettings(config, layout, options),
  );

/** Sections that have their own table, in display order. */
export const getTableSections = (config: FormConfig): string[] =>
  config.sectionOrder.filter(
    section => config.sectionGroups?.[section] !== undefined,
  );
