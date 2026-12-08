/* eslint-disable max-lines */
import { INCIDENT } from '../../constants';
import { createFieldBuilders, toFieldRecord } from '../fieldBuilders';
import { FormConfig } from '../types';

const { count, group, section } = createFieldBuilders(INCIDENT);

/**
 * Every incident-specific field, in table column order. `mapping/incident.ts`, the
 * report aggregation and the incident validation and report tables are derived
 * from it.
 */
const incidentFieldList = [
  ...section('affected', [
    count('NumVillAff', 'group_tc1fy38/group_pf1pd97/NumVillAff', { summary: true }),
    ...group('totalAffected', [
      count('NumPeoAff', 'group_tc1fy38/group_pf1pd97/NumPeoAff', { summary: true }),
      count('NumFamAff', 'group_tc1fy38/group_pf1pd97/NumFamAff', { summary: true }),
      count('NumFeAff', 'group_tc1fy38/group_pf1pd97/NumFeAff', { summary: true }),
    ]),
    ...group('deathToll', [
      count('NumDeathTo', 'group_tc1fy38/group_bz3jq33/NumDeathTo', { summary: true }),
      count('NumMeDeath', 'group_tc1fy38/group_bz3jq33/NumMeDeath'),
      count('NumFeDeath', 'group_tc1fy38/group_bz3jq33/NumFeDeath'),
      count('NumKidDeath', 'group_tc1fy38/group_bz3jq33/NumKidDeath'),
      count('NumOldDeath', 'group_tc1fy38/group_bz3jq33/NumOldDeath'),
      count('NumDisDeath', 'group_tc1fy38/group_bz3jq33/NumDisDeath'),
    ]),
    ...group('missing', [
      count('ToNumMising', 'group_tc1fy38/group_th37h10/ToNumMising', { summary: true }),
      count('NumMeMising', 'group_tc1fy38/group_th37h10/NumMeMising'),
      count('NumFeMising', 'group_tc1fy38/group_th37h10/NumFeMising'),
      count('NumKidMising', 'group_tc1fy38/group_th37h10/NumKidMising'),
      count('NumOldMising', 'group_tc1fy38/group_th37h10/NumOldMising'),
      count('NumDisMising', 'group_tc1fy38/group_th37h10/NumDisMising'),
    ]),
    ...group('injured', [
      count('ToNumInjure', 'group_tc1fy38/group_sa7hz27/ToNumInjure', { summary: true }),
      count('NumMeInjure', 'group_tc1fy38/group_sa7hz27/NumMeInjure'),
      count('NumFeInjure', 'group_tc1fy38/group_sa7hz27/NumFeInjure'),
      count('NumKidInjure', 'group_tc1fy38/group_sa7hz27/NumKidInjure'),
      count('NumOldInjure', 'group_tc1fy38/group_sa7hz27/NumOldInjure'),
      count('NumDisInjure', 'group_tc1fy38/group_sa7hz27/NumDisInjure'),
    ]),
  ]),
  ...section('displaced', [
    ...group('evacuated', [
      count('NumPeoEva', 'group_tc1fy38/group_sg8yl06/NumPeoEva', { width: 96 }),
      count('NumFamEva', 'group_tc1fy38/group_sg8yl06/NumFamEva'),
      count('NumMeEva', 'group_tc1fy38/group_sg8yl06/NumMeEva'),
      count('NumFeEva', 'group_tc1fy38/group_sg8yl06/NumFeEva'),
      count('NumKidEva', 'group_tc1fy38/group_sg8yl06/NumKidEva'),
      count('NumOldEva', 'group_tc1fy38/group_sg8yl06/NumOldEva'),
      count('NumDisEva', 'group_tc1fy38/group_sg8yl06/NumDisEva'),
    ]),
    ...group('relocated', [
      count('NumPeoRe', 'group_tc1fy38/group_mq8uz76/NumPeoRe', { width: 96 }),
      count('NumFamRe', 'group_tc1fy38/group_mq8uz76/NumFamRe'),
      count('NumMeRe', 'group_tc1fy38/group_mq8uz76/NumMeRe'),
      count('NumFeRe', 'group_tc1fy38/group_mq8uz76/NumFeRe'),
      count('NumKidRe', 'group_tc1fy38/group_mq8uz76/NumKidRe'),
      count('NumOldRe', 'group_tc1fy38/group_mq8uz76/NumOldRe'),
      count('NumDisRe', 'group_tc1fy38/group_mq8uz76/NumDisRe'),
    ]),
  ]),
  ...section('buildingInfrastructure', [
    ...group('house', [
      count('PartlyBurn', 'group_fh3jp70/group_cn0sw74/PartlyBurn'),
      count('CompletBurn', 'group_fh3jp70/group_cn0sw74/CompletBurn'),
    ]),
    ...group('school', [
      count('SchAff', 'group_fh3jp70/group_ez5mr58/SchAff', { summary: true }),
      count('SchDam', 'group_fh3jp70/group_ez5mr58/SchDam', { summary: true }),
    ]),
    ...group('health', [
      count('HealthAff', 'group_fh3jp70/group_bj6tu99/HealthAff', { summary: true }),
      count('HealthDam', 'group_fh3jp70/group_bj6tu99/HealthDam', { summary: true }),
    ]),
    ...group('landslides', [
      count('RivBreakLo', 'group_fh3jp70/group_pv8hz72/RivBreakLo', { summary: true }),
      count('RivBreakWid', 'group_fh3jp70/group_pv8hz72/RivBreakWid', { summary: true }),
      count('NationalRod', 'group_fh3jp70/group_pv8hz72/NationalRod', { summary: true, width: 96 }),
      count('RuralRoad', 'group_fh3jp70/group_pv8hz72/RuralRoad', { summary: true, width: 96 }),
      count('Bridge', 'group_fh3jp70/group_pv8hz72/Bridge', { summary: true, width: 96 }),
    ]),
  ]),
  ...section('social', [
    ...group('pagoda', [
      count('PagoAff', 'group_pk03i04/group_wa9cj38/PagoAff', { summary: true }),
      count('PagoDam', 'group_pk03i04/group_wa9cj38/PagoDam', { summary: true }),
    ]),
    ...group('admin', [
      count('BuildingAff', 'group_pk03i04/group_fg5ko43/BuildingAff', { summary: true, width: 80 }),
      count('BuildingDam', 'group_pk03i04/group_fg5ko43/BuildingDam', { summary: true, width: 80 }),
    ]),
    ...group('market', [
      count('MarketAff', 'group_pk03i04/group_hi74i16/MarketAff', { summary: true }),
      count('MarketDam', 'group_pk03i04/group_hi74i16/MarketDam', { summary: true }),
    ]),
    ...group('warehouse', [
      count('StorageAff', 'group_pk03i04/group_lf9ou90/StorageAff'),
      count('StorageDam', 'group_pk03i04/group_lf9ou90/StorageDam'),
    ]),
    ...group('workshop', [
      count('CraftAff', 'group_pk03i04/group_ub2hp14/CraftAff'),
      count('CraftDam', 'group_pk03i04/group_ub2hp14/CraftDam'),
    ]),
    ...group('factory', [
      count('FactoryAff', 'group_pk03i04/group_az7bv13/FactoryAff'),
      count('FactoryDam', 'group_pk03i04/group_az7bv13/FactoryDam'),
    ]),
  ]),
  ...section('agricultureForest', [
    ...group('crop', [
      count('CropAff', 'group_gh6ag70/group_na4yi04/CropAff'),
      count('CropDam', 'group_gh6ag70/group_na4yi04/CropDam'),
    ]),
    ...group('transplanted', [
      count('SamnabAff', 'group_gh6ag70/group_yh83p68/SamnabAff'),
      count('SamnabDam', 'group_gh6ag70/group_yh83p68/SamnabDam'),
    ]),
    ...group('paddy', [
      count('PaddyAff', 'group_gh6ag70/group_en38q31/PaddyAff'),
      count('PaddyDam', 'group_gh6ag70/group_en38q31/PaddyDam'),
    ]),
    ...group('livestock', [
      count('CowDeath', 'group_gh6ag70/group_wb0mf29/CowDeath'),
      count('BaffoDeath', 'group_gh6ag70/group_wb0mf29/BaffoDeath'),
      count('PigDeath', 'group_gh6ag70/group_wb0mf29/PigDeath'),
      count('ChickDeath', 'group_gh6ag70/group_wb0mf29/ChickDeath'),
    ]),
    ...group('forestFarm', [
      count('NumJungleAf', 'group_gh6ag70/group_gu1xp89/NumJungleAf'),
      count('FarmAf', 'group_gh6ag70/group_gu1xp89/FarmAf'),
    ]),
  ]),
];

export type IncidentSpecificField = typeof incidentFieldList[number];
export type IncidentSpecificKey = IncidentSpecificField['key'];

export const incidentSpecificFields = toFieldRecord(incidentFieldList);

export const incidentFormConfig: FormConfig<IncidentSpecificKey> = {
  formType: INCIDENT,
  sectionOrder: ['affected', 'displaced', 'buildingInfrastructure', 'social', 'agricultureForest'],
  sectionGroups: {
    affected: 'victimsAffected',
    displaced: 'victimsAffected',
    buildingInfrastructure: 'buildingInfrastructure',
    social: 'social',
    agricultureForest: 'social',
  },
  fields: incidentSpecificFields,
};
