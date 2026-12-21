/* eslint-disable max-lines */
import { AuthService } from '@auth/auth.service';
import { User } from '@modules/user/user.entity';
import { UserFactory } from '@modules/user/user.factory';
import { HttpService } from '@nestjs/axios';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AppModule } from '@root/app.module';
import { configureQueryParser } from '@root/utils/queryParser';
import { DROUGHT, FLOOD, INCIDENT, ValidationStatusValue } from '@wfp-dmp/interfaces';
import { AxiosError } from 'axios';
import request from 'supertest';
import { Repository } from 'typeorm';

import { KoboService } from '../kobo.service';
import { droughtMock } from './__mocks__/drought';
import { floodMock } from './__mocks__/flood';
import { incidentMock } from './__mocks__/incident';
import { patchValidationStatusMock } from './__mocks__/patchValidationStatus';

// floodMock is in province 24, droughtMock in 10 and incidentMock in 05.
const FLOOD_PROVINCE = '24';
const OTHER_PROVINCE = '10';
const ID = '815732335';

const koboError = (status: number) =>
  new AxiosError(
    `Request failed with status code ${status}`,
    'ERR_BAD_REQUEST',
    undefined,
    undefined,
    {
      status,
      statusText: status === 404 ? 'Not Found' : 'Error',
      data: {},
      headers: {},
      config: { headers: {} },
    } as AxiosError['response'],
  );

