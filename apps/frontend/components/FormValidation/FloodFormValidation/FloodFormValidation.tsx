import { Stack, useTheme } from '@mui/material';
import {
  DisasterType,
  FLOOD,
  FloodDto,
  floodSpecificKeys,
  koboKeys,
} from '@wfp-dmp/interfaces';
import dayjs from 'dayjs';
import { isEmpty, pick } from 'lodash';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { usePatchForm } from 'services/api/kobo/usePatchForm';
import { formatChangesToRaw } from 'utils/formatFormToRaw';
import { formatFloodFields, formatVillageValues } from 'utils/formatRawToForm';
import { reloadPage } from 'utils/reloadPage';

import { useShowFormUpdateError } from '../FormUpdateError';
import FormValidationFooter from '../FormValidationFooter';
import FormValidationHeader from '../FormValidationHeader';
import { FloodCheckBoxes } from './FloodCheckBoxes';
import { FloodFormType } from './FloodFormType';
import { FloodTables } from './FloodTables';

const toFormValues = (validationForm: FloodDto): FloodFormType => {
  const formattedForm = formatFloodFields(validationForm);

  return {
    region: {
      province: [formattedForm.province],
      district: [formattedForm.district],
      commune: [formattedForm.commune],
      village: formatVillageValues(formattedForm.village),
    },
    interviewer: formattedForm.entryName ?? '',
    disTyp: formattedForm.disTyp,
    phone: formattedForm.phone ?? '',
    reportDate: dayjs(formattedForm.entryDate, 'YYYY-MM-DD'),
    incidentDate: dayjs(formattedForm.disasterDate, 'YYYY-MM-DD'),
    specific: pick(
      formattedForm,
      Object.keys(floodSpecificKeys) as (keyof typeof floodSpecificKeys)[],
    ),
  };
};

export const FloodFormValidation = ({
  validationForm,
}: {
  validationForm: FloodDto;
}): JSX.Element => {
  const theme = useTheme();
  const router = useRouter();
  const showFormUpdateError = useShowFormUpdateError();
  const { disaster: disasterType, formId: id } = router.query;

  // Kept as loaded: a refetch updates `validationForm` but not the values being
  // edited, and answers that only changed on the server must not be sent back.
  const [initialValues] = useState(() => toFormValues(validationForm));
  const { control, handleSubmit, reset } = useForm<FloodFormType>({
    defaultValues: initialValues,
  });

  const { trigger, isMutating } = usePatchForm(
    disasterType as DisasterType,
    id as string,
  );

  const [isEditMode, setIsEditMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  // We set this state to avoid race condition between a field update and the reset coming from react hook form
  const [shouldReset, setShouldReset] = useState(false);

  useEffect(() => {
    if (shouldReset) {
      reset();
      setShouldReset(false);
    }
  }, [shouldReset, reset]);

  const onSubmit = async (data: FloodFormType) => {
    if (!isEditMode) {
      return;
    }

    setIsSaving(true);
    try {
      const changes = formatChangesToRaw(
        initialValues,
        data,
        koboKeys[FLOOD],
        floodSpecificKeys,
      );
      if (isEmpty(changes)) {
        setIsEditMode(false);
        setIsSaving(false);

        return;
      }

      const status = await trigger(changes);
      if (status === 201) {
        setIsEditMode(false);
        // Reload current page to refresh form data and prevent navigation issues
        reloadPage(router);

        return;
      }
    } catch (error) {
      setShouldReset(true);
      showFormUpdateError(error);
    }
    setIsSaving(false);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack gap={theme.spacing(6)}>
        <FormValidationHeader
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-explicit-any
          control={control as any}
          isEditMode={isEditMode}
          isFloodType
        />
        <Controller
          name="specific"
          control={control}
          render={({ field: { value, onChange } }) => (
            <FloodTables
              value={value}
              onChange={onChange}
              isEditMode={isEditMode}
            />
          )}
        />
        <Controller
          name="specific"
          control={control}
          render={({ field: { value, onChange } }) => (
            <FloodCheckBoxes
              onChange={onChange}
              value={value}
              isEditable={isEditMode}
            />
          )}
        />
        <FormValidationFooter
          isEditMode={isEditMode}
          isFormMutating={isSaving || isMutating}
          setIsEditMode={setIsEditMode}
          status={validationForm._validation_status.uid}
        />
      </Stack>
    </form>
  );
};
