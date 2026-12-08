import { readFileSync } from 'fs';
import { join } from 'path';

import {
  buildColumnsBySection,
  buildKoboPathMap,
  buildTranslationKeys,
  getSumKeys,
} from '../factories';
import { floodFormConfig } from '../forms/flood.config';
import { floodAnswerFields } from '../forms/flood.submission';
import { FORM_REGISTRY } from '../index';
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

// Frozen copy of the hand-written `mapping/flood.ts` that the config replaced.
const previousFloodKoboPaths = JSON.parse(
  readFileSync(join(__dirname, 'fixtures/floodKoboPaths.json'), 'utf8'),
) as Record<string, string>;

// Frozen answer paths of the hand-written FloodDto class that the config replaced.
const previousFloodDtoAnswers = JSON.parse(
  readFileSync(join(__dirname, 'fixtures/floodDtoAnswers.json'), 'utf8'),
) as Record<string, 'optional' | 'required'>;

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

describe('flood config parity with the previous mapping', () => {
  const pathMap = buildKoboPathMap(floodFormConfig);

  it('has the same koboPath as the previous mapping for every specific field', () => {
    Object.entries(previousFloodKoboPaths).forEach(([key, koboPath]) => {
      expect([key, pathMap[key as keyof typeof pathMap]]).toEqual([key, koboPath]);
    });
  });

  it('declares the same answers as the previous FloodDto, with the same optionality', () => {
    const answers = Object.fromEntries(
      floodAnswerFields.map((field) => [field.koboPath, field.optional ? 'optional' : 'required']),
    );

    expect(answers).toEqual(previousFloodDtoAnswers);
  });
});

describe('translations', () => {
  it.each(['en', 'km'])('has every flood label in %s.json', (lang) => {
    const translations = readTranslations(lang);

    expect(
      buildTranslationKeys(floodFormConfig).filter((key) => !hasKey(translations, key)),
    ).toEqual([]);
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
