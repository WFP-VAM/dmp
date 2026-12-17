import {
  GridColDef,
  GridEditInputCell,
  GridPreProcessEditCellProps,
  GridRenderEditCellParams,
} from '@mui/x-data-grid';
import { checkFieldValue, FieldDef, isNumericField } from '@wfp-dmp/interfaces';

/** Numeric bounds of a field, from its constraint or its numeric choices. */
export const getNumericBounds = (
  field: FieldDef,
): { min?: number; max?: number } => {
  const choices = (field.allowedValues ?? []).map(Number);
  if (choices.length > 0 && choices.every(Number.isFinite)) {
    return { min: Math.min(...choices), max: Math.max(...choices) };
  }

  return { min: field.constraint?.min, max: field.constraint?.max };
};

/** True when the value can be saved in the field. Empty values are left to `optional`. */
export const isValidFieldValue = (field: FieldDef, value: unknown): boolean =>
  checkFieldValue(field, value) === undefined;

/**
 * Edit setup of a config table column: the cell stays in edit mode, with an
 * error style, until the value fits the field type, choices and constraint.
 */
export const getFieldEditSetup = (field: FieldDef): Partial<GridColDef> => ({
  preProcessEditCellProps: (params: GridPreProcessEditCellProps) => ({
    ...params.props,
    error: !isValidFieldValue(field, params.props.value),
  }),
  ...(isNumericField(field)
    ? {
        // No debounce: the grid ignores Enter, or a click on Save, while a typed
        // value still waits for its check.
        renderEditCell: (params: GridRenderEditCellParams) => (
          <GridEditInputCell
            {...params}
            debounceMs={0}
            inputProps={getNumericBounds(field)}
          />
        ),
      }
    : {}),
});
