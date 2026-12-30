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
    count('NumVillAff', 'group_tc1fy38/group_pf1pd97/NumVillAff', {
      label: 'villagesAffected',
      summary: true,
    }),
    ...group('totalAffected', [
      count('NumPeoAff', 'group_tc1fy38/group_pf1pd97/NumPeoAff', {
        label: 'totalPeople',
        summary: true,
      }),
      count('NumFamAff', 'group_tc1fy38/group_pf1pd97/NumFamAff', {
        label: 'families',
        summary: true,
      }),
      count('NumFeAff', 'group_tc1fy38/group_pf1pd97/NumFeAff', { label: 'women', summary: true }),
    ]),
    ...group('deathToll', [
      count('NumDeathTo', 'group_tc1fy38/group_bz3jq33/NumDeathTo', {
        label: 'totalDead',
        summary: true,
      }),
      count('NumMeDeath', 'group_tc1fy38/group_bz3jq33/NumMeDeath', { label: 'men' }),
      count('NumFeDeath', 'group_tc1fy38/group_bz3jq33/NumFeDeath', { label: 'women' }),
      count('NumKidDeath', 'group_tc1fy38/group_bz3jq33/NumKidDeath', { label: 'children' }),
      count('NumOldDeath', 'group_tc1fy38/group_bz3jq33/NumOldDeath', { label: 'elderly' }),
      count('NumDisDeath', 'group_tc1fy38/group_bz3jq33/NumDisDeath', { label: 'disabled' }),
    ]),
    ...group('missing', [
      count('ToNumMising', 'group_tc1fy38/group_th37h10/ToNumMising', { summary: true }),
      count('NumMeMising', 'group_tc1fy38/group_th37h10/NumMeMising', { label: 'men' }),
      count('NumFeMising', 'group_tc1fy38/group_th37h10/NumFeMising', { label: 'women' }),
      count('NumKidMising', 'group_tc1fy38/group_th37h10/NumKidMising', { label: 'children' }),
      count('NumOldMising', 'group_tc1fy38/group_th37h10/NumOldMising', { label: 'elderly' }),
      count('NumDisMising', 'group_tc1fy38/group_th37h10/NumDisMising', { label: 'disabled' }),
    ]),
    ...group('injured', [
      count('ToNumInjure', 'group_tc1fy38/group_sa7hz27/ToNumInjure', { summary: true }),
      count('NumMeInjure', 'group_tc1fy38/group_sa7hz27/NumMeInjure', { label: 'men' }),
      count('NumFeInjure', 'group_tc1fy38/group_sa7hz27/NumFeInjure', { label: 'women' }),
      count('NumKidInjure', 'group_tc1fy38/group_sa7hz27/NumKidInjure', { label: 'children' }),
      count('NumOldInjure', 'group_tc1fy38/group_sa7hz27/NumOldInjure', { label: 'elderly' }),
      count('NumDisInjure', 'group_tc1fy38/group_sa7hz27/NumDisInjure', { label: 'disabled' }),
    ]),
  ]),
  ...section('displaced', [
    ...group('evacuated', [
      count('NumPeoEva', 'group_tc1fy38/group_sg8yl06/NumPeoEva', { width: 96 }),
      count('NumFamEva', 'group_tc1fy38/group_sg8yl06/NumFamEva', { label: 'families' }),
      count('NumMeEva', 'group_tc1fy38/group_sg8yl06/NumMeEva', { label: 'men' }),
      count('NumFeEva', 'group_tc1fy38/group_sg8yl06/NumFeEva', { label: 'women' }),
      count('NumKidEva', 'group_tc1fy38/group_sg8yl06/NumKidEva', { label: 'children' }),
      count('NumOldEva', 'group_tc1fy38/group_sg8yl06/NumOldEva', { label: 'elderly' }),
      count('NumDisEva', 'group_tc1fy38/group_sg8yl06/NumDisEva', { label: 'disabled' }),
    ]),
    ...group('relocated', [
      count('NumPeoRe', 'group_tc1fy38/group_mq8uz76/NumPeoRe', { width: 96 }),
      count('NumFamRe', 'group_tc1fy38/group_mq8uz76/NumFamRe', { label: 'families' }),
      count('NumMeRe', 'group_tc1fy38/group_mq8uz76/NumMeRe', { label: 'men' }),
      count('NumFeRe', 'group_tc1fy38/group_mq8uz76/NumFeRe', { label: 'women' }),
      count('NumKidRe', 'group_tc1fy38/group_mq8uz76/NumKidRe', { label: 'children' }),
      count('NumOldRe', 'group_tc1fy38/group_mq8uz76/NumOldRe', { label: 'elderly' }),
      count('NumDisRe', 'group_tc1fy38/group_mq8uz76/NumDisRe', { label: 'disabled' }),
    ]),
  ]),
  ...section('buildingInfrastructure', [
    ...group('house', [
      count('PartlyBurn', 'group_fh3jp70/group_cn0sw74/PartlyBurn', { label: 'affected' }),
      count('CompletBurn', 'group_fh3jp70/group_cn0sw74/CompletBurn', { label: 'damaged' }),
    ]),
    ...group('school', [
      count('SchAff', 'group_fh3jp70/group_ez5mr58/SchAff', { label: 'affected', summary: true }),
      count('SchDam', 'group_fh3jp70/group_ez5mr58/SchDam', { label: 'damaged', summary: true }),
    ]),
    ...group('health', [
      count('HealthAff', 'group_fh3jp70/group_bj6tu99/HealthAff', {
        label: 'affected',
        summary: true,
      }),
      count('HealthDam', 'group_fh3jp70/group_bj6tu99/HealthDam', {
        label: 'damaged',
        summary: true,
      }),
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
      count('PagoAff', 'group_pk03i04/group_wa9cj38/PagoAff', { label: 'affected', summary: true }),
      count('PagoDam', 'group_pk03i04/group_wa9cj38/PagoDam', { label: 'damaged', summary: true }),
    ]),
    ...group('admin', [
      count('BuildingAff', 'group_pk03i04/group_fg5ko43/BuildingAff', {
        label: 'affected',
        summary: true,
        width: 80,
      }),
      count('BuildingDam', 'group_pk03i04/group_fg5ko43/BuildingDam', {
        label: 'damaged',
        summary: true,
        width: 80,
      }),
    ]),
    ...group('market', [
      count('MarketAff', 'group_pk03i04/group_hi74i16/MarketAff', {
        label: 'affected',
        summary: true,
      }),
      count('MarketDam', 'group_pk03i04/group_hi74i16/MarketDam', {
        label: 'damaged',
        summary: true,
      }),
    ]),
    ...group('warehouse', [
      count('StorageAff', 'group_pk03i04/group_lf9ou90/StorageAff', { label: 'affected' }),
      count('StorageDam', 'group_pk03i04/group_lf9ou90/StorageDam', { label: 'damaged' }),
    ]),
    ...group('workshop', [
      count('CraftAff', 'group_pk03i04/group_ub2hp14/CraftAff', { label: 'affected' }),
      count('CraftDam', 'group_pk03i04/group_ub2hp14/CraftDam', { label: 'damaged' }),
    ]),
    ...group('factory', [
      count('FactoryAff', 'group_pk03i04/group_az7bv13/FactoryAff', { label: 'affected' }),
      count('FactoryDam', 'group_pk03i04/group_az7bv13/FactoryDam', { label: 'damaged' }),
    ]),
  ]),
  ...section('agricultureForest', [
    ...group('crop', [
      count('CropAff', 'group_gh6ag70/group_na4yi04/CropAff', { label: 'affected' }),
      count('CropDam', 'group_gh6ag70/group_na4yi04/CropDam', { label: 'damaged' }),
    ]),
    ...group('transplanted', [
      count('SamnabAff', 'group_gh6ag70/group_yh83p68/SamnabAff', { label: 'affected' }),
      count('SamnabDam', 'group_gh6ag70/group_yh83p68/SamnabDam', { label: 'damaged' }),
    ]),
    ...group('paddy', [
      count('PaddyAff', 'group_gh6ag70/group_en38q31/PaddyAff', { label: 'affected' }),
      count('PaddyDam', 'group_gh6ag70/group_en38q31/PaddyDam', { label: 'damaged' }),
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
