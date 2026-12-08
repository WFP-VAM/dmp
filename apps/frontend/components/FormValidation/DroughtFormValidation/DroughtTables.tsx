import { droughtSpecificKeys } from '@wfp-dmp/interfaces';
import { useIntl } from 'react-intl';

import { DisasterTable } from 'components/DisasterTable/DisasterTable';
import ReportTablesWrapper from 'components/ReportTablesWrapper';
import { wrapGroupAsTitle } from 'utils/tableFormatting';

import { getDroughtTablesMapping } from './droughtTablesMapping';

export type DroughtSpecificType = Record<
  keyof typeof droughtSpecificKeys,
  string | undefined
>;

interface IProps {
  value: DroughtSpecificType;
  onChange: (event: DroughtSpecificType) => void;
  isEditMode: boolean;
}

export const DroughtTables = ({
  value,
  onChange,
  isEditMode,
}: IProps): JSX.Element => {
  const intl = useIntl();

  return (
    <ReportTablesWrapper>
      {getDroughtTablesMapping(intl).map(
        ({ columns: getColumns, columnGroup, groupParams }, index) => {
          const columns = getColumns(false);

          return (
            <DisasterTable
              columns={columns}
              columnGroup={wrapGroupAsTitle({
                columns,
                columnGroup,
                groupParams,
              })}
              variant="open"
              data={[{ id: 1, ...value }]}
              onChange={onChange}
              isEditable={isEditMode}
              key={index}
            />
          );
        },
      )}
    </ReportTablesWrapper>
  );
};
