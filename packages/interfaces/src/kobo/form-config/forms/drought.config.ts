/* eslint-disable max-lines */
import { DROUGHT } from '../../constants';
import { createFieldBuilders, field, toFieldRecord } from '../fieldBuilders';
import { FormConfig } from '../types';

const { count, group, section } = createFieldBuilders(DROUGHT);

/**
 * The only choice of each electricity question in the deployed form (version 12,
 * October 2024). Kobo generated the value from the Khmer label. Submissions made
 * with earlier versions hold '1' (yes) or '2' (no) instead.
 */
const SCHOOLS_ELECTRICITY = 'អគ្គិសនី_សម្រាប់សាលាដែលខ្វះទឹក';
const HEALTH_CENTERS_ELECTRICITY = 'អគ្គិសនី_សម្រាប់_មន្ទីរពេទ្យ_និងមណ្ឌលសុខភាពដែលខ្វះទឹក';

/**
 * Every drought-specific field, in table column order. `mapping/drought.ts`, the
 * report aggregation and the drought validation and report tables are derived
 * from it.
 */
const droughtFieldList = [
  ...section('affected', [
    count('NumVillAff', 'group_dg01m69/NumVillAff', { summary: true }),
    ...group('noWater', [
      count('NumFamAff', 'group_dg01m69/group_kx2wb92/NumFamAff', { summary: true }),
      count('NumPeoAff', 'group_dg01m69/group_kx2wb92/NumPeoAff', { summary: true }),
      count('NumMe', 'group_dg01m69/group_kx2wb92/NumMe'),
      count('NumFe', 'group_dg01m69/group_kx2wb92/NumFe', { summary: true }),
      count('NumKid', 'group_dg01m69/group_kx2wb92/NumKid'),
      count('NumOld', 'group_dg01m69/group_kx2wb92/NumOld'),
      count('NumDisMising', 'group_dg01m69/group_kx2wb92/NumDisMising'),
    ]),
    ...group('deathToll', [
      count('TNumDeath', 'group_dg01m69/group_nk3zh15/TNumDeath', { summary: true }),
      count('NumMeDeath', 'group_dg01m69/group_nk3zh15/NumMeDeath'),
      count('NumFeDeath', 'group_dg01m69/group_nk3zh15/NumFeDeath'),
      count('NumKidDeath', 'group_dg01m69/group_nk3zh15/NumKidDeath'),
      count('NumOldDeath', 'group_dg01m69/group_nk3zh15/NumOldDeath'),
      count('NumDisDeath', 'group_dg01m69/group_nk3zh15/NumDisDeath'),
    ]),
  ]),
  ...section('agriculture', [
    ...group('plantation', [
      count('FamAgriAff', 'group_yn34m57/group_rg2xt75/FamAgriAff', { summary: true, width: 70 }),
      ...group('crops', [
        count('FarmAff', 'group_yn34m57/group_rg2xt75/FarmAff', { summary: true, width: 70 }),
        count('FarmDam', 'group_yn34m57/group_rg2xt75/FarmDam', { summary: true }),
      ]),
      ...group('transplanted', [
        count('SamNabAff', 'group_yn34m57/group_rg2xt75/SamNabAff', { summary: true, width: 70 }),
        count('SamNabDam', 'group_yn34m57/group_rg2xt75/SamNabDam', { summary: true }),
      ]),
      ...group('paddy', [
        count('PaddyAff', 'group_yn34m57/group_rg2xt75/PaddyAff', { summary: true, width: 70 }),
        count('PaddyDam', 'group_yn34m57/group_rg2xt75/PaddyDam', { summary: true }),
      ]),
    ]),
    ...group('livestock', [
      count('CowDeath', 'group_yn34m57/group_pl5gf73/CowDeath', { summary: true, width: 70 }),
      count('BaffoDeath', 'group_yn34m57/group_pl5gf73/BaffoDeath'),
      count('PigDeath', 'group_yn34m57/group_pl5gf73/PigDeath', { width: 70 }),
      count('BirdDeath', 'group_yn34m57/group_pl5gf73/BirdDeath', { width: 70 }),
    ]),
  ]),
  ...section('socialSector', [
    ...group('schoolsNoWater', [
      count('NumSchNoHo2', 'group_em29q27/group_oh4fa74/NumSchNoHo2', {
        width: 100,
        report: { width: 98 },
      }),
      count('BotSourTang', 'group_em29q27/group_oh4fa74/BotSourTang', {
        width: 150,
        report: { width: 98 },
      }),
      count('HSourNoTang', 'group_em29q27/group_oh4fa74/HSourNoTang', {
        width: 100,
        report: { width: 80 },
      }),
      count('NoSourHtang', 'group_em29q27/group_oh4fa74/NoSourHtang', {
        width: 100,
        report: { width: 128 },
      }),
      count('NoBtSourTan', 'group_em29q27/group_oh4fa74/NoBtSourTan', {
        width: 100,
        report: { width: 80 },
      }),
      field({
        key: 'Electric',
        koboPath: 'group_em29q27/group_oh4fa74/Electric',
        type: 'select_one',
        optional: true,
        visibility: ['table', 'report'],
        section: '',
        labelKey: 'table.DROUGHT.column.Electric',
        aggregate: 'countByChoice',
        allowedValues: ['1', '2', SCHOOLS_ELECTRICITY],
        choiceLabelKeys: {
          '1': 'table.DROUGHT.dropdowns.elecPresent',
          '2': 'table.DROUGHT.dropdowns.elecNotPresent',
          [SCHOOLS_ELECTRICITY]: 'table.DROUGHT.dropdowns.elecSchools',
        },
        display: { width: 100 },
        report: {
          width: 65,
          choiceWidths: { [SCHOOLS_ELECTRICITY]: 150 },
          group: 'schoolsNoWater/reportSchoolsElectric',
        },
      }),
    ]),
    ...group('healthCentersNoWater', [
      count('HealCenNoHo2', 'group_em29q27/group_mv5vw26/HealCenNoHo2', {
        width: 120,
        report: { width: 105 },
      }),
      count('HBotSourTang', 'group_em29q27/group_mv5vw26/HBotSourTang', {
        width: 150,
        report: { width: 100 },
      }),
      count('HaSouNoTang', 'group_em29q27/group_mv5vw26/HaSouNoTang', {
        width: 100,
        report: { width: 80 },
      }),
      count('NoSourHatan', 'group_em29q27/group_mv5vw26/NoSourHatan', {
        width: 100,
        report: { width: 70 },
      }),
      count('NoBtSouTan', 'group_em29q27/group_mv5vw26/NoBtSouTan', {
        width: 100,
        report: { width: 75 },
      }),
      field({
        key: 'ElecForHeal',
        koboPath: 'group_em29q27/group_mv5vw26/ElecForHeal',
        type: 'select_one',
        optional: true,
        visibility: ['table', 'report'],
        section: '',
        labelKey: 'table.DROUGHT.column.ElecForHeal',
        aggregate: 'countByChoice',
        allowedValues: ['1', '2', HEALTH_CENTERS_ELECTRICITY],
        choiceLabelKeys: {
          '1': 'table.DROUGHT.dropdowns.elecPresent',
          '2': 'table.DROUGHT.dropdowns.elecNotPresent',
          [HEALTH_CENTERS_ELECTRICITY]: 'table.DROUGHT.dropdowns.elecHealthCenters',
        },
        display: { width: 100 },
        report: {
          width: 65,
          choiceWidths: { [HEALTH_CENTERS_ELECTRICITY]: 180 },
          group: 'healthCentersNoWater/reportHealthElectric',
        },
      }),
    ]),
  ]),
  ...section('irrigation', [
    ...group('dam', [
      count('DamHavWater', 'group_pa74w20/group_qu0fl63/DamHavWater', { width: 120 }),
      count('DamNoWater', 'group_pa74w20/group_qu0fl63/DamNoWater', { width: 120 }),
    ]),
    ...group('pond', [
      count('PondHavWat', 'group_pa74w20/group_om0vk80/PondHavWat', { width: 120 }),
      count('PondNoWate', 'group_pa74w20/group_om0vk80/PondNoWate', { width: 120 }),
    ]),
    ...group('pumpWell', [
      count('PlumWelHaWat', 'group_pa74w20/group_uv6lk64/PlumWelHaWat', { width: 120 }),
      count('PluWelNoWat', 'group_pa74w20/group_uv6lk64/PluWelNoWat', { width: 120 }),
    ]),
    ...group('digWell', [
      count('DigWelHaWat', 'group_pa74w20/group_nr51r72/DigWelHaWat', { width: 120 }),
      count('DigWelNoWat', 'group_pa74w20/group_nr51r72/DigWelNoWat', { width: 120 }),
    ]),
  ]),
  ...section('waterHousehold', [
    ...group('waterPeople', [
      count('NuVilNedHep', 'group_gn6qw58/group_sx5lq59/NuVilNedHep'),
      count('TNuFamNeHo2', 'group_gn6qw58/group_sx5lq59/TNuFamNeHo2'),
      count('NumPeople', 'group_gn6qw58/group_sx5lq59/NumPeople', { width: 70 }),
      count('NumMen', 'group_gn6qw58/group_sx5lq59/NumMen', { width: 60 }),
      count('NumWomen', 'group_gn6qw58/group_sx5lq59/NumWomen', { width: 70 }),
      count('NumKids', 'group_gn6qw58/group_sx5lq59/NumKids', { width: 70 }),
      count('NumElder', 'group_gn6qw58/group_sx5lq59/NumElder', { width: 70 }),
      count('NumDis', 'group_gn6qw58/group_sx5lq59/NumDis'),
    ]),
    ...group('waterConsumable', [
      count('NumWatTank', 'group_gn6qw58/group_ot4yf02/NumWatTank', { width: 128 }),
      count('NuStorageFam', 'group_gn6qw58/group_ot4yf02/NuStorageFam', { width: 152 }),
      count('NumWateTank', 'group_gn6qw58/group_ot4yf02/NumWateTank', { width: 80 }),
      count('NumFilter', 'group_gn6qw58/group_ot4yf02/NumFilter', { width: 96 }),
      count('NumWatePur', 'group_gn6qw58/group_ot4yf02/NumWatePur', { width: 112 }),
    ]),
  ]),
  ...section('waterEducationHealth', [
    ...group('waterEducation', [
      count('NumWatStor', 'group_lm0eq74/group_ei7de96/NumWatStor', { width: 96 }),
      count('WatSorRepar', 'group_lm0eq74/group_ei7de96/WatSorRepar', { width: 160 }),
      count('WatStoRepar', 'group_lm0eq74/group_ei7de96/WatStoRepar', { width: 160 }),
      count('SolarNeed', 'group_lm0eq74/group_ei7de96/SolarNeed', { width: 112 }),
      count('FanNeed', 'group_lm0eq74/group_ei7de96/FanNeed', { width: 100 }),
    ]),
    ...group('waterHealth', [
      count('WatStorNed', 'group_lm0eq74/group_ni05u89/WatStorNed', { width: 128 }),
      count('WatSorRep', 'group_lm0eq74/group_ni05u89/WatSorRep', { width: 160 }),
      count('WatStoRep', 'group_lm0eq74/group_ni05u89/WatStoRep', { width: 160 }),
      count('NuSolarNeed', 'group_lm0eq74/group_ni05u89/NuSolarNeed', { width: 128 }),
      count('NumFanNeed', 'group_lm0eq74/group_ni05u89/NumFanNeed', { width: 100 }),
    ]),
  ]),
  ...section('waterAgriculture', [
    count('LandSize', 'group_lt1ab13/LandSize', { summary: true, width: 120 }),
    count('PumMachine', 'group_lt1ab13/PumMachine', { width: 120 }),
    count('NumGasoline', 'group_lt1ab13/NumGasoline', { width: 120 }),
    count('NumFam', 'group_lt1ab13/NumFam', { summary: true, width: 100 }),
  ]),
  ...section('foodWork', [
    ...group('workLoss', [
      count('FamNoIncom', 'group_wi2jc00/FamNoIncom', { width: 120 }),
      count('PeoNoIncom', 'group_wi2jc00/PeoNoIncom', { width: 120 }),
    ]),
    ...group('foodNeed', [
      count('FamNoFod', 'group_wi2jc00/FamNoFod', { width: 120 }),
      count('PeoNoFod', 'group_wi2jc00/PeoNoFod', { width: 100 }),
    ]),
  ]),
  ...section('defenseSecurity', [
    field({
      key: 'NuKidColWat',
      koboPath: 'group_hp5cn05/NuKidColWat',
      type: 'select_one',
      optional: true,
      visibility: ['table', 'report'],
      section: '',
      labelKey: 'table.DROUGHT.column.NuKidColWat',
      aggregate: 'countByChoice',
      allowedValues: ['1', '2'],
      choiceLabelKeys: { '1': 'table.DROUGHT.dropdowns.yes', '2': 'table.DROUGHT.dropdowns.no' },
      display: { width: 150 },
      report: { width: 72, group: 'reportKidColWater' },
    }),
    field({
      key: 'IfYes',
      koboPath: 'group_hp5cn05/IfYes',
      type: 'select_one',
      optional: true,
      visibility: ['table', 'report'],
      section: '',
      labelKey: 'table.DROUGHT.column.IfYes',
      aggregate: 'countByChoice',
      allowedValues: ['1', '2'],
      choiceLabelKeys: {
        '1': 'table.DROUGHT.dropdowns.smallIncrease',
        '2': 'table.DROUGHT.dropdowns.bigIncrease',
      },
      display: { width: 120 },
      report: { width: 80, group: 'reportKidColWaterIncrease' },
    }),
    field({
      key: 'NuWoCollWat',
      koboPath: 'group_hp5cn05/NuWoCollWat',
      type: 'select_one',
      optional: true,
      visibility: ['table', 'report'],
      section: '',
      labelKey: 'table.DROUGHT.column.NuWoCollWat',
      aggregate: 'countByChoice',
      allowedValues: ['1', '2'],
      choiceLabelKeys: { '1': 'table.DROUGHT.dropdowns.yes', '2': 'table.DROUGHT.dropdowns.no' },
      display: { width: 150 },
      report: { width: 72, group: 'reportWomenColWater' },
    }),
    field({
      key: 'Yes',
      koboPath: 'group_hp5cn05/Yes',
      type: 'select_one',
      optional: true,
      visibility: ['table', 'report'],
      section: '',
      labelKey: 'table.DROUGHT.column.Yes',
      aggregate: 'countByChoice',
      allowedValues: ['1', '2'],
      choiceLabelKeys: {
        '1': 'table.DROUGHT.dropdowns.smallIncrease',
        '2': 'table.DROUGHT.dropdowns.bigIncrease',
      },
      display: { width: 120 },
      report: { width: 80, group: 'reportWomenColWaterIncrease' },
    }),
    field({
      key: 'TreatOccur',
      koboPath: 'group_hp5cn05/TreatOccur',
      type: 'select_one',
      optional: true,
      visibility: ['table', 'report'],
      section: '',
      labelKey: 'table.DROUGHT.column.TreatOccur',
      aggregate: 'countByChoice',
      allowedValues: ['1', '2'],
      choiceLabelKeys: {
        '1': 'table.DROUGHT.dropdowns.waterDispute',
        '2': 'table.DROUGHT.dropdowns.sexualAbuse',
      },
      display: { width: 120 },
      report: { width: 96, group: 'reportThreat' },
    }),
  ]),
];

export type DroughtSpecificField = typeof droughtFieldList[number];
export type DroughtSpecificKey = DroughtSpecificField['key'];

export const droughtSpecificFields = toFieldRecord(droughtFieldList);

export const droughtFormConfig: FormConfig<DroughtSpecificKey> = {
  formType: DROUGHT,
  sectionOrder: [
    'affected',
    'agriculture',
    'socialSector',
    'irrigation',
    'waterHousehold',
    'waterEducationHealth',
    'waterAgriculture',
    'foodWork',
    'defenseSecurity',
  ],
  sectionGroups: {
    affected: 'victimsAffected',
    agriculture: 'agriculture',
    socialSector: 'socialSectorAffected',
    irrigation: 'irrigation',
    waterHousehold: 'waterHousehold',
    waterEducationHealth: 'waterEducationHealth',
    waterAgriculture: 'waterAgriculture',
    foodWork: 'foodWork',
    defenseSecurity: 'defenseSecurity',
  },
  fields: droughtSpecificFields,
};
