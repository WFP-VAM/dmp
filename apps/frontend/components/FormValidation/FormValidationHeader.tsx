import { PhoneAndroid } from '@mui/icons-material';
import {
  InputAdornment,
  Stack,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers';
import { FloodSpecific, floodSpecificFields } from '@wfp-dmp/interfaces';
import { Dayjs } from 'dayjs';
import { Control, Controller } from 'react-hook-form';
import { FormattedMessage } from 'react-intl';

import { DisasterFilter } from 'components/Filters/DisasterFilter';
import { RegionFilters } from 'components/Filters/RegionFilters';
import { colors } from 'theme/muiTheme';
import { getNumericBounds, isValidFieldValue } from 'utils/fieldInput';

import { DroughtFormType } from './DroughtFormValidation/DroughtFormType';
import { FloodFormType } from './FloodFormValidation/FloodFormType';
import { IncidentFormType } from './IncidentFormValidation/IncidentFormType';

export type BaseFormType = {
  region: {
    province: string[];
    district: string[];
    commune: string[];
    village: string[];
  };
  interviewer: string;
  disTyp: string;
  phone: string;
  reportDate: Dayjs;
  incidentDate: Dayjs;
};

interface FormValidationHeaderProps {
  control: Control<FloodFormType | DroughtFormType | IncidentFormType>;
  isEditMode: boolean;
  isFloodType?: boolean;
}

const FormValidationHeader = ({
  control,
  isEditMode,
  isFloodType = false,
}: FormValidationHeaderProps) => {
  const theme = useTheme();

  return (
    <Stack gap={theme.spacing(2)} ml={2}>
      <Stack direction="row" gap={theme.spacing(4)}>
        <Stack direction="row" gap={theme.spacing(2)} alignItems="center">
          <Typography color={colors.gray2}>
            <FormattedMessage id="validation_search_params.location" />
          </Typography>
          <Controller
            name="region"
            control={control}
            render={({ field: { value, onChange } }) => (
              <RegionFilters
                value={{
                  province: value.province,
                  district: value.district,
                  commune: value.commune,
                  village: value.village,
                }}
                onChange={onChange}
                disableAll={!isEditMode}
                disableMulti
              />
            )}
          />
        </Stack>
        <Stack direction="row" gap={theme.spacing(1)} alignItems="center">
          <Typography maxWidth="5rem" color={colors.gray2}>
            <FormattedMessage id="forms_table.headers.entry_date" />
          </Typography>
          <Controller
            name="reportDate"
            control={control}
            render={({ field: { value, onChange } }) => (
              <DatePicker
                disabled={!isEditMode}
                value={value}
                onChange={onChange}
                sx={{ width: 150, backgroundColor: 'white' }}
                slotProps={{
                  inputAdornment: {
                    position: 'start',
                    sx: {
                      marginRight: '0px',
                    },
                  },
                }}
              />
            )}
          />
        </Stack>
        <Stack direction="row" gap={theme.spacing(1)} alignItems="center">
          <Typography maxWidth="5rem" color={colors.gray2}>
            <FormattedMessage id="forms_table.headers.dis_date" />
          </Typography>
          <Controller
            name="incidentDate"
            control={control}
            render={({ field: { value, onChange } }) => (
              <DatePicker
                disabled={!isEditMode}
                value={value}
                onChange={onChange}
                sx={{ width: 150, backgroundColor: 'white' }}
                slotProps={{
                  inputAdornment: {
                    position: 'start',
                    sx: {
                      marginRight: '0px',
                    },
                  },
                }}
              />
            )}
          />
        </Stack>
      </Stack>
      <Stack
        direction="row"
        gap={theme.spacing(4)}
        justifyContent="space-between"
      >
        <Stack direction="row" gap={theme.spacing(5)}>
          <Controller
            name="disTyp"
            control={control}
            render={({ field: { value, onChange } }) => (
              // Keep disabled to avoid changing the value
              <DisasterFilter value={[value]} onChange={onChange} disabled />
            )}
          />
          {isFloodType && (
            <Stack direction="row" gap={theme.spacing(1)} alignItems="center">
              <Typography width="5rem" color={colors.gray2}>
                <FormattedMessage id="table.FLOOD.floodN" />
              </Typography>
              <Controller
                name="specific"
                control={control as Control<FloodFormType>}
                render={({ field: { value, onChange } }) => (
                  <TextField
                    disabled={!isEditMode}
                    type="number"
                    value={value.floodN}
                    sx={{ width: 75, backgroundColor: 'white' }}
                    inputProps={getNumericBounds(floodSpecificFields.floodN)}
                    onChange={event => {
                      if (
                        !isValidFieldValue(
                          floodSpecificFields.floodN,
                          event.target.value,
                        )
                      ) {
                        return;
                      }
                      onChange({
                        ...value,
                        [FloodSpecific.floodN]: event.target.value,
                      });
                    }}
                  />
                )}
              />
            </Stack>
          )}
          <Stack direction="row" gap={theme.spacing(1)} alignItems="center">
            <Typography width="5rem" color={colors.gray2}>
              <FormattedMessage id="forms_table.headers.entry_name" />
            </Typography>
            <Controller
              name="interviewer"
              control={control}
              render={({ field: { value, onChange } }) => (
                <TextField
                  disabled={!isEditMode}
                  value={value}
                  onChange={onChange}
                  sx={{ width: 200, backgroundColor: 'white' }}
                />
              )}
            />
          </Stack>
          <Stack direction="row" gap={theme.spacing(1)} alignItems="center">
            <Typography width="5rem" color={colors.gray2}>
              <FormattedMessage id="forms_table.headers.phone" />
            </Typography>
            <Controller
              name="phone"
              control={control}
              render={({ field: { value, onChange } }) => (
                <TextField
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PhoneAndroid />
                      </InputAdornment>
                    ),
                  }}
                  disabled={!isEditMode}
                  type="tel"
                  value={value}
                  onChange={onChange}
                  sx={{ width: 200, backgroundColor: 'white' }}
                />
              )}
            />
          </Stack>
        </Stack>
      </Stack>
    </Stack>
  );
};

export default FormValidationHeader;
