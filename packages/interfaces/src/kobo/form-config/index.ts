import { DisasterType, DROUGHT, FLOOD, INCIDENT } from '../constants';
import { droughtFormConfig } from './forms/drought.config';
import { floodFormConfig } from './forms/flood.config';
import { incidentFormConfig } from './forms/incident.config';
import { FormConfig } from './types';

export * from './types';
export * from './factories';
export * from './fieldBuilders';
export * from './sharedLabels';
export * from './layout';
export * from './validateConfig';
export * from './forms/flood.config';
export * from './forms/flood.submission';
export * from './forms/drought.config';
export * from './forms/drought.submission';
export * from './forms/incident.config';
export * from './forms/incident.submission';
export * from './checkValue';
export * from './submission';

/** Configs per form type. */
export const FORM_REGISTRY: Record<DisasterType, FormConfig> = {
  [FLOOD]: floodFormConfig as FormConfig,
  [DROUGHT]: droughtFormConfig as FormConfig,
  [INCIDENT]: incidentFormConfig as FormConfig,
};
