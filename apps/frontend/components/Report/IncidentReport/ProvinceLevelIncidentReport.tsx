import { ProvinceLevelReportTable } from 'components/DisasterTable/ProvinceLevelReportTable';
import { incidentReportTablesMapping } from 'components/Report/IncidentReport/incidentReportTablesMapping';
import ReportTablesWrapper from 'components/ReportTablesWrapper';

export const ProvinceLevelIncidentReport = ({
  report,
}: {
  report: Record<string, string | number | undefined>[];
}) => {
  return (
    <ReportTablesWrapper>
      {incidentReportTablesMapping.map(
        ({ columns, columnGroup, groupParams }, index) => (
          <ProvinceLevelReportTable
            locationParams={{
              columns: columns(true),
              columnGroup,
              groupParams,
            }}
            disasterTableParams={{
              data: report,
              variant: 'open',
              isFirstTable: index === 0,
            }}
            key={index}
          />
        ),
      )}
    </ReportTablesWrapper>
  );
};
