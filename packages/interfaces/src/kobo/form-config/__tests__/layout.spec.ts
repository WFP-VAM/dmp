import { readFileSync } from 'fs';
import { join } from 'path';

import { FLOOD } from '../../constants';
import { FloodSpecific, floodSpecificKeys } from '../../mapping/flood';
import { koboKeys } from '../../mapping/keys';
import { floodFormConfig } from '../forms/flood.config';
import { buildSectionLayouts, getHeaderGroups } from '../layout';
import { FieldDef, FormConfig } from '../types';
import { validateConfig } from '../validateConfig';

interface LayoutColumn {
  field: string;
  width?: number;
  emphasis?: boolean;
}

interface LayoutFixture {
  section: string;
  titleGroup: string;
  runs: { group?: string; columns: LayoutColumn[] }[];
}

// Columns, widths and header groups of the 11 hand-written flood tables
// (`FloodFormValidation/tablesConfig/*.tsx`) that the config replaced.
const previousTables = JSON.parse(
  readFileSync(join(__dirname, 'fixtures/floodTableLayout.json'), 'utf8'),
) as LayoutFixture[];

const enTranslations = JSON.parse(
  readFileSync(join(__dirname, '../../../../../../apps/frontend/translations/en.json'), 'utf8'),
) as { table: { FLOOD: { groupId: Record<string, string> } } };

const toColumn = (field: FieldDef): LayoutColumn => ({
  field: field.key,
  ...(field.display?.width === undefined ? {} : { width: field.display.width }),
  ...(field.display?.emphasis === true ? { emphasis: true } : {}),
});

describe('flood table layout', () => {
  const layouts = buildSectionLayouts(
    floodFormConfig,
    'table',
    previousTables.map((table) => table.section),
  );

  it('matches the previous hand-written tables', () => {
    expect(
      layouts.map((layout) => ({
        section: layout.section,
        titleGroup: layout.titleGroup,
        runs: layout.runs.map((run) => ({
          ...(run.group === undefined ? {} : { group: run.group }),
          columns: run.fields.map(toColumn),
        })),
      })),
    ).toEqual(previousTables);
  });

  it('keeps sections in sectionOrder when no list is given', () => {
    expect(buildSectionLayouts(floodFormConfig, 'table').map((layout) => layout.section)).toEqual([
      'common',
      'header',
      ...previousTables.map((table) => table.section),
    ]);
  });

  it('shows the same columns in the detailed report, except food needs', () => {
    const reportSections = previousTables
      .map((table) => table.section)
      .filter((section) => section !== 'foodNeeds');

    expect(buildSectionLayouts(floodFormConfig, 'report', reportSections)).toEqual(
      layouts.filter((layout) => layout.section !== 'foodNeeds'),
    );
  });

  it('has a translation for every header group', () => {
    const groupIds = enTranslations.table.FLOOD.groupId;

    expect(getHeaderGroups(floodFormConfig).filter((group) => !(group in groupIds))).toEqual([]);
  });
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

  it('reports unknown sections in sectionGroups and stray choice labels', () => {
    expect(
      validateConfig(
        config(
          [
            field('x', {
              type: 'select_one',
              allowedValues: ['1'],
              choiceLabelKeys: { '1': 'one', '2': 'two' },
            }),
          ],
          { sectionGroups: { b: 'title' } },
        ),
      ),
    ).toEqual([
      'x: choiceLabelKeys has a value missing from allowedValues',
      'sectionGroups has unknown section "b"',
    ]);
  });
});