describe('KoboController authorization', () => {
  let app: INestApplication;
  let userRepository: Repository<User>;
  let authService: AuthService;
  let userFactory: UserFactory;
  let koboService: KoboService;
  let httpService: HttpService;

  const tokenFor = async (roles: string[], province?: string) => {
    const user = await userFactory.createOne({ roles, province });

    return authService.createAccessToken(user, 10000);
  };

  // Kobo answers every single-record request with the flood record of province 24.
  const mockKoboRecord = () =>
    jest.spyOn(httpService.axiosRef, 'get').mockResolvedValue({ data: floodMock } as never);

  beforeEach(async () => {
    // No request may reach Kobo: every HTTP client is replaced by mocks.
    httpService = { axiosRef: { get: jest.fn(), patch: jest.fn() } } as unknown as HttpService;
    const testingModule: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(HttpService)
      .useValue(httpService)
      .compile();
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
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET form', () => {
    it('returns the record to a PCDM of its province', async () => {
      const getSpy = mockKoboRecord();
      const token = await tokenFor(['pcdm'], FLOOD_PROVINCE);

      await request(app.getHttpServer())
        .get(`/kobo/form/${FLOOD}/${ID}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
      expect(getSpy).toHaveBeenCalledWith(expect.stringMatching(new RegExp(`/data/${ID}\\.json$`)));
    });

    it('returns 404 to a PCDM of another province', async () => {
      mockKoboRecord();
      const token = await tokenFor(['pcdm'], OTHER_PROVINCE);

      await request(app.getHttpServer())
        .get(`/kobo/form/${FLOOD}/${ID}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(404);
    });

    it.each(['pcdm', 'ncdm'])('returns 404 to a %s when Kobo has no such record', async (role) => {
      jest.spyOn(httpService.axiosRef, 'get').mockRejectedValue(koboError(404));
      const token = await tokenFor([role], role === 'pcdm' ? FLOOD_PROVINCE : undefined);

      await request(app.getHttpServer())
        .get(`/kobo/form/${FLOOD}/${ID}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(404);
    });

    it.each(['pcdm', 'ncdm'])('does not hide a Kobo outage from a %s as a 404', async (role) => {
      jest.spyOn(httpService.axiosRef, 'get').mockRejectedValue(koboError(503));
      const token = await tokenFor([role], role === 'pcdm' ? FLOOD_PROVINCE : undefined);

      await request(app.getHttpServer())
        .get(`/kobo/form/${FLOOD}/${ID}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(500);
    });

    it('rejects an id that would change the Kobo path, without calling Kobo', async () => {
      const getSpy = mockKoboRecord();
      const token = await tokenFor(['ncdm']);

      await request(app.getHttpServer())
        .get(`/kobo/form/${FLOOD}/..%2F..%2Fother-asset%2Fdata%3F`)
        .set('Authorization', `Bearer ${token}`)
        .expect(400);
      expect(getSpy).not.toHaveBeenCalled();
    });
  });

  describe('PATCH form validation status', () => {
    const body = (id = ID) => ({
      disasterType: FLOOD,
      id,
      validationStatusValue: ValidationStatusValue.approved,
    });

    it('lets a PCDM change the status of a record of their province', async () => {
      mockKoboRecord();
      const patchSpy = jest
        .spyOn(koboService, 'patchValidationStatus')
        .mockImplementation(patchValidationStatusMock);
      const token = await tokenFor(['pcdm'], FLOOD_PROVINCE);

      await request(app.getHttpServer())
        .patch('/kobo/form/validationStatus')
        .set('Authorization', `Bearer ${token}`)
        .send(body())
        .expect(200);
      expect(patchSpy).toHaveBeenCalledWith(FLOOD, ID, ValidationStatusValue.approved);
    });

    it('returns 404 to a PCDM of another province and leaves the record unchanged', async () => {
      mockKoboRecord();
      const patchSpy = jest.spyOn(koboService, 'patchValidationStatus');
      const koboPatchSpy = jest.spyOn(httpService.axiosRef, 'patch');
      const token = await tokenFor(['pcdm'], OTHER_PROVINCE);

      await request(app.getHttpServer())
        .patch('/kobo/form/validationStatus')
        .set('Authorization', `Bearer ${token}`)
        .send(body())
        .expect(404);
      expect(patchSpy).not.toHaveBeenCalled();
      expect(koboPatchSpy).not.toHaveBeenCalled();
    });

    it('returns 404 to a PCDM when Kobo reports the record as missing', async () => {
      jest.spyOn(httpService.axiosRef, 'get').mockRejectedValue(koboError(404));
      const patchSpy = jest.spyOn(koboService, 'patchValidationStatus');
      const token = await tokenFor(['pcdm'], FLOOD_PROVINCE);

      await request(app.getHttpServer())
        .patch('/kobo/form/validationStatus')
        .set('Authorization', `Bearer ${token}`)
        .send(body())
        .expect(404);
      expect(patchSpy).not.toHaveBeenCalled();
    });

    it('does not hide a Kobo outage as a missing record', async () => {
      jest.spyOn(httpService.axiosRef, 'get').mockRejectedValue(koboError(503));
      const patchSpy = jest.spyOn(koboService, 'patchValidationStatus');
      const token = await tokenFor(['pcdm'], FLOOD_PROVINCE);

      await request(app.getHttpServer())
        .patch('/kobo/form/validationStatus')
        .set('Authorization', `Bearer ${token}`)
        .send(body())
        .expect(500);
      expect(patchSpy).not.toHaveBeenCalled();
    });

    it('returns 403 to a user without a DMP role', async () => {
      const patchSpy = jest.spyOn(koboService, 'patchValidationStatus');
      const token = await tokenFor([]);

      await request(app.getHttpServer())
        .patch('/kobo/form/validationStatus')
        .set('Authorization', `Bearer ${token}`)
        .send(body())
        .expect(403);
      expect(patchSpy).not.toHaveBeenCalled();
    });

    it.each(['../../other-asset/data/7', '7?x=', '7/../8', 'abc', ''])(
      'rejects the id %p without calling Kobo',
      async (id) => {
        const koboPatchSpy = jest.spyOn(httpService.axiosRef, 'patch');
        const token = await tokenFor(['ncdm']);

        await request(app.getHttpServer())
          .patch('/kobo/form/validationStatus')
          .set('Authorization', `Bearer ${token}`)
          .send(body(id))
          .expect(400);
        expect(koboPatchSpy).not.toHaveBeenCalled();
      },
    );
  });

  describe('PATCH form fields', () => {
    const patchFlood = async (token: string, data: Record<string, unknown>, id = ID) =>
      request(app.getHttpServer())
        .patch(`/kobo/form/${FLOOD}/${id}`)
        .set('Authorization', `Bearer ${token}`)
        .send(data);

    it('lets a PCDM edit a record of their province', async () => {
      mockKoboRecord();
      const patchSpy = jest.spyOn(koboService, 'patchForm').mockResolvedValue(201);
      const token = await tokenFor(['pcdm'], FLOOD_PROVINCE);
      const data = {
        'g2/Province': FLOOD_PROVINCE,
        'g2/District': '2401',
        'g3/g3_1/g3_2/NumFamAff': '10',
      };

      const response = await patchFlood(token, data);

      expect(response.status).toBe(200);
      expect(patchSpy).toHaveBeenCalledWith(FLOOD, ID, data);
    });

    it('lets a PCDM send location codes as numbers inside their province', async () => {
      mockKoboRecord();
      const patchSpy = jest.spyOn(koboService, 'patchForm').mockResolvedValue(201);
      const token = await tokenFor(['pcdm'], FLOOD_PROVINCE);
      const data = { 'g2/Province': 24, 'g2/District': 2401, 'g2/Commune': 240103 };

      const response = await patchFlood(token, data);

      expect(response.status).toBe(200);
      expect(patchSpy).toHaveBeenCalledWith(FLOOD, ID, data);
    });

    it.each([FLOOD, DROUGHT, INCIDENT] as const)(
      'returns 404 to a PCDM editing a %s record of another province',
      async (disasterType) => {
        const records = { [FLOOD]: floodMock, [DROUGHT]: droughtMock, [INCIDENT]: incidentMock };
        jest
          .spyOn(httpService.axiosRef, 'get')
          .mockResolvedValue({ data: records[disasterType] } as never);
        const patchSpy = jest.spyOn(koboService, 'patchForm');
        const koboPatchSpy = jest.spyOn(httpService.axiosRef, 'patch');
        const token = await tokenFor(['pcdm'], '99');

        await request(app.getHttpServer())
          .patch(`/kobo/form/${disasterType}/${ID}`)
          .set('Authorization', `Bearer ${token}`)
          .send({})
          .expect(404);
        expect(patchSpy).not.toHaveBeenCalled();
        expect(koboPatchSpy).not.toHaveBeenCalled();
      },
    );

    it.each([
      { 'g2/Province': OTHER_PROVINCE },
      { 'g2/District': '1004' },
      { 'g2/Commune': '100402' },
      { 'g2/village': '24010301 10040201' },
    ])('returns 403 to a PCDM moving a record out of their province: %p', async (data) => {
      mockKoboRecord();
      const patchSpy = jest.spyOn(koboService, 'patchForm');
      const token = await tokenFor(['pcdm'], FLOOD_PROVINCE);

      const response = await patchFlood(token, data);

      expect(response.status).toBe(403);
      expect(patchSpy).not.toHaveBeenCalled();
    });

    it('lets an NCDM change the location of a record', async () => {
      const patchSpy = jest.spyOn(koboService, 'patchForm').mockResolvedValue(201);
      const token = await tokenFor(['ncdm']);
      const data = { 'g2/Province': OTHER_PROVINCE, 'g2/District': '1004' };

      const response = await patchFlood(token, data);

      expect(response.status).toBe(200);
      expect(patchSpy).toHaveBeenCalledWith(FLOOD, ID, data);
    });

    it.each([
      { _validation_status: { uid: 'validation_status_approved' } },
      { _submitted_by: 'someone' },
      { 'not/a/field': '1' },
      { 'g3/g3_1/g3_2/NumFamAff': 'ten' },
      { 'g3/g3_1/g3_2/NumFamAff': { $gt: 0 } },
    ])('rejects a body that is not an editable form field: %p', async (data) => {
      const patchSpy = jest.spyOn(koboService, 'patchForm');
      const token = await tokenFor(['ncdm']);

      const response = await patchFlood(token, data);

      expect(response.status).toBe(400);
      expect(patchSpy).not.toHaveBeenCalled();
    });

    it('rejects a non-numeric id in the path', async () => {
      const patchSpy = jest.spyOn(koboService, 'patchForm');
      const token = await tokenFor(['ncdm']);

      const response = await patchFlood(token, { 'g3/g3_1/g3_2/NumFamAff': '10' }, 'abc');

      expect(response.status).toBe(400);
      expect(patchSpy).not.toHaveBeenCalled();
    });

    it('returns 403 to a user without a DMP role', async () => {
      const patchSpy = jest.spyOn(koboService, 'patchForm');
      const token = await tokenFor([]);

      const response = await patchFlood(token, { 'g3/g3_1/g3_2/NumFamAff': '10' });

      expect(response.status).toBe(403);
      expect(patchSpy).not.toHaveBeenCalled();
    });
  });
});
