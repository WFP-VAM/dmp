import { floodFormConfig, FormConfig } from '@wfp-dmp/interfaces';
import { IntlShape } from 'react-intl';

import {
  ConfigTableSettings,
  getConfigTables,
  getTableSections,
} from 'utils/formConfigTables';

const config = floodFormConfig as FormConfig;

export const getFloodTablesMapping = (intl: IntlShape): ConfigTableSettings[] =>
  getConfigTables(config, 'table', getTableSections(config), { intl });
