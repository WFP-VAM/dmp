import { readFileSync } from 'fs';
import { join } from 'path';

import {
  buildColumnsBySection,
  buildKoboPathMap,
  buildTranslationKeys,
  getSumKeys,
} from '../factories';
import { droughtFormConfig } from '../forms/drought.config';
import { droughtAnswerFields } from '../forms/drought.submission';
import { floodFormConfig } from '../forms/flood.config';
import { floodAnswerFields } from '../forms/flood.submission';
import { incidentFormConfig } from '../forms/incident.config';
import { incidentAnswerFields } from '../forms/incident.submission';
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

const readFixture = <T>(name: string): T =>
  JSON.parse(readFileSync(join(__dirname, `fixtures/${name}.json`), 'utf8')) as T;

// Frozen copies of the hand-written `mapping/<form>.ts` files and DTO classes
// that the configs replaced.
const parityCases = [
  { form: 'flood', config: floodFormConfig as FormConfig, answerFields: floodAnswerFields },
  { form: 'drought', config: droughtFormConfig as FormConfig, answerFields: droughtAnswerFields },
  {
    form: 'incident',
    config: incidentFormConfig as FormConfig,
    answerFields: incidentAnswerFields,
  },
];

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

describe.each(parityCases)('$form config parity with the previous code', (testCase) => {
  it('has the same koboPath as the previous mapping for every specific field', () => {
    expect(buildKoboPathMap(testCase.config)).toEqual(
      readFixture<Record<string, string>>(`${testCase.form}KoboPaths`),
    );
  });

  it('declares the same answers as the previous DTO, with the same optionality', () => {
    const answers = Object.fromEntries(
      testCase.answerFields.map((field) => [
        field.koboPath,
        field.optional ? 'optional' : 'required',
      ]),
    );

    expect(answers).toEqual(readFixture(`${testCase.form}DtoAnswers`));
  });

  it.each(['en', 'km'])('has every label in %s.json', (lang) => {
    const translations = readTranslations(lang);

    expect(
      buildTranslationKeys(testCase.config).filter((key) => !hasKey(translations, key)),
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
