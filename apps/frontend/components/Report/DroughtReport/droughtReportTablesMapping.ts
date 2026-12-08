import { droughtFormConfig, FormConfig } from '@wfp-dmp/interfaces';

import {
  ConfigTableSettings,
  getConfigTables,
  getTableSections,
} from 'utils/formConfigTables';

const config = droughtFormConfig as FormConfig;

// Select fields are counted per choice in the report, one column per choice.
export const droughtReportTablesMapping: ConfigTableSettings[] =
  getConfigTables(config, 'report', getTableSections(config), {
    titleOnLeadingColumnsOnly: true,
  });
