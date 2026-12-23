import { checkFieldValue } from '../checkValue';
import { droughtSpecificFields } from '../forms/drought.config';
import { droughtAnswerFields } from '../forms/drought.submission';
import { floodSpecificFields } from '../forms/flood.config';
import { floodAnswerFields } from '../forms/flood.submission';
import { incidentAnswerFields } from '../forms/incident.submission';
import { validateAnswers } from '../submission';

const { NumTDeath, floodN, RicePrice, threat } = floodSpecificFields;

describe('checkFieldValue', () => {
  it('accepts empty answers on optional fields', () => {
    expect(checkFieldValue(NumTDeath, undefined)).toBeUndefined();
    expect(checkFieldValue(NumTDeath, null)).toBeUndefined();
    expect(checkFieldValue(NumTDeath, '')).toBeUndefined();
  });

  it('checks integers and their minimum', () => {
    expect(checkFieldValue(NumTDeath, '3')).toBeUndefined();
    expect(checkFieldValue(NumTDeath, 3)).toBeUndefined();
    expect(checkFieldValue(NumTDeath, '-1')).toBe('min');
    expect(checkFieldValue(NumTDeath, '1.5')).toBe('type');
    expect(checkFieldValue(NumTDeath, 'abc')).toBe('type');
    expect(checkFieldValue(NumTDeath, true)).toBe('type');
  });

  it('checks choices', () => {
    expect(checkFieldValue(floodN, '10')).toBeUndefined();
    expect(checkFieldValue(floodN, '11')).toBe('choice');
    expect(checkFieldValue(RicePrice, '3')).toBe('choice');
    expect(checkFieldValue(threat, '1 14')).toBeUndefined();
    expect(checkFieldValue(threat, '1 15')).toBe('choice');
  });

  it('accepts the current and earlier electricity choices of the drought form', () => {
    const { Electric, ElecForHeal } = droughtSpecificFields;

    expect(checkFieldValue(Electric, 'អគ្គិសនី_សម្រាប់សាលាដែលខ្វះទឹក')).toBeUndefined();
    expect(
      checkFieldValue(ElecForHeal, 'អគ្គិសនី_សម្រាប់_មន្ទីរពេទ្យ_និងមណ្ឌលសុខភាពដែលខ្វះទឹក'),
    ).toBeUndefined();
    ['1', '2'].forEach((choice) => {
      expect(checkFieldValue(Electric, choice)).toBeUndefined();
      expect(checkFieldValue(ElecForHeal, choice)).toBeUndefined();
    });
    expect(checkFieldValue(Electric, '3')).toBe('choice');
  });
});

describe('validateAnswers', () => {
  const validSubmission = {
    'g1/q_Enum': 'Dara',
    'g1/Date_report': '2026-10-02',
    'g2/Province': '12',
    'g2/District': '1201',
    'g2/Commune': '120101',
    'g2/Date_Dis': '2026-10-01',
    'g2/DisTyp': '1',
    'g3/g4/TNumDeath': '2',
  };

  it('accepts a valid submission', () => {
    expect(validateAnswers(floodAnswerFields, validSubmission)).toEqual([]);
  });

  it('reports missing required answers, bad values and unknown paths', () => {
    expect(
      validateAnswers(floodAnswerFields, {
        ...validSubmission,
        'g1/q_Enum': undefined,
        'g2/Province': '123',
        'g3/g4/TNumDeath': '-2',
        'g99/unknown': '1',
      }),
    ).toEqual([
      'g99/unknown: unknown field',
      'g1/q_Enum: required',
      'g2/Province: length',
      'g3/g4/TNumDeath: min',
    ]);
  });

  it('only checks the answers present in a partial body', () => {
    expect(validateAnswers(floodAnswerFields, { 'g2/flood_n': '2' }, { partial: true })).toEqual(
      [],
    );
    expect(validateAnswers(floodAnswerFields, { 'g2/flood_n': '12' }, { partial: true })).toEqual([
      'g2/flood_n: choice',
    ]);
    expect(validateAnswers(floodAnswerFields, { 'g1/q_Enum': null }, { partial: true })).toEqual([
      'g1/q_Enum: required',
    ]);
  });

  it('requires the reporter name on floods and incidents, not on droughts', () => {
    const partial = { partial: true };

    expect(validateAnswers(droughtAnswerFields, { 'group_ve4vz14/q_Enum': null }, partial)).toEqual(
      [],
    );
    expect(validateAnswers(floodAnswerFields, { 'g1/q_Enum': null }, partial)).toEqual([
      'g1/q_Enum: required',
    ]);
    expect(validateAnswers(incidentAnswerFields, { 'G1/q_Enum': null }, partial)).toEqual([
      'G1/q_Enum: required',
    ]);
  });

  it('rejects a body that is not an object', () => {
    expect(validateAnswers(floodAnswerFields, ['g2/flood_n'])).toEqual(['body must be an object']);
  });
});
