import { HttpService } from '@nestjs/axios';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@root/app.module';
import { configureQueryParser } from '@root/utils/queryParser';
import { AxiosError } from 'axios';
import request from 'supertest';

// PARTNER_API_KEYS is "testpartner:TO_FILL" in .env.test.rc.
const API_KEY = 'TO_FILL';
const PATH = '/partners/flood-affected-villages';
const VALID_RANGE = { startDate: '2026-08-01', endDate: '2026-08-07' };

describe('PartnersController', () => {
  let app: INestApplication;
  const get = jest.fn();

  beforeAll(async () => {
    // No request may reach Kobo: every HTTP client is replaced by mocks.
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(HttpService)
      .useValue({ axiosRef: { get, patch: jest.fn() } })
      .compile();
    app = moduleRef.createNestApplication();
    configureQueryParser(app);
    await app.init();
  });

  beforeEach(() => {
    get.mockReset().mockResolvedValue({
      data: {
        count: 1,
        next: null,
        previous: null,
        results: [{ _id: 1, 'g2/Date_Dis': '2026-08-05', 'g2/village': '1020101' }],
      },
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns the affected villages to a partner, without a staff login', async () => {
    const response = await request(app.getHttpServer())
      .get(PATH)
      .query({ ...VALID_RANGE, lastSyncTime: '2026-08-06T01:00:00Z' })
      .set('x-api-key', API_KEY)
      .expect(200);

    expect(response.body).toEqual([
      {
        gazetteerCode: '01020101',
        gazetteerLevel: 'village',
        communeCode: '010201',
        floodAffected: true,
        disasterDate: '2026-08-05',
        submissionId: 1,
      },
    ]);
  });

  // An unencoded "+07:00" reaches the server with a space instead of the "+".
  it.each(['', '2026-08-06T01:00:00 07:00'])('ignores lastSyncTime %p', async (lastSyncTime) => {
    await request(app.getHttpServer())
      .get(PATH)
      .query({ ...VALID_RANGE, lastSyncTime })
      .set('x-api-key', API_KEY)
      .expect(200);
  });

  it('accepts a range of one year', async () => {
    await request(app.getHttpServer())
      .get(PATH)
      .query({ startDate: '2028-01-01', endDate: '2029-01-01' })
      .set('x-api-key', API_KEY)
      .expect(200);
  });

  it.each([undefined, '', 'wrong', 'testpartner'])('rejects the API key %p', async (apiKey) => {
    const req = request(app.getHttpServer()).get(PATH).query(VALID_RANGE);
    if (apiKey !== undefined) void req.set('x-api-key', apiKey);

    await req.expect(401);
    expect(get).not.toHaveBeenCalled();
  });

  it.each([
    ['a missing end date', { startDate: '2026-08-01' }],
    ['a date with a time', { ...VALID_RANGE, startDate: '2026-08-01T00:00:00Z' }],
    ['a date that does not exist', { ...VALID_RANGE, endDate: '2026-02-30' }],
    ['a range longer than a year', { startDate: '2025-08-01', endDate: '2026-08-03' }],
    ['an inverted range', { startDate: '2026-08-07', endDate: '2026-08-01' }],
  ])('rejects %s', async (_case, query) => {
    await request(app.getHttpServer()).get(PATH).query(query).set('x-api-key', API_KEY).expect(400);
    expect(get).not.toHaveBeenCalled();
  });

  it('answers 502 when Kobo fails', async () => {
    get.mockRejectedValue(new AxiosError('Request failed', 'ECONNRESET'));

    await request(app.getHttpServer())
      .get(PATH)
      .query(VALID_RANGE)
      .set('x-api-key', API_KEY)
      .expect(502);
  });
});
