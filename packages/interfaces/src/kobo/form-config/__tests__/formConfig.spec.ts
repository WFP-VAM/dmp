import { readFileSync } from 'fs';
import { join } from 'path';

import { DROUGHT, FLOOD, INCIDENT } from '../../constants';
import { koboKeys } from '../../mapping/keys';
import { buildCommonFields, CommonFieldKey } from '../commonFields';
import {
  aggregateSubmissions,
  buildColumnsBySection,
  buildKeyByKoboPathMap,
  buildKoboPathMap,
  buildTranslationKeys,
  checkFormVersion,
  findMissingRequiredFields,
  getFields,
  mapSubmission,
  nestedPathReader,
} from '../factories';
import { floodFormConfig } from '../forms/flood.config';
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

// Every koboPath declared on FloodDto, read from the class source (decorated
// property names are not available at runtime without an instance).
const floodDtoPaths = [
  ...readFileSync(join(__dirname, '../../FloodDto.ts'), 'utf8').matchAll(/readonly '([^']+)'/g),
].map((match) => match[1]);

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
          key: 'b',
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
      'a: key does not match its record key',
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

  it('has the same koboPath as koboKeys for every common field', () => {
    Object.entries(koboKeys[FLOOD]).forEach(([key, koboPath]) => {
      expect([key, pathMap[key as keyof typeof pathMap]]).toEqual([key, koboPath]);
    });
  });

  it('declares exactly the fields of FloodDto', () => {
    expect(
      getFields(floodFormConfig)
        .map((field) => field.koboPath)
        .sort(),
    ).toEqual([...floodDtoPaths].sort());
  });

  it('marks the same fields as optional as FloodDto', () => {
    const dtoSource = readFileSync(join(__dirname, '../../FloodDto.ts'), 'utf8');
    const optionalDtoPaths = [...dtoSource.matchAll(/@IsOptional\(\).*readonly '([^']+)'/g)].map(
      (match) => match[1],
    );

    expect(
      getFields(floodFormConfig)
        .filter((field) => field.optional)
        .map((field) => field.koboPath)
        .sort(),
    ).toEqual(optionalDtoPaths.sort());
  });

  it('reads the FloodDto paths', () => {
    expect(floodDtoPaths.length).toBeGreaterThan(100);
  });
});

describe('common fields', () => {
  it.each([
    [DROUGHT, { reporter: 'group_ve4vz14', location: 'group_yu9nq00', villageField: 'Village' }],
    [INCIDENT, { reporter: 'G1', location: 'G2', villageField: 'Village' }],
  ] as const)('match koboKeys for %s', (formType, groups) => {
    const common = buildCommonFields(groups);

    Object.entries(koboKeys[formType]).forEach(([key, koboPath]) => {
      expect([key, common[key as CommonFieldKey].koboPath]).toEqual([key, koboPath]);
    });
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
  const submission = {
    _id: 1,
    'g2/Province': '12',
    'g3/g4/TNumDeath': '3',
    'g18/RicePrice': '1',
  };

  it('maps flat Kobo submissions to app keys', () => {
    expect(mapSubmission(floodFormConfig, submission)).toEqual({
      id: 1,
      province: '12',
      NumTDeath: '3',
      RicePrice: '1',
    });
  });

  it('maps nested ODK Central submissions with the same config', () => {
    const nested = { __id: 'uuid:1', g2: { Province: '12' }, g3: { g4: { TNumDeath: '3' } } };

    expect(mapSubmission(floodFormConfig, nested, nestedPathReader)).toEqual({
      province: '12',
      NumTDeath: '3',
    });
  });

  it('maps koboPaths back to app keys', () => {
    expect(buildKeyByKoboPathMap(floodFormConfig)['g3/g5/NumTMising']).toBe('NumTMissing');
  });

  it('finds missing required fields', () => {
    const missing = findMissingRequiredFields(floodFormConfig, submission);

    expect(missing).toContain('g1/q_Enum');
    expect(missing).not.toContain('g2/Province');
    expect(missing).not.toContain('g3/g4/NumMeDeath');
  });

  it('sums report fields and skips categorical and flood number fields', () => {
    const totals = aggregateSubmissions(floodFormConfig, [
      { NumTDeath: '3', RicePrice: '1', floodN: '4' },
      { NumTDeath: '2', RicePrice: '2', floodN: '4' },
      { NumTDeath: undefined },
    ]);

    expect(totals.NumTDeath).toBe(5);
    expect(totals).not.toHaveProperty('RicePrice');
    expect(totals).not.toHaveProperty('floodN');
  });

  it('groups table columns by section in sectionOrder', () => {
    const sections = buildColumnsBySection(floodFormConfig, 'table').map((group) => group.section);

    expect(sections).toEqual(
      floodFormConfig.sectionOrder.filter((section) => !['security', 'other'].includes(section)),
    );
  });

  it('checks the Kobo form version', () => {
    const config = { ...floodFormConfig, knownVersions: ['v1'] };

    expect(checkFormVersion(config, 'v1')).toBe('known');
    expect(checkFormVersion(config, 'v2')).toBe('unknown');
    expect(checkFormVersion(config, undefined)).toBe('missing');
  });
});
