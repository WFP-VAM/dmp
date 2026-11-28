import { GridColDef, GridColumnGroupingModel } from '@mui/x-data-grid';
import { floodFormConfig, FormConfig } from '@wfp-dmp/interfaces';

import { getConfigTables, getTableSections } from 'utils/formConfigTables';
import { ColumnSetupParams } from 'utils/tableFormatting';

import { ReportFoodNeedsColumnSettings } from './tablesConfig/ReportFoodNeeds';
import { ReportThreatColumnSettings } from './tablesConfig/ReportThreat';

const config = floodFormConfig as FormConfig;

// Food needs and security have report-specific tables: rice price is split per
// answer and threats are counted per type.
const REPORT_SPECIFIC_SECTIONS = ['foodNeeds'];

export const floodReportTablesMapping: {
  columns: GridColDef[] | ((detailed: boolean) => GridColDef[]);
  columnGroup: GridColumnGroupingModel;
  columnHeaderHeight?: 'large' | 'normal';
  groupParams: ColumnSetupParams;
}[] = [
  ...getConfigTables(
    config,
    'report',
    getTableSections(config).filter(
      section => !REPORT_SPECIFIC_SECTIONS.includes(section),
    ),
    { titleOnLeadingColumnsOnly: true },
  ),
  ReportFoodNeedsColumnSettings,
  ReportThreatColumnSettings,
];
