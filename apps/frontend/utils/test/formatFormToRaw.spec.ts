import {
  FLOOD,
  floodAnswerFields,
  floodSpecificKeys,
  INCIDENT,
  incidentSpecificKeys,
  koboKeys,
  validateAnswers,
} from '@wfp-dmp/interfaces';
import dayjs from 'dayjs';

import { FloodFormType } from 'components/FormValidation/FloodFormValidation/FloodFormType';
import { IncidentFormType } from 'components/FormValidation/IncidentFormValidation/IncidentFormType';
import { formatChangesToRaw, formatFormToRaw } from 'utils/formatFormToRaw';

describe('formatFormToRaw', () => {
  it('stringifies numeric DataGrid values and omits unmapped keys', () => {
    const formValues = {
      region: {
        province: ['01'],
        district: ['0102'],
        commune: ['010203'],
        village: ['01020301', '01020302'],
      },
      interviewer: 'tester',
      disTyp: '1',
      phone: '012',
      reportDate: dayjs('2024-01-02'),
      incidentDate: dayjs('2024-01-01'),
      specific: {
        NumFamAff: 50,
        floodN: '3',
        FarmAff: 31,
      },
    } as unknown as FloodFormType;

    const raw = formatFormToRaw(formValues, koboKeys[FLOOD], floodSpecificKeys);

    expect(raw['g3/g3_1/g3_2/NumFamAff']).toBe('50');
    expect(raw['g2/flood_n']).toBe('3');
    expect(raw['g2/village']).toBe('01020301 01020302');
    expect(raw['g11/Crop/FarmAff']).toBe('31');
    expect(raw).not.toHaveProperty('g11/g11_1/FarmAff');
    expect(raw).not.toHaveProperty('undefined');
  });

  it('writes incident factory fields to current Kobo xpaths', () => {
    const incidentValues = {
      region: {
        province: ['05'],
        district: ['0503'],
        commune: ['050303'],
        village: 'village',
      },
      interviewer: 'tester',
      disTyp: '11',
      phone: '012',
      reportDate: dayjs('2024-01-02'),
      incidentDate: dayjs('2024-01-01'),
      specific: {
        FactoryAff: 7,
        FactoryDam: 4,
      },
    } as unknown as IncidentFormType;

    const raw = formatFormToRaw(
      incidentValues,
      koboKeys[INCIDENT],
      incidentSpecificKeys,
    );

    expect(raw['group_pk03i04/group_az7bv13/FactoryAff']).toBe('7');
    expect(raw['group_pk03i04/group_az7bv13/FactoryDam']).toBe('4');
    expect(raw).not.toHaveProperty('group_gh6ag70/group_az7bv13/FactoryAff');
  });

  it('writes null when no villages are selected', () => {
    const formValues = {
      region: {
        province: ['01'],
        district: ['0102'],
        commune: ['010203'],
        village: [],
      },
      interviewer: 'tester',
      disTyp: '1',
      phone: '012',
      reportDate: dayjs('2024-01-02'),
      incidentDate: dayjs('2024-01-01'),
      specific: {},
    } as unknown as FloodFormType;

    const raw = formatFormToRaw(formValues, koboKeys[FLOOD], floodSpecificKeys);

    expect(raw['g2/village']).toBeNull();
  });
});

describe('formatChangesToRaw', () => {
  const initial = {
    region: {
      province: ['01'],
      district: ['0102'],
      commune: ['010203'],
      village: ['01020301'],
    },
    interviewer: 'tester',
    disTyp: '1',
    phone: undefined,
    reportDate: dayjs('2024-01-02'),
    incidentDate: dayjs('2024-01-01'),
    // Saved before the form config, which now rejects both values.
    specific: { floodN: '12', NumTDeath: '-1', NumFamAff: '50' },
  } as unknown as FloodFormType;

  const getChanges = (changes: Record<string, unknown>) =>
    formatChangesToRaw(
      initial,
      { ...initial, ...changes } as FloodFormType,
      koboKeys[FLOOD],
      floodSpecificKeys,
    );
  const validate = (body: unknown) =>
    validateAnswers(floodAnswerFields, body, { partial: true });

  it('is empty when nothing changed', () => {
    expect(
      getChanges({
        phone: '',
        reportDate: dayjs('2024-01-02'),
        specific: { ...initial.specific, NumFamAff: 50 },
      }),
    ).toEqual({});
  });

  it('leaves untouched values the config rejects out of the request', () => {
    const changes = getChanges({
      specific: { ...initial.specific, NumFamAff: 60 },
    });

    expect(changes).toEqual({ 'g3/g3_1/g3_2/NumFamAff': '60' });
    expect(validate(changes)).toEqual([]);
  });

  it('sends a cleared or incomplete date as empty, which is rejected', () => {
    const changes = getChanges({
      reportDate: null,
      incidentDate: dayjs('not a date'),
    });

    expect(changes).toEqual({ 'g1/Date_report': null, 'g2/Date_Dis': null });
    expect(validate(changes)).toEqual([
      'g1/Date_report: required',
      'g2/Date_Dis: required',
    ]);
  });

  it('still rejects a new bad value and a cleared required field', () => {
    const changes = getChanges({
      interviewer: '',
      specific: { ...initial.specific, floodN: '11' },
    });

    expect(changes).toEqual({ 'g1/q_Enum': null, 'g2/flood_n': '11' });
    expect(validate(changes)).toEqual([
      'g1/q_Enum: required',
      'g2/flood_n: choice',
    ]);
  });
});
