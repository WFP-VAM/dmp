import { GridColDef, GridColumnGroupingModel } from '@mui/x-data-grid';
import {
  buildSectionLayouts,
  FieldDef,
  FormConfig,
  SectionLayout,
  Visibility,
} from '@wfp-dmp/interfaces';
import { IntlShape } from 'react-intl';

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
  field: FieldDef,
  detailed: boolean,
  intl?: IntlShape,
): GridColDef => {
  const emphasis = field.display?.emphasis === true;

  return getColumnSetup({
    field: field.key,
    disaster: config.formType,
    width: field.display?.width,
    opts:
      field.type === 'select_one' ? getSelectOptions(field, intl) : undefined,
    fontWeight: emphasis ? 'bold' : undefined,
    highlightColumn: emphasis && !detailed,
  });
};

const toTableSettings = (
  config: FormConfig,
  layout: SectionLayout,
  intl?: IntlShape,
): ConfigTableSettings => ({
  columns: (detailed: boolean) =>
    layout.fields.map(field => toColumn(config, field, detailed, intl)),
  columnGroup: layout.runs.flatMap(run =>
    run.group === undefined
      ? []
      : [
          {
            ...getGroupSetup(run.group, config.formType),
            children: run.fields.map(field => ({ field: field.key })),
          },
        ],
  ),
  groupParams: {
    groupId: layout.titleGroup ?? layout.section,
    disaster: config.formType,
    additionalChildren: layout.runs
      .filter(run => run.group === undefined)
      .flatMap(run => run.fields.map(field => ({ field: field.key }))),
  },
});

/**
 * One table per section, built from the form config. `intl` is only needed for
 * the labels of select columns.
 */
export const getConfigTables = (
  config: FormConfig,
  visibility: Visibility,
  sections: string[],
  intl?: IntlShape,
): ConfigTableSettings[] =>
  buildSectionLayouts(config, visibility, sections).map(layout =>
    toTableSettings(config, layout, intl),
  );

/** Sections that have their own table, in display order. */
export const getTableSections = (config: FormConfig): string[] =>
  config.sectionOrder.filter(
    section => config.sectionGroups?.[section] !== undefined,
  );
