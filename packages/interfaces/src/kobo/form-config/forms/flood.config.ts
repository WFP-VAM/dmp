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
    count('NumVillAff', 'g3/g3_1/NumVillAff', { summary: true }),
    ...group('totalAffected', [
      count('NumPeoAff', 'g3/g3_1/g3_2/NumPeoAff', { summary: true, emphasis: true }),
      count('NumFamAff', 'g3/g3_1/g3_2/NumFamAff', { summary: true }),
      count('NumFeAff', 'g3/g3_1/g3_2/NumFeAff', { summary: true }),
    ]),
    ...group('deathToll', [
      count('NumTDeath', 'g3/g4/TNumDeath', { summary: true, emphasis: true }),
      count('NumMeDeath', 'g3/g4/NumMeDeath'),
      count('NumFeDeath', 'g3/g4/NumFeDeath'),
      count('NumKidDeath', 'g3/g4/NumKidDeath'),
      count('NumOldDeath', 'g3/g4/NumOldDeath'),
      count('NumDisDeath', 'g3/g4/NumDisDeath'),
    ]),
    ...group('missing', [
      count('NumTMissing', 'g3/g5/NumTMising', { emphasis: true }),
      count('NumMeMissing', 'g3/g5/NumMeMising'),
      count('NumFeMissing', 'g3/g5/NumFeMising'),
      count('NumKidMissing', 'g3/g5/NumKidMising'),
      count('NumOldMissing', 'g3/g5/NumOldMising'),
      count('NumDisMissing', 'g3/g5/NumDisMising'),
    ]),
    ...group('injured', [
      count('NumTInjure', 'g3/g6/NumTInjure', { emphasis: true }),
      count('NumMeInjure', 'g3/g6/NumMeInjure'),
      count('NumFeInjure', 'g3/g6/NumFeInjure'),
      count('NumKidInjure', 'g3/g6/NumKidInjure'),
      count('NumOldInjure', 'g3/g6/NumOldInjure'),
      count('NumDisInjure', 'g3/g6/NumDisInjure'),
    ]),
  ]),
  ...section('displaced', [
    ...group('evacuated', [
      count('NumFamEva', 'g3/g7/NumFamEva', { summary: true }),
      count('NumPeoEva', 'g3/g7/NumPeoEva', { summary: true }),
      count('NumMeEva', 'g3/g7/NumMeEva'),
      count('NumFeEva', 'g3/g7/NumFeEva', { summary: true }),
      count('NumKidEva', 'g3/g7/NumKidEva'),
      count('NumOldEva', 'g3/g7/NumOldEva'),
      count('NumDisEva', 'g3/g7/NumDisEva'),
    ]),
    ...group('relocated', [
      count('NumFamRe', 'g3/g8/NumFamRe'),
      count('NumPeoRe', 'g3/g8/NumPeoRe'),
      count('NumMeRe', 'g3/g8/NumMeRe'),
      count('NumFeRe', 'g3/g8/NumFeRe'),
      count('NumKidRe', 'g3/g8/NumKidRe'),
      count('NumOldRe', 'g3/g8/NumOldRe'),
      count('NumDisRe', 'g3/g8/NumDisRe'),
    ]),
    ...group('safeLocation', [
      count('NumSafePla', 'g3/g9/NumSafePla'),
      count('NumPeoSEC', 'g3/g9/NumPeoSEC', { width: 120 }),
    ]),
  ]),
  ...section('housesSocial', [
    ...group('house', [
      count('NumHouAff', 'g10/g10_1/NumHouAff', { summary: true }),
      count('NumHouDam', 'g10/g10_1/NumHouDam'),
    ]),
    ...group('school', [
      count('NumSchoAff', 'g10/g10_2/NumSchoAff', { summary: true }),
      count('NumSchoDam', 'g10/g10_2/NumSchoDam'),
    ]),
    ...group('hospital', [
      count('NumAffHeal', 'g10/g10_3/NumAffHeal'),
      count('NumDamHeal', 'g10/g10_3/NumDamHeal'),
    ]),
    ...group('pagoda', [
      count('NumPagoAff', 'g10/g10_4/NumPagoAff'),
      count('NumPagoDam', 'g10/g10_4/NumPagoDam'),
    ]),
    ...group('publicAdmin', [
      count('NumBuilAff', 'g10/g10_5/NumBuilAff', { width: 88 }),
      count('NumBuilDam', 'g10/g10_5/NumBuilDam', { width: 88 }),
    ]),
    ...group('shop', [
      count('NumShopAff', 'g10/g10_6/NumShopAff'),
      count('NumShopDam', 'g10/g10_6/NumShopDam'),
    ]),
    ...group('warehouse', [
      count('NumWareHAff', 'g10/g10_7/NumWareHAff'),
      count('NumWareHDam', 'g10/g10_7/NumWareHDam'),
    ]),
    ...group('workshop', [
      count('NumCraftAff', 'g10/g10_8/NumCraftAff'),
      count('NumCraftDam', 'g10/g10_8/NumCraftDam'),
    ]),
  ]),
  ...section('agriculture', [
    ...group('families', [
      count('ToNamAgriAff', 'g11/ToNamAgriAff', { width: 88 }),
      count('NumFarmCroAff', 'g11/NumFarmCroAff', { width: 104 }),
      count('NumFarmPaddyAff', 'g11/NumFarmPaddyAff', { width: 88 }),
    ]),
    ...group('plantation', [
      count('FarmAff', 'g11/Crop/FarmAff', { width: 88 }),
      count('FarmDam', 'g11/Crop/FarmDam', { width: 88 }),
    ]),
    ...group('seedling', [
      count('SamNabAff', 'g11/g11_2/SamNabAff', { summary: true }),
      count('SamNabDam', 'g11/g11_2/SamNabDam', { summary: true }),
    ]),
    ...group('transplanting', [
      count('PaddyAff', 'g11/g11_3/PaddyAff', { summary: true }),
      count('PaddyDam', 'g11/g11_3/PaddyDam', { summary: true }),
    ]),
    ...group('cow', [
      count('CowEva', 'g11/g11_4/CowEva'),
      count('CowDeath', 'g11/g11_4/CowDeath'),
      count('CowMissing', 'g11/g11_4/CowMissing'),
    ]),
    ...group('pig', [
      count('PigEva', 'g11/g11_5/PigEva'),
      count('PigDeath', 'g11/g11_5/PigDeath'),
      count('PigMissing', 'g11/g11_5/PigMissing'),
    ]),
    ...group('bird', [
      count('BirdEva', 'g11/g11_6/BirdEva'),
      count('BirdDeath', 'g11/g11_6/BirdDeath'),
      count('BirdMissing', 'g11/g11_6/BirdMissing'),
    ]),
  ]),
  ...section('infrastructure', [
    ...group('rubberRoad', [
      count('RubberRoAff', 'g12/g12_1/RubberRoAff', { summary: true }),
      count('RubberRoDam', 'g12/g12_1/RubberRoDam'),
    ]),
    ...group('concretRoad', [
      count('ConcretAff', 'g12/g12_2/ConcretAff', { summary: true }),
      count('ConcretDam', 'g12/g12_2/ConcretDam'),
    ]),
    ...group('ruralRoad', [
      count('RuralRoAff', 'g12/g12_3/RuralRoAff', { summary: true }),
      count('RuralRoDam', 'g12/g12_3/RuralRoDam'),
    ]),
    ...group('bridge', [
      count('BridgeAff', 'g12/g12_4/BridgeAff', { summary: true }),
      count('BridgeDam', 'g12/g12_4/BridgeDam'),
    ]),
    ...group('woodenBridge', [
      count('BeleBridAff', 'g12/g12_5/BeleBridAff'),
      count('BeleBridDam', 'g12/g12_5/BeleBridDam'),
    ]),
    ...group('drainage', [
      count('DrainageAff', 'g12/g12_6/DrainageAff'),
      count('DrainageDam', 'g12/g12_6/DrainageDam'),
    ]),
  ]),
  ...section('irrigation', [
    ...group('dam', [
      count('DamAff', 'g13/g13_1/DamAff'),
      count('DamDamaged', 'g13/g13_1/DamDamaged'),
    ]),
    ...group('waterGate', [
      count('WatGateAff', 'g13/g13_2/WatGateAff'),
      count('WatGateDam', 'g13/g13_2/WatGateDam'),
    ]),
    ...group('PumpWell', [
      count('PlumWelAff', 'g13/g13_3/PlumWelAff'),
      count('PlumWelDam', 'g13/g13_3/PlumWelDam'),
    ]),
    ...group('digWell', [
      count('DigWellAff', 'g13/g13_4/DigWellAff', { width: 88 }),
      count('DigWellDam', 'g13/g13_4/DigWellDam', { width: 88 }),
    ]),
    ...group('pond', [
      count('PondAff', 'g13/g13_5/PondAff'),
      count('PondDam', 'g13/g13_5/PondDam'),
    ]),
    ...group('latrine', [
      count('LatrineAff', 'g13/g13_6/LatrineAff'),
      count('LatrineDam', 'g13/g13_6/LatrineDam'),
    ]),
    ...group('riverBank', [
      count('RiverBreak', 'g13/g13_7/RiverBreak'),
      count('RiverBreakLo', 'g13/g13_7/RiverBreakLo'),
    ]),
  ]),
  ...section('shelterNeeds', [
    ...group('shelterTent', [
      count('NumFamTent', 'g14/g14_1/NumFamTent', { width: 150 }),
      count('NumPeoTent', 'g14/g14_1/NumPeoTent', { width: 150 }),
    ]),
    ...group('shelterBuilding', [
      count('NumFamBuil', 'g14/g14_2/NumFamBuil', { width: 150 }),
      count('NumPeoBuil', 'g14/g14_2/NumPeoBuil', { width: 150 }),
    ]),
    ...group('shelterRelatives', [
      count('NumFamRela', 'g14/g14_3/NumFamRela', { width: 150 }),
      count('NumPeoRela', 'g14/g14_3/NumPeoRela', { width: 150 }),
    ]),
  ]),
  ...section('educationNeeds', [
    ...group('schoolStop', [
      count('NumTemSch', 'g15/g15_1/NumTemSch', { width: 150 }),
      count('StuAcTemSch', 'g15/g15_1/StuAcTemSch', { width: 150 }),
    ]),
    ...group('schoolNeeded', [
      count('SchUseSafe', 'g15/g15_2/SchUseSafe', { width: 150 }),
      count('NumStu', 'g15/g15_2/NumStu', { width: 150 }),
    ]),
    ...group('schoolShelter', [
      count('NumSchStop', 'g15/g15_3/NumSchStop', { width: 150 }),
      count('NumStuNoCla', 'g15/g15_3/NumStuNoCla', { width: 150 }),
    ]),
  ]),
  ...section('waterNeeds', [
    ...group('noWater', [
      count('NumFamNoWa', 'g16_1/g16_1_001/NumFamNoWa', { width: 200 }),
      count('NumPeoNoWa', 'g16_1/g16_1_001/NumPeoNoWa', { width: 200 }),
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
      count('NumPeoNoFod', 'g18/g18_1/NumPeoNoFod', { width: 200 }),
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
