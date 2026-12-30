import { readFileSync } from 'fs';
import { join } from 'path';

import { buildColumnsBySection, buildTranslationKeys, getSumKeys } from '../factories';
import { floodFormConfig } from '../forms/flood.config';
import { FORM_REGISTRY } from '../index';
import { SHARED_LABELS } from '../sharedLabels';
import { FormConfig } from '../types';
import { validateConfig } from '../validateConfig';

const translationsDir = join(__dirname, '../../../../../../apps/frontend/translations');
const readTranslations = (lang: string): Record<string, unknown> =>
  JSON.parse(readFileSync(join(translationsDir, `${lang}.json`), 'utf8')) as Record<
    string,
    unknown
  >;
const hasKey = (translations: Record<string, unknown>, key: string): boolean =>
  typeof key
    .split('.')
    .reduce<unknown>(
      (value, segment) =>
        value !== null && typeof value === 'object'
          ? (value as Record<string, unknown>)[segment]
          : undefined,
      translations,
    ) === 'string';

describe('form configs', () => {
  it.each(Object.entries(FORM_REGISTRY))('%s config is valid', (_, config) => {
    expect(validateConfig(config)).toEqual([]);
  });

  it('reports structural errors', () => {
    const broken: FormConfig = {
      ...(floodFormConfig as FormConfig),
      sectionOrder: ['common'],
      sectionGroups: undefined,
      fields: {
        a: {
          key: 'a',
          koboPath: 'x',
          type: 'text',
          optional: true,
          visibility: ['table'],
          section: 'nope',
        },
        c: {
          key: 'c',
          koboPath: 'x',
          type: 'select_one',
          optional: true,
          visibility: ['hidden'],
          section: 'common',
          aggregate: 'sum',
        },
      },
    };

    expect(validateConfig(broken)).toEqual([
      'a: section is not in sectionOrder',
      'a: visible field has no labelKey',
      'c: select field has no allowedValues',
      'c: aggregate "sum" on a non-numeric field',
      'duplicate koboPath "x"',
    ]);
  });
});

describe('translations', () => {
  it.each(
    Object.values(FORM_REGISTRY).flatMap((config) =>
      ['en', 'km'].map((lang) => [config.formType, lang, config] as const),
    ),
  )('has every %s label in %s.json', (_, lang, config) => {
    const translations = readTranslations(lang);

    expect(buildTranslationKeys(config).filter((key) => !hasKey(translations, key))).toEqual([]);
  });

  it('defines each shared label once', () => {
    const getLabels = (lang: string, form: string, group: string) =>
      (readTranslations(lang).table as Record<string, Record<string, Record<string, string>>>)[
        form
      ][group];
    const shared = {
      en: getLabels('en', 'COMMON', 'label'),
      km: getLabels('km', 'COMMON', 'label'),
    };
    const isShared = (en: string, km: string) =>
      SHARED_LABELS.some((label) => shared.en[label] === en && shared.km[label] === km);
    const repeated = Object.keys(FORM_REGISTRY).flatMap((form) => {
      const km = getLabels('km', form, 'column');

      return Object.entries(getLabels('en', form, 'column'))
        .filter(([key, label]) => isShared(label, km[key]))
        .map(([key]) => `${form}.${key}`);
    });

    expect(Object.keys(shared.en)).toEqual([...SHARED_LABELS]);
    expect(Object.keys(shared.km)).toEqual([...SHARED_LABELS]);
    expect(repeated).toEqual([]);
  });
});

describe('factories', () => {
  it('sums count fields and skips categorical and flood number fields', () => {
    const sumKeys = getSumKeys(floodFormConfig);

    expect(sumKeys).toContain('NumTDeath');
    expect(sumKeys).toContain('BrolayAff');
    expect(sumKeys).not.toContain('floodN');
    expect(sumKeys).not.toContain('RicePrice');
    expect(sumKeys).not.toContain('threat');
    expect(sumKeys).not.toContain('other');
  });

  it('groups table columns by section in sectionOrder', () => {
    const sections = buildColumnsBySection(floodFormConfig, 'table').map((group) => group.section);

    expect(sections).toEqual(
      floodFormConfig.sectionOrder.filter((section) => !['security', 'other'].includes(section)),
    );
  });
});
