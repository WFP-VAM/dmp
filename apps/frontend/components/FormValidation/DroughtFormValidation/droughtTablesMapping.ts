import { droughtFormConfig, FormConfig } from '@wfp-dmp/interfaces';
import { IntlShape } from 'react-intl';

import {
  ConfigTableSettings,
  getConfigTables,
  getTableSections,
} from 'utils/formConfigTables';

const config = droughtFormConfig as FormConfig;

export const getDroughtTablesMapping = (
  intl: IntlShape,
): ConfigTableSettings[] =>
  getConfigTables(config, 'table', getTableSections(config), { intl });
