import { CommuneLevelReportTable } from 'components/DisasterTable/CommuneLevelReportTable';
import { incidentReportTablesMapping } from 'components/Report/IncidentReport/incidentReportTablesMapping';
import ReportTablesWrapper from 'components/ReportTablesWrapper';

export const CommuneLevelIncidentReport = ({
  report,
}: {
  report: Record<string, string | number | undefined>[];
}) => {
  return (
    <ReportTablesWrapper>
      {incidentReportTablesMapping.map(
        ({ columns, columnGroup, groupParams }, index) => (
          <CommuneLevelReportTable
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
