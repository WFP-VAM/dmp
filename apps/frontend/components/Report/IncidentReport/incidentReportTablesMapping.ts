import { FormConfig, incidentFormConfig } from '@wfp-dmp/interfaces';

import {
  ConfigTableSettings,
  getConfigTables,
  getTableSections,
} from 'utils/formConfigTables';

const config = incidentFormConfig as FormConfig;

export const incidentReportTablesMapping: ConfigTableSettings[] =
  getConfigTables(config, 'report', getTableSections(config), {
    titleOnLeadingColumnsOnly: true,
  });
