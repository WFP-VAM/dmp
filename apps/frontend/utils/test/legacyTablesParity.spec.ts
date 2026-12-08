import { getDroughtTablesMapping } from 'components/FormValidation/DroughtFormValidation/droughtTablesMapping';
import { incidentTablesMapping } from 'components/FormValidation/IncidentFormValidation/incidentTablesMapping';
import { droughtReportTablesMapping } from 'components/Report/DroughtReport/droughtReportTablesMapping';
import { incidentReportTablesMapping } from 'components/Report/IncidentReport/incidentReportTablesMapping';
import { ConfigTableSettings } from 'utils/formConfigTables';

import legacyTables from './fixtures/legacyTables.json';
import { idIntl, snapshotTable } from './tableSnapshot';

type Snapshot = ReturnType<typeof snapshotTable>;
type Node = Snapshot['columnGroup'][number];

// Group children can differ in order only where a hand-written table listed
// them out of column order; the column order itself is checked separately.
const sortNodes = (nodes: Node[]): Node[] =>
  nodes
    .map(node =>
      'children' in node
        ? { ...node, children: sortNodes(node.children) }
        : node,
    )
    .sort((a, b) =>
      ('field' in a ? a.field : a.groupId).localeCompare(
        'field' in b ? b.field : b.groupId,
      ),
    );

/**
 * The header tree a validation table renders: its groups under the title, as
 * `wrapGroupAsTitle` builds it. Works on snapshots, as the fixture is one.
 */
const renderedTree = ({
  columns,
  columnGroup,
  groupParams,
}: Snapshot): Node[] =>
  groupParams === undefined
    ? columnGroup
    : [
        {
          groupId: groupParams.groupId,
          headerId: `table.${groupParams.disaster}.groupId.${groupParams.groupId}`,
          children:
            columnGroup.length > 0
              ? [...groupParams.additionalChildren, ...columnGroup]
              : columns.map(({ field }) => ({ field })),
        },
      ];

const resolve = (tables: ConfigTableSettings[], detailed: boolean) =>
  tables.map(table => ({ ...table, columns: table.columns(detailed) }));

// `legacyTables.json` froze the hand-written tables that the configs replaced.
describe('tables built from the drought and incident configs', () => {
  it.each([
    ['droughtValidation', resolve(getDroughtTablesMapping(idIntl), false)],
    ['incidentValidation', resolve(incidentTablesMapping, false)],
  ] as const)('%s renders the same columns and headers', (name, tables) => {
    const legacy = legacyTables[name] as unknown as Snapshot[];

    expect(tables.map(table => snapshotTable(table).columns)).toEqual(
      legacy.map(table => table.columns),
    );
    expect(
      tables.map(table => sortNodes(renderedTree(snapshotTable(table)))),
    ).toEqual(legacy.map(table => sortNodes(renderedTree(table))));
  });

  it.each([
    ['droughtReport', resolve(droughtReportTablesMapping, true)],
    ['incidentValidation', resolve(incidentReportTablesMapping, true)],
  ] as const)('%s report has the same columns and groups', (name, tables) => {
    const legacy = legacyTables[name] as unknown as Snapshot[];
    const normalize = (snapshot: Snapshot) => ({
      ...snapshot,
      columnGroup: sortNodes(snapshot.columnGroup),
    });

    expect(tables.map(table => normalize(snapshotTable(table)))).toEqual(
      legacy.map(normalize),
    );
  });
});
