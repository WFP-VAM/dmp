import {
  droughtFormConfig,
  getCountByChoiceKeys,
  getSumKeys,
  KoboCommonKeys,
} from '@wfp-dmp/interfaces';

import { aggregate } from './aggregate';
import {
  communeLeveldReportFirstKeys,
  provinceLevelReportCountKeys,
} from './commonReportAggregateKeys';

const countCategoriesKeys = getCountByChoiceKeys(droughtFormConfig);

const sumKeys = getSumKeys(droughtFormConfig);

export const generateDroughtCommuneLevelReport = (
  data: Record<string, string | undefined>[],
) => {
  return aggregate({
    data,
    groupKey: KoboCommonKeys.commune,
    firstKeys: communeLeveldReportFirstKeys,
    sumKeys,
    countCategoriesKeys,
  });
};

export const generateDroughtProvinceLevelReport = (
  data: Record<string, string | undefined>[],
) => {
  return aggregate({
    data,
    groupKey: KoboCommonKeys.province,
    sumKeys,
    countKeys: provinceLevelReportCountKeys,
    countCategoriesKeys,
  });
};
