/* eslint-disable max-lines */
import { AuthService } from '@auth/auth.service';
import { User } from '@modules/user/user.entity';
import { UserFactory } from '@modules/user/user.factory';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AppModule } from '@root/app.module';
import { configureQueryParser } from '@root/utils/queryParser';
import {
  DisasterDtoType,
  DROUGHT,
  FLOOD,
  FloodDto,
  INCIDENT,
  ValidationStatusDto,
  ValidationStatusValue,
} from '@wfp-dmp/interfaces';
import qs from 'qs';
import request from 'supertest';
import { Repository } from 'typeorm';

import { KoboService } from '../kobo.service';
import { droughtMock } from './__mocks__/drought';
import { floodMock } from './__mocks__/flood';
import { getFormMock } from './__mocks__/getForm';
import { getFormsMock } from './__mocks__/getForms';
import { getLastFormsMock } from './__mocks__/getLastForms';
import { incidentMock } from './__mocks__/incident';
import { patchValidationStatusMock } from './__mocks__/patchValidationStatus';
import { validationStatusFactory } from './__mocks__/validationStatusFactory';

describe('KoboController', () => {
  let app: INestApplication;
  let userRepository: Repository<User>;
  let authService: AuthService;
  let userFactory: UserFactory;
  let koboService: KoboService;

  beforeEach(async () => {
    const testingModule: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    userRepository = testingModule.get(getRepositoryToken(User));
    userFactory = new UserFactory(userRepository);
    authService = testingModule.get(AuthService);
    koboService = testingModule.get(KoboService);
    app = testingModule.createNestApplication();
    configureQueryParser(app);
    await app.init();
  });

  afterEach(async () => {
    await userRepository.clear();
    jest.resetAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET lastforms', () => {
    it('should return 200 with the kobo response for ncdm', async () => {
      const numDays = '5';
      const role = 'ncdm';

      const getLastFormsSpy = jest
        .spyOn(koboService, 'getLastForms')
        .mockImplementation(getLastFormsMock);

      const user = await userFactory.createOne({ roles: [role] });
      const accessToken = authService.createAccessToken(user, 10000);
      await request(app.getHttpServer())
        .get(`/kobo/last-forms/${numDays}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((response: { body: DisasterDtoType[] }) => {
          expect(response.body).toEqual([floodMock, droughtMock, incidentMock]);
          expect(getLastFormsSpy).toHaveBeenCalledTimes(3);
          expect(getLastFormsSpy).toHaveBeenNthCalledWith(1, numDays, FLOOD, undefined);
          expect(getLastFormsSpy).toHaveBeenNthCalledWith(2, numDays, DROUGHT, undefined);
          expect(getLastFormsSpy).toHaveBeenNthCalledWith(3, numDays, INCIDENT, undefined);
        });
    });

    it('should return 200 and the service should receive as param the user province for pcdm', async () => {
      const numDays = '5';
      const role = 'pcdm';
      const province = '10';

      const getLastFormsSpy = jest
        .spyOn(koboService, 'getLastForms')
        .mockImplementation(getLastFormsMock);

      const user = await userFactory.createOne({ roles: [role], province });
      const accessToken = authService.createAccessToken(user, 10000);
      await request(app.getHttpServer())
        .get(`/kobo/last-forms/${numDays}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((response: { body: DisasterDtoType[] }) => {
          expect(response.body).toEqual([floodMock, droughtMock, incidentMock]);
          expect(getLastFormsSpy).toHaveBeenCalledTimes(3);
          expect(getLastFormsSpy).toHaveBeenNthCalledWith(1, numDays, FLOOD, province);
          expect(getLastFormsSpy).toHaveBeenNthCalledWith(2, numDays, DROUGHT, province);
          expect(getLastFormsSpy).toHaveBeenNthCalledWith(3, numDays, INCIDENT, province);
        });
    });

    it('should return a 500 if the pcdm does not have a province', async () => {
      const numDays = '5';
      const role = 'pcdm';

      jest.spyOn(koboService, 'getLastForms').mockImplementation(getLastFormsMock);
      const user = await userFactory.createOne({ roles: [role] });
      const accessToken = authService.createAccessToken(user, 10000);
      await request(app.getHttpServer())
        .get(`/kobo/last-forms/${numDays}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(500);
    });
  });

  describe('GET forms', () => {
    it('should return 200 and the service should receive the filter params and use the PCDM province', async () => {
      const role = 'pcdm';
      const profileProvince = '20';
      const disTyps = ['1'];
      const startDate = '2023-02-02';
      const endDate = '2023-02-03';
      const province = ['10'];
      const district = ['1010'];
      const commune = ['10101010'];

      const getFormsSpy = jest.spyOn(koboService, 'getForms').mockImplementation(getFormsMock);

      const user = await userFactory.createOne({ roles: [role], province: profileProvince });
      const accessToken = authService.createAccessToken(user, 10000);
      await request(app.getHttpServer())
        .get('/kobo/forms')
        .query(qs.stringify({ disTyps, startDate, endDate, province, district, commune }))
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((response: { body: FloodDto[] }) => {
          expect(response.body).toEqual([floodMock]);
          expect(getFormsSpy).toHaveBeenNthCalledWith(1, {
            disTyps,
            startDate,
            endDate,
            province: profileProvince,
            district,
            commune,
          });
        });
    });

    it('should return 200 and the service should receive the filter params for an NCDM', async () => {
      const role = 'ncdm';
      const disTyps = ['3', '4'];
      const startDate = '2023-02-02';
      const endDate = '2023-02-03';
      const province = ['10'];
      const district = ['1010'];
      const commune = ['10101010'];

      const getFormsSpy = jest.spyOn(koboService, 'getForms').mockImplementation(getFormsMock);

      const user = await userFactory.createOne({ roles: [role] });
      const accessToken = authService.createAccessToken(user, 10000);
      await request(app.getHttpServer())
        .get('/kobo/forms')
        .query(qs.stringify({ disTyps, startDate, endDate, province, district, commune }))
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((response: { body: FloodDto[] }) => {
          expect(response.body).toEqual([incidentMock]);
          expect(getFormsSpy).toHaveBeenNthCalledWith(1, {
            disTyps,
            startDate,
            endDate,
            province,
            district,
            commune,
          });
        });
    });

    it('should accept more than 20 province values in axios bracket query format', async () => {
      const role = 'ncdm';
      const disTyps = ['1'];
      const startDate = '2026-08-01';
      const endDate = '2026-09-01';
      const province = Array.from({ length: 25 }, (_, index) => String(index + 1).padStart(2, '0'));

      const getFormsSpy = jest.spyOn(koboService, 'getForms').mockImplementation(getFormsMock);

      const user = await userFactory.createOne({ roles: [role] });
      const accessToken = authService.createAccessToken(user, 10000);
      const queryString = province.reduce(
        (params, code) => `${params}&province[]=${code}`,
        `disTyps[]=1&startDate=${startDate}&endDate=${endDate}`,
      );

      await request(app.getHttpServer())
        .get(`/kobo/forms?${queryString}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect(() => {
          expect(getFormsSpy).toHaveBeenNthCalledWith(1, {
            disTyps,
            startDate,
            endDate,
            province,
            district: undefined,
            commune: undefined,
          });
        });
    });
  });

  describe('GET form', () => {
    it('should return 200 and the service should receive province, disaster type and form id', async () => {
      const role = 'pcdm';
      const province = '10';
      const disasterType = FLOOD;
      const id = '1';

      const getFormsSpy = jest.spyOn(koboService, 'getForm').mockImplementation(getFormMock);

      const user = await userFactory.createOne({ roles: [role], province });
      const accessToken = authService.createAccessToken(user, 10000);
      await request(app.getHttpServer())
        .get(`/kobo/form/${disasterType}/${id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((response: { body: FloodDto }) => {
          expect(response.body).toEqual(floodMock);
          expect(getFormsSpy).toHaveBeenNthCalledWith(1, province, disasterType, id);
        });
    });
  });
  describe('PATCH form validation status', () => {
    it('should return 200 and the service should use the right params', async () => {
      const role = 'ncdm';
      const disasterType = FLOOD;
      const id = '815732335';
      const validationStatusValue = ValidationStatusValue.approved;

      const getFormsSpy = jest
        .spyOn(koboService, 'patchValidationStatus')
        .mockImplementation(patchValidationStatusMock);

      const user = await userFactory.createOne({ roles: [role] });
      const accessToken = authService.createAccessToken(user, 10000);
      await request(app.getHttpServer())
        .patch('/kobo/form/validationStatus')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ id, disasterType, validationStatusValue })
        .expect(200)
        .expect((response: { body: ValidationStatusDto }) => {
          expect(response.body).toEqual(validationStatusFactory(validationStatusValue));
          expect(getFormsSpy).toHaveBeenNthCalledWith(1, disasterType, id, validationStatusValue);
        });
    });
  });
  describe('PATCH form flood', () => {
    it('should return 200 and the service should use the right params', async () => {
      const role = 'ncdm';
      const disasterType = FLOOD;
      const id = '815732335';
      const data = { 'g3/g3_1/g3_2/NumFamAff': '10', 'g1/q_Phone': null };

      const patchFormSpy = jest.spyOn(koboService, 'patchForm').mockImplementation();

      const user = await userFactory.createOne({ roles: [role] });
      const accessToken = authService.createAccessToken(user, 10000);
      await request(app.getHttpServer())
        .patch(`/kobo/form/${disasterType}/${id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send(data)
        .expect(200)
        .expect(() => {
          expect(patchFormSpy).toHaveBeenNthCalledWith(1, disasterType, id, data);
        });
    });
  });

  describe('PATCH form answers validation', () => {
    it.each([
      [FLOOD, { 'g3/g4/TNumDeath': '-1' }, 'g3/g4/TNumDeath: min'],
      [FLOOD, { 'g2/flood_n': '11' }, 'g2/flood_n: choice'],
      [FLOOD, { 'g2/Province': '123' }, 'g2/Province: length'],
      [FLOOD, { 'g1/q_Enum': null }, 'g1/q_Enum: required'],
      [FLOOD, { 'g99/unknown': '1' }, 'g99/unknown: unknown field'],
      [
        DROUGHT,
        { 'group_em29q27/group_oh4fa74/Electric': '3' },
        'group_em29q27/group_oh4fa74/Electric: choice',
      ],
      [DROUGHT, { 'g3/g4/TNumDeath': '1' }, 'g3/g4/TNumDeath: unknown field'],
      [
        INCIDENT,
        { 'group_tc1fy38/group_th37h10/NumMeMising': '-2' },
        'group_tc1fy38/group_th37h10/NumMeMising: min',
      ],
    ])('should return 400 for %s %j', async (disasterType, data, message) => {
      const patchFormSpy = jest.spyOn(koboService, 'patchForm').mockImplementation();

      const user = await userFactory.createOne({ roles: ['ncdm'] });
      const accessToken = authService.createAccessToken(user, 10000);
      await request(app.getHttpServer())
        .patch(`/kobo/form/${disasterType}/815732335`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send(data)
        .expect(400)
        .expect((response: { body: { message: string[] } }) => {
          expect(response.body.message).toEqual([message]);
          expect(patchFormSpy).not.toHaveBeenCalled();
        });
    });
  });

  describe('PATCH form drought', () => {
    it('should return 200 and the service should use the right params', async () => {
      const role = 'ncdm';
      const disasterType = DROUGHT;
      const id = '815732335';
      const data = {
        'group_dg01m69/group_kx2wb92/NumMe': '10',
        'group_em29q27/group_oh4fa74/Electric': '2',
        'group_ve4vz14/q_Phone': null,
      };

      const patchFormSpy = jest.spyOn(koboService, 'patchForm').mockImplementation();

      const user = await userFactory.createOne({ roles: [role] });
      const accessToken = authService.createAccessToken(user, 10000);
      await request(app.getHttpServer())
        .patch(`/kobo/form/${disasterType}/${id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send(data)
        .expect(200)
        .expect(() => {
          expect(patchFormSpy).toHaveBeenNthCalledWith(1, disasterType, id, data);
        });
    });
  });

  describe('PATCH form incident', () => {
    it('should return 200 and the service should use the right params', async () => {
      const role = 'ncdm';
      const disasterType = INCIDENT;
      const id = '815732335';
      const data = {
        'G2/Specify': 'specify',
        'group_tc1fy38/group_th37h10/NumMeMising': '2',
        'group_fh3jp70/group_ez5mr58/SchDam': null,
      };

      const patchFormSpy = jest.spyOn(koboService, 'patchForm').mockImplementation();

      const user = await userFactory.createOne({ roles: [role] });
      const accessToken = authService.createAccessToken(user, 10000);
      await request(app.getHttpServer())
        .patch(`/kobo/form/${disasterType}/${id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send(data)
        .expect(200)
        .expect(() => {
          expect(patchFormSpy).toHaveBeenNthCalledWith(1, disasterType, id, data);
        });
    });
  });
});
