import { GridColDef } from '@mui/x-data-grid';
import React from 'react';

import { ReportRow, sumReportRows } from 'utils/sumReportRows';
import {
  addCommuneLevelReportLocationColumns,
  AddProvinceLevelReportLocationColumnsParams,
} from 'utils/tableFormatting';

import { createCustomComparator } from './CustomCommuneSort';
import { DisasterTable, DisasterTableProps } from './DisasterTable';

interface IProps {
  locationParams: AddProvinceLevelReportLocationColumnsParams;
  disasterTableParams: Pick<
    DisasterTableProps,
    'data' | 'variant' | 'isFirstTable'
  >;
}

export const CommuneLevelReportTable = ({
  locationParams,
  disasterTableParams,
}: IProps): JSX.Element => {
  const { data } = disasterTableParams;

  const summedData = React.useMemo(() => {
    // Create a map to group data by district
    const districtMap = new Map<string, typeof data>();
    data.forEach(x => {
      const key = String(x.district);
      const val = districtMap.get(key) ?? [];
      districtMap.set(key, [...val, x]);
    });

    // Group data by commune within each district and sum the values
    const groupedByCommune = Array.from(districtMap.values());
    const districtsSummed = groupedByCommune.map(arr => {
      const acc: ReportRow = { ...sumReportRows(arr), commune: undefined };

      return [acc, ...arr];
    });

    // Create a map to group summed districts by province
    const provinceMap = new Map<string, typeof districtsSummed>();
    districtsSummed.forEach(x => {
      const key = String(x[0].province);
      const val = provinceMap.get(key) ?? [];
      provinceMap.set(key, [...val, x]);
    });
    const groupedByDistrict = Array.from(provinceMap.values());
    const provincesSummed = groupedByDistrict.map(arr => {
      // The first row of each district is the sum of its communes
      const acc: ReportRow = {
        ...sumReportRows(arr.map(([districtRow]) => districtRow)),
        district: undefined,
      };

      return [acc, ...arr];
    });

    return provincesSummed.flat().flat();
  }, [data]);

  // Add custom comparator to relevant columns
  const columnsWithComparator = locationParams.columns.map(col => {
    if (col.type === 'number') {
      return {
        ...col,
        sortComparator: createCustomComparator(summedData),
      };
    }

    return col;
  });

  const res = addCommuneLevelReportLocationColumns({
    columns: columnsWithComparator as GridColDef[],
    columnGroup: locationParams.columnGroup,
    groupParams: locationParams.groupParams,
  });

  return (
    <DisasterTable
      columns={res.columns}
      columnGroup={res.columnGroup}
      data={summedData}
      isEditable={false}
      getRowId={(row: {
        commune?: string;
        district?: string;
        province: string;
      }) => `${row.commune ?? row.district ?? row.province}`}
      getRowClassName={params => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        const { district, commune } = params.row;
        // eslint-disable-next-line @typescript-eslint/strict-boolean-expressions
        if (!district && !commune) {
          return 'highlight-1';
          // eslint-disable-next-line @typescript-eslint/strict-boolean-expressions
        } else if (district && !commune) {
          return 'highlight-2';
        }

        return '';
      }}
      columnHeaderHeight="large"
      variant={disasterTableParams.variant}
      isFirstTable={disasterTableParams.isFirstTable}
      // Filter out the rows that have been aggregated already.
      // We check if the commune and district are undefined to only keep the province rows.
      aggregateRowFilter={(row: { commune?: string; district?: string }) =>
        row.commune === undefined && row.district === undefined
      }
    />
  );
};
