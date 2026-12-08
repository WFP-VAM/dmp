import { DisasterType, FLOOD } from '../constants';
import { floodFormConfig } from './forms/flood.config';
import { FormConfig } from './types';

export * from './types';
export * from './factories';
export * from './fieldBuilders';
export * from './layout';
export * from './validateConfig';
export * from './forms/flood.config';
export * from './forms/flood.submission';
export * from './checkValue';
export * from './submission';

/** Configs per form type. Drought and incident are added as they are migrated. */
export const FORM_REGISTRY: Partial<Record<DisasterType, FormConfig>> = {
  [FLOOD]: floodFormConfig as FormConfig,
};
