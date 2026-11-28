import { DisasterType, FLOOD } from '../constants';
import { floodFormConfig } from './forms/flood.config';
import { FormConfig } from './types';

export * from './types';
export * from './commonFields';
export * from './factories';
export * from './validateConfig';
export * from './forms/flood.config';

/**
 * Configs per form type. Drought and incident are added as they are migrated.
 * Not used by the app yet: phase 1 only adds the configs and their tests.
 */
export const FORM_REGISTRY: Partial<Record<DisasterType, FormConfig>> = {
  [FLOOD]: floodFormConfig as FormConfig,
};
