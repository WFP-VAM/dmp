import { FormConfig, incidentFormConfig } from '@wfp-dmp/interfaces';

import {
  ConfigTableSettings,
  getConfigTables,
  getTableSections,
} from 'utils/formConfigTables';

const config = incidentFormConfig as FormConfig;

export const incidentTablesMapping: ConfigTableSettings[] = getConfigTables(
  config,
  'table',
  getTableSections(config),
);
