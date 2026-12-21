/* eslint-disable max-lines */
import { Stack, useTheme } from '@mui/material';
import {
  DisasterType,
  DROUGHT,
  DroughtDto,
  droughtSpecificKeys,
  koboKeys,
} from '@wfp-dmp/interfaces';
import dayjs from 'dayjs';
import { isEmpty, pick } from 'lodash';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { usePatchForm } from 'services/api/kobo/usePatchForm';
import { formatChangesToRaw } from 'utils/formatFormToRaw';
import {
  formatDroughtFields,
  formatVillageValues,
} from 'utils/formatRawToForm';
import { reloadPage } from 'utils/reloadPage';

import { useShowFormUpdateError } from '../FormUpdateError';
import FormValidationFooter from '../FormValidationFooter';
import FormValidationHeader from '../FormValidationHeader';
import { DroughtFormType } from './DroughtFormType';
import { DroughtTables } from './DroughtTables';

const toFormValues = (validationForm: DroughtDto): DroughtFormType => {
  const formattedForm = formatDroughtFields(validationForm);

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
      Object.keys(droughtSpecificKeys) as (keyof typeof droughtSpecificKeys)[],
    ),
  };
};

export const DroughtFormValidation = ({
  validationForm,
}: {
  validationForm: DroughtDto;
}): JSX.Element => {
  const theme = useTheme();
  const router = useRouter();
  const showFormUpdateError = useShowFormUpdateError();
  const { disaster: disasterType, formId: id } = router.query;

  // Kept as loaded: a refetch updates `validationForm` but not the values being
  // edited, and answers that only changed on the server must not be sent back.
  const [initialValues] = useState(() => toFormValues(validationForm));
  const { control, handleSubmit, reset } = useForm<DroughtFormType>({
    defaultValues: initialValues,
  });

  const { trigger, isMutating } = usePatchForm(
    disasterType as DisasterType,
    id as string,
  );

  const [isEditMode, setIsEditMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [shouldReset, setShouldReset] = useState(false);

  useEffect(() => {
    if (shouldReset) {
      reset();
      setShouldReset(false);
    }
  }, [shouldReset, reset]);

  const onSubmit = async (data: DroughtFormType) => {
    if (!isEditMode) {
      return;
    }

    setIsSaving(true);
    try {
      const changes = formatChangesToRaw(
        initialValues,
        data,
        koboKeys[DROUGHT],
        droughtSpecificKeys,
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
        />
        <Controller
          name="specific"
          control={control}
          render={({ field: { value, onChange } }) => (
            <DroughtTables
              value={value}
              onChange={onChange}
              isEditMode={isEditMode}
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
