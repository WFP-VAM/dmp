import { readFileSync } from 'fs';
import { join } from 'path';

import { FLOOD } from '../../constants';
import { FloodSpecific, floodSpecificKeys } from '../../mapping/flood';
import { koboKeys } from '../../mapping/keys';
import { droughtFormConfig } from '../forms/drought.config';
import { floodFormConfig } from '../forms/flood.config';
import { FORM_REGISTRY } from '../index';
import { buildSectionLayouts, getHeaderGroups } from '../layout';
import { FieldDef, FormConfig } from '../types';
import { validateConfig } from '../validateConfig';

const enTranslations = JSON.parse(
  readFileSync(join(__dirname, '../../../../../../apps/frontend/translations/en.json'), 'utf8'),
) as { table: Record<string, { groupId: Record<string, string> }> };

describe('table layout', () => {
  it('gives one report column per choice to countByChoice fields', () => {
    const [layout] = buildSectionLayouts(droughtFormConfig, 'report', ['socialSector']);

    expect(layout.columns.map((column) => column.key)).toContain('Electric_1');
    expect(layout.columns.map((column) => column.key)).toContain('Electric_2');
    expect(layout.columns.map((column) => column.key)).not.toContain('Electric');
  });

  it.each(Object.values(FORM_REGISTRY))(
    'has a translation for every $formType header group',
    (config) => {
      const groupIds = enTranslations.table[config.formType].groupId;

      expect(getHeaderGroups(config).filter((group) => !(group in groupIds))).toEqual([]);
    },
  );
});

describe('mapping derived from the config', () => {
  it('exposes the flood keys and koboPaths under the previous names', () => {
    expect(FloodSpecific.NumTDeath).toBe('NumTDeath');
    expect(floodSpecificKeys.NumTDeath).toBe('g3/g4/TNumDeath');
    expect(Object.keys(floodSpecificKeys)).toEqual(Object.keys(FloodSpecific));
    expect(koboKeys[FLOOD].floodN).toBe(floodSpecificKeys.floodN);
  });
});

describe('layout validation', () => {
  const field = (key: string, extra: Partial<FieldDef> = {}): FieldDef => ({
    key,
    koboPath: key,
    type: 'integer',
    optional: true,
    visibility: ['table'],
    section: 'a',
    labelKey: key,
    ...extra,
  });
  const config = (fields: FieldDef[], extra: Partial<FormConfig> = {}): FormConfig => ({
    ...floodFormConfig,
    sectionOrder: ['a'],
    sectionGroups: undefined,
    fields: Object.fromEntries(fields.map((entry) => [entry.key, entry])),
    ...extra,
  });

  it('reports a header group split by another column', () => {
    expect(
      validateConfig(config([field('x', { group: 'g' }), field('y'), field('z', { group: 'g' })])),
    ).toEqual(['group "a/g" is split']);
  });

  it('reports stray choice labels', () => {
    expect(
      validateConfig(
        config([
          field('x', {
            type: 'select_one',
            allowedValues: ['1'],
            choiceLabelKeys: { '1': 'one', '2': 'two' },
          }),
        ]),
      ),
    ).toEqual(['x: choiceLabelKeys has a value missing from allowedValues']);
  });
});
