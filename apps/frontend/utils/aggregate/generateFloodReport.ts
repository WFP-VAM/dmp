import {
  floodFormConfig,
  FloodSpecific,
  getSumKeys,
  KoboCommonKeys,
} from '@wfp-dmp/interfaces';

import { aggregate } from './aggregate';
import {
  communeLeveldReportFirstKeys,
  provinceLevelReportCountKeys,
} from './commonReportAggregateKeys';

// Count fields, without the flood number and the select or text fields.
const sumKeys = getSumKeys(floodFormConfig);

const countCategoriesKeys = [FloodSpecific.RicePrice];
const countMultipleChoicesKeys = [FloodSpecific.threat];
const setAggKeys = [KoboCommonKeys.village];

export const generateFloodCommuneLevelReport = (
  data: Record<string, string | undefined>[],
) => {
  return aggregate({
    data: data,
    groupKey: KoboCommonKeys.commune,
    firstKeys: communeLeveldReportFirstKeys,
    sumKeys,
    countCategoriesKeys,
    countMultipleChoicesKeys,
    setAggKeys,
  });
};

export const generateFloodProvinceLevelReport = (
  data: Record<string, string | undefined>[],
) => {
  return aggregate({
    data: data,
    groupKey: KoboCommonKeys.province,
    sumKeys,
    countKeys: provinceLevelReportCountKeys,
    countCategoriesKeys,
    countMultipleChoicesKeys,
    setAggKeys,
  });
};
