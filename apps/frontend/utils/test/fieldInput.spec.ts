import { GridPreProcessEditCellProps } from '@mui/x-data-grid';
import { floodSpecificFields } from '@wfp-dmp/interfaces';

import {
  getFieldEditSetup,
  getNumericBounds,
  isValidFieldValue,
} from '../fieldInput';

const { NumTDeath, floodN, other } = floodSpecificFields;

const preProcess = (value: unknown) =>
  getFieldEditSetup(NumTDeath).preProcessEditCellProps?.({
    props: { value },
  } as GridPreProcessEditCellProps);

describe('fieldInput', () => {
  it('reads numeric bounds from the constraint or the choices', () => {
    expect(getNumericBounds(NumTDeath)).toEqual({ min: 0, max: undefined });
    expect(getNumericBounds(floodN)).toEqual({ min: 1, max: 10 });
    expect(getNumericBounds(other)).toEqual({ min: undefined, max: undefined });
  });

  it('validates values against the config', () => {
    expect(isValidFieldValue(NumTDeath, '4')).toBe(true);
    expect(isValidFieldValue(NumTDeath, '')).toBe(true);
    expect(isValidFieldValue(NumTDeath, '-1')).toBe(false);
    expect(isValidFieldValue(floodN, '11')).toBe(false);
  });

  it('flags invalid edits in table cells', () => {
    expect(preProcess('-1')).toEqual({ value: '-1', error: true });
    expect(preProcess('3')).toEqual({ value: '3', error: false });
  });
});
