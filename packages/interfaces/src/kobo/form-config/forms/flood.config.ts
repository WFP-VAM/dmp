/* eslint-disable max-lines */
import { FLOOD } from '../../constants';
import { createFieldBuilders, field, toFieldRecord } from '../fieldBuilders';
import { FormConfig } from '../types';

const { count, group, section } = createFieldBuilders(FLOOD);

/**
 * Every flood-specific field, in table column order. `mapping/flood.ts`, the
 * report sums and the flood validation and report tables are derived from it.
 */
const floodFieldList = [
  ...section('header', [
    field({
      key: 'floodN',
      koboPath: 'g2/flood_n',
      // A choice list in the Kobo form, not a number question.
      type: 'select_one',
      optional: true,
      visibility: ['table'],
      section: '',
      labelKey: 'table.FLOOD.floodN',
      // Identifies the flood event, never summed.
      aggregate: 'none',
      allowedValues: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
    }),
  ]),
  ...section('affected', [
    count('NumVillAff', 'g3/g3_1/NumVillAff', { label: 'villagesAffected', summary: true }),
    ...group('totalAffected', [
      count('NumPeoAff', 'g3/g3_1/g3_2/NumPeoAff', {
        label: 'totalPeople',
        summary: true,
        emphasis: true,
      }),
      count('NumFamAff', 'g3/g3_1/g3_2/NumFamAff', { label: 'families', summary: true }),
      count('NumFeAff', 'g3/g3_1/g3_2/NumFeAff', { label: 'women', summary: true }),
    ]),
    ...group('deathToll', [
      count('NumTDeath', 'g3/g4/TNumDeath', { label: 'totalDead', summary: true, emphasis: true }),
      count('NumMeDeath', 'g3/g4/NumMeDeath', { label: 'men' }),
      count('NumFeDeath', 'g3/g4/NumFeDeath', { label: 'women' }),
      count('NumKidDeath', 'g3/g4/NumKidDeath', { label: 'children' }),
      count('NumOldDeath', 'g3/g4/NumOldDeath', { label: 'elderly' }),
      count('NumDisDeath', 'g3/g4/NumDisDeath', { label: 'disabled' }),
    ]),
    ...group('missing', [
      count('NumTMissing', 'g3/g5/NumTMising', { emphasis: true }),
      count('NumMeMissing', 'g3/g5/NumMeMising', { label: 'men' }),
      count('NumFeMissing', 'g3/g5/NumFeMising', { label: 'women' }),
      count('NumKidMissing', 'g3/g5/NumKidMising', { label: 'children' }),
      count('NumOldMissing', 'g3/g5/NumOldMising', { label: 'elderly' }),
      count('NumDisMissing', 'g3/g5/NumDisMising', { label: 'disabled' }),
    ]),
    ...group('injured', [
      count('NumTInjure', 'g3/g6/NumTInjure', { emphasis: true }),
      count('NumMeInjure', 'g3/g6/NumMeInjure', { label: 'men' }),
      count('NumFeInjure', 'g3/g6/NumFeInjure', { label: 'women' }),
      count('NumKidInjure', 'g3/g6/NumKidInjure', { label: 'children' }),
      count('NumOldInjure', 'g3/g6/NumOldInjure', { label: 'elderly' }),
      count('NumDisInjure', 'g3/g6/NumDisInjure', { label: 'disabled' }),
    ]),
  ]),
  ...section('displaced', [
    ...group('evacuated', [
      count('NumFamEva', 'g3/g7/NumFamEva', { label: 'families', summary: true }),
      count('NumPeoEva', 'g3/g7/NumPeoEva', { label: 'people', summary: true }),
      count('NumMeEva', 'g3/g7/NumMeEva', { label: 'men' }),
      count('NumFeEva', 'g3/g7/NumFeEva', { label: 'women', summary: true }),
      count('NumKidEva', 'g3/g7/NumKidEva', { label: 'children' }),
      count('NumOldEva', 'g3/g7/NumOldEva', { label: 'elderly' }),
      count('NumDisEva', 'g3/g7/NumDisEva', { label: 'disabled' }),
    ]),
    ...group('relocated', [
      count('NumFamRe', 'g3/g8/NumFamRe', { label: 'families' }),
      count('NumPeoRe', 'g3/g8/NumPeoRe', { label: 'people' }),
      count('NumMeRe', 'g3/g8/NumMeRe', { label: 'men' }),
      count('NumFeRe', 'g3/g8/NumFeRe', { label: 'women' }),
      count('NumKidRe', 'g3/g8/NumKidRe', { label: 'children' }),
      count('NumOldRe', 'g3/g8/NumOldRe', { label: 'elderly' }),
      count('NumDisRe', 'g3/g8/NumDisRe', { label: 'disabled' }),
    ]),
    ...group('safeLocation', [
      count('NumSafePla', 'g3/g9/NumSafePla'),
      count('NumPeoSEC', 'g3/g9/NumPeoSEC', { width: 120 }),
    ]),
  ]),
  ...section('housesSocial', [
    ...group('house', [
      count('NumHouAff', 'g10/g10_1/NumHouAff', { label: 'affected', summary: true }),
      count('NumHouDam', 'g10/g10_1/NumHouDam', { label: 'damaged' }),
    ]),
    ...group('school', [
      count('NumSchoAff', 'g10/g10_2/NumSchoAff', { label: 'affected', summary: true }),
      count('NumSchoDam', 'g10/g10_2/NumSchoDam', { label: 'damaged' }),
    ]),
    ...group('hospital', [
      count('NumAffHeal', 'g10/g10_3/NumAffHeal', { label: 'affected' }),
      count('NumDamHeal', 'g10/g10_3/NumDamHeal', { label: 'damaged' }),
    ]),
    ...group('pagoda', [
      count('NumPagoAff', 'g10/g10_4/NumPagoAff', { label: 'affected' }),
      count('NumPagoDam', 'g10/g10_4/NumPagoDam', { label: 'damaged' }),
    ]),
    ...group('publicAdmin', [
      count('NumBuilAff', 'g10/g10_5/NumBuilAff', { label: 'affected', width: 88 }),
      count('NumBuilDam', 'g10/g10_5/NumBuilDam', { label: 'damaged', width: 88 }),
    ]),
    ...group('shop', [
      count('NumShopAff', 'g10/g10_6/NumShopAff', { label: 'affected' }),
      count('NumShopDam', 'g10/g10_6/NumShopDam', { label: 'damaged' }),
    ]),
    ...group('warehouse', [
      count('NumWareHAff', 'g10/g10_7/NumWareHAff', { label: 'affected' }),
      count('NumWareHDam', 'g10/g10_7/NumWareHDam', { label: 'damaged' }),
    ]),
    ...group('workshop', [
      count('NumCraftAff', 'g10/g10_8/NumCraftAff', { label: 'affected' }),
      count('NumCraftDam', 'g10/g10_8/NumCraftDam', { label: 'damaged' }),
    ]),
  ]),
  ...section('agriculture', [
    ...group('families', [
      count('ToNamAgriAff', 'g11/ToNamAgriAff', { width: 88 }),
      count('NumFarmCroAff', 'g11/NumFarmCroAff', { width: 104 }),
      count('NumFarmPaddyAff', 'g11/NumFarmPaddyAff', { width: 88 }),
    ]),
    ...group('plantation', [
      count('FarmAff', 'g11/Crop/FarmAff', { label: 'affected', width: 88 }),
      count('FarmDam', 'g11/Crop/FarmDam', { label: 'damaged', width: 88 }),
    ]),
    ...group('seedling', [
      count('SamNabAff', 'g11/g11_2/SamNabAff', { label: 'affected', summary: true }),
      count('SamNabDam', 'g11/g11_2/SamNabDam', { label: 'damaged', summary: true }),
    ]),
    ...group('transplanting', [
      count('PaddyAff', 'g11/g11_3/PaddyAff', { label: 'affected', summary: true }),
      count('PaddyDam', 'g11/g11_3/PaddyDam', { label: 'damaged', summary: true }),
    ]),
    ...group('cow', [
      count('CowEva', 'g11/g11_4/CowEva', { label: 'evacuated' }),
      count('CowDeath', 'g11/g11_4/CowDeath', { label: 'dead' }),
      count('CowMissing', 'g11/g11_4/CowMissing', { label: 'missing' }),
    ]),
    ...group('pig', [
      count('PigEva', 'g11/g11_5/PigEva', { label: 'evacuated' }),
      count('PigDeath', 'g11/g11_5/PigDeath', { label: 'dead' }),
      count('PigMissing', 'g11/g11_5/PigMissing', { label: 'missing' }),
    ]),
    ...group('bird', [
      count('BirdEva', 'g11/g11_6/BirdEva', { label: 'evacuated' }),
      count('BirdDeath', 'g11/g11_6/BirdDeath', { label: 'dead' }),
      count('BirdMissing', 'g11/g11_6/BirdMissing', { label: 'missing' }),
    ]),
  ]),
  ...section('infrastructure', [
    ...group('rubberRoad', [
      count('RubberRoAff', 'g12/g12_1/RubberRoAff', { label: 'affected', summary: true }),
      count('RubberRoDam', 'g12/g12_1/RubberRoDam', { label: 'damaged' }),
    ]),
    ...group('concretRoad', [
      count('ConcretAff', 'g12/g12_2/ConcretAff', { label: 'affected', summary: true }),
      count('ConcretDam', 'g12/g12_2/ConcretDam', { label: 'damaged' }),
    ]),
    ...group('ruralRoad', [
      count('RuralRoAff', 'g12/g12_3/RuralRoAff', { label: 'affected', summary: true }),
      count('RuralRoDam', 'g12/g12_3/RuralRoDam', { label: 'damaged' }),
    ]),
    ...group('bridge', [
      count('BridgeAff', 'g12/g12_4/BridgeAff', { label: 'affected', summary: true }),
      count('BridgeDam', 'g12/g12_4/BridgeDam', { label: 'damaged' }),
    ]),
    ...group('woodenBridge', [
      count('BeleBridAff', 'g12/g12_5/BeleBridAff', { label: 'affected' }),
      count('BeleBridDam', 'g12/g12_5/BeleBridDam', { label: 'damaged' }),
    ]),
    ...group('drainage', [
      count('DrainageAff', 'g12/g12_6/DrainageAff', { label: 'affected' }),
      count('DrainageDam', 'g12/g12_6/DrainageDam', { label: 'damaged' }),
    ]),
  ]),
  ...section('irrigation', [
    ...group('dam', [
      count('DamAff', 'g13/g13_1/DamAff', { label: 'affected' }),
      count('DamDamaged', 'g13/g13_1/DamDamaged', { label: 'damaged' }),
    ]),
    ...group('waterGate', [
      count('WatGateAff', 'g13/g13_2/WatGateAff', { label: 'affected' }),
      count('WatGateDam', 'g13/g13_2/WatGateDam', { label: 'damaged' }),
    ]),
    ...group('PumpWell', [
      count('PlumWelAff', 'g13/g13_3/PlumWelAff', { label: 'affected' }),
      count('PlumWelDam', 'g13/g13_3/PlumWelDam', { label: 'damaged' }),
    ]),
    ...group('digWell', [
      count('DigWellAff', 'g13/g13_4/DigWellAff', { label: 'affected', width: 88 }),
      count('DigWellDam', 'g13/g13_4/DigWellDam', { label: 'damaged', width: 88 }),
    ]),
    ...group('pond', [
      count('PondAff', 'g13/g13_5/PondAff', { label: 'affected' }),
      count('PondDam', 'g13/g13_5/PondDam', { label: 'damaged' }),
    ]),
    ...group('latrine', [
      count('LatrineAff', 'g13/g13_6/LatrineAff', { label: 'affected' }),
      count('LatrineDam', 'g13/g13_6/LatrineDam', { label: 'damaged' }),
    ]),
    ...group('riverBank', [
      count('RiverBreak', 'g13/g13_7/RiverBreak'),
      count('RiverBreakLo', 'g13/g13_7/RiverBreakLo'),
    ]),
  ]),
  ...section('shelterNeeds', [
    ...group('shelterTent', [
      count('NumFamTent', 'g14/g14_1/NumFamTent', { label: 'families', width: 150 }),
      count('NumPeoTent', 'g14/g14_1/NumPeoTent', { label: 'people', width: 150 }),
    ]),
    ...group('shelterBuilding', [
      count('NumFamBuil', 'g14/g14_2/NumFamBuil', { label: 'families', width: 150 }),
      count('NumPeoBuil', 'g14/g14_2/NumPeoBuil', { label: 'people', width: 150 }),
    ]),
    ...group('shelterRelatives', [
      count('NumFamRela', 'g14/g14_3/NumFamRela', { label: 'families', width: 150 }),
      count('NumPeoRela', 'g14/g14_3/NumPeoRela', { label: 'people', width: 150 }),
    ]),
  ]),
  ...section('educationNeeds', [
    ...group('schoolStop', [
      count('NumTemSch', 'g15/g15_1/NumTemSch', { label: 'schools', width: 150 }),
      count('StuAcTemSch', 'g15/g15_1/StuAcTemSch', { label: 'students', width: 150 }),
    ]),
    ...group('schoolNeeded', [
      count('SchUseSafe', 'g15/g15_2/SchUseSafe', { label: 'schools', width: 150 }),
      count('NumStu', 'g15/g15_2/NumStu', { label: 'students', width: 150 }),
    ]),
    ...group('schoolShelter', [
      count('NumSchStop', 'g15/g15_3/NumSchStop', { label: 'schools', width: 150 }),
      count('NumStuNoCla', 'g15/g15_3/NumStuNoCla', { label: 'students', width: 150 }),
    ]),
  ]),
  ...section('waterNeeds', [
    ...group('noWater', [
      count('NumFamNoWa', 'g16_1/g16_1_001/NumFamNoWa', { label: 'families', width: 200 }),
      count('NumPeoNoWa', 'g16_1/g16_1_001/NumPeoNoWa', { label: 'people', width: 200 }),
    ]),
    count('TimeAceWa', 'g16_1/g16_1_001/TimeAceWa', { width: 216 }),
    count('NuFamNoWaEq', 'g16_1/g16_1_001/NuFamNoWaEq', { width: 216 }),
    count('NuFamNoLat', 'g16_1/g16_1_001/NuFamNoLat', { width: 216 }),
  ]),
  ...section('healthNeeds', [
    count('NonActingH', 'g17/g17_1/NonActingH', { width: 200 }),
    count('PeoCanAceH', 'g17/g17_1/PeoCanAceH', { width: 200 }),
    count('NumDoctor', 'g17/g17_1/NumDoctor', { width: 200 }),
    count('NumNurse', 'g17/g17_1/NumNurse', { width: 200 }),
    count('NumStaff', 'g17/g17_1/NumStaff', { width: 200 }),
  ]),
  ...section('foodNeeds', [
    ...group('foodPeople', [
      count('NumFamNoFod', 'g18/g18_1/NumFamNoFod', { width: 200 }),
      count('NumPeoNoFod', 'g18/g18_1/NumPeoNoFod', { label: 'people', width: 200 }),
    ]),
    count('FamNoFod7d', 'g18/FamNoFod7d', { width: 200 }),
    ...group('foodMarket', [
      count('NumActShop', 'g18/g18_2/NumActShop', { width: 200 }),
      count('NumNoActShop', 'g18/g18_2/NumNoActShop', { width: 200 }),
    ]),
    field({
      key: 'RicePrice',
      koboPath: 'g18/RicePrice',
      type: 'select_one',
      optional: true,
      visibility: ['table', 'report'],
      section: '',
      labelKey: 'table.FLOOD.column.RicePrice',
      display: { width: 200 },
      allowedValues: ['1', '2'],
      choiceLabelKeys: {
        '1': 'table.FLOOD.dropdowns.RicePriceUp',
        '2': 'table.FLOOD.dropdowns.RicePriceStable',
      },
    }),
  ]),
  ...section('security', [
    field({
      key: 'threat',
      koboPath: 'g19/threat',
      type: 'select_multiple',
      optional: true,
      visibility: ['report'],
      section: '',
      labelKey: 'table.FLOOD.securityIssues.title',
      allowedValues: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14'],
      constraint: { pattern: '^[0-9 ]+$' },
    }),
  ]),
  ...section('other', [
    count('BrolayAff', 'g13/BrolayAff', { hidden: true, note: 'Not used.' }),
    count('BrolayDam', 'g13/BrolayDam', { hidden: true, note: 'Not used.' }),
    field({
      key: 'other',
      koboPath: 'g19/other',
      type: 'text',
      optional: true,
      visibility: ['hidden'],
      section: '',
    }),
  ]),
];

export type FloodSpecificField = typeof floodFieldList[number];
export type FloodSpecificKey = FloodSpecificField['key'];

export const floodSpecificFields = toFieldRecord(floodFieldList);

export const floodFormConfig: FormConfig<FloodSpecificKey> = {
  formType: FLOOD,
  sectionOrder: [
    'header',
    'affected',
    'displaced',
    'housesSocial',
    'agriculture',
    'infrastructure',
    'irrigation',
    'shelterNeeds',
    'educationNeeds',
    'waterNeeds',
    'healthNeeds',
    'foodNeeds',
    'security',
    'other',
  ],
  sectionGroups: {
    affected: 'victimsAffected',
    displaced: 'victimsAffected',
    housesSocial: 'houseSocial',
    agriculture: 'agriculture',
    infrastructure: 'infrastructure',
    irrigation: 'irrigation',
    shelterNeeds: 'shelterNeeds',
    educationNeeds: 'educationNeeds',
    waterNeeds: 'waterNeeds',
    healthNeeds: 'healthNeeds',
    foodNeeds: 'foodNeeds',
  },
  fields: floodSpecificFields,
};
