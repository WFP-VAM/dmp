import { HttpService } from '@nestjs/axios';
import { ServiceUnavailableException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { FLOOD, koboKeys } from '@wfp-dmp/interfaces';

import { AssetId } from '../../kobo/constants';
import { PartnersService } from '../partners.service';

describe('PartnersService', () => {
  let partnersService: PartnersService;
  let httpService: HttpService;

  const buildFloodSubmission = (overrides: Record<string, unknown> = {}) => ({
    _id: 1,
    'g2/Date_Dis': '2026-08-05',
    'g2/village': '1020101 1020104',
    ...overrides,
  });

  beforeEach(async () => {
    const httpServiceMock = {
      axiosRef: {
        get: jest.fn().mockResolvedValue({
          data: {
            count: 1,
            next: null,
            previous: null,
            results: [buildFloodSubmission()],
          },
        }),
      },
    } as unknown as HttpService;

    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        PartnersService,
        {
          provide: HttpService,
          useValue: httpServiceMock,
        },
      ],
    }).compile();

    partnersService = moduleRef.get(PartnersService);
    httpService = moduleRef.get(HttpService);
  });

  it('always filters on approved validation status and the disaster date range', async () => {
    await partnersService.getFloodAffectedVillages('2026-08-01', '2026-08-07');

    const firstCall = (httpService.axiosRef.get as jest.Mock).mock.calls[0] as [unknown, unknown];
    const url = firstCall[0];
    const config = firstCall[1];

    expect(url).toBe(`assets/${AssetId[FLOOD]}/data.json`);
    expect(config).toMatchObject({
      params: {
        query: {
          '_validation_status.uid': 'validation_status_approved',
          [koboKeys[FLOOD].disasterDate]: { $gte: '2026-08-01', $lte: '2026-08-07' },
        },
      },
    });
  });

  it('expands one submission into one row per affected village, with the correct commune code', async () => {
    const result = await partnersService.getFloodAffectedVillages('2026-08-01', '2026-08-07');

    expect(result).toEqual([
      {
        gazetteerCode: '01020101',
        gazetteerLevel: 'village',
        communeCode: '010201',
        floodAffected: true,
        disasterDate: '2026-08-05',
        submissionId: 1,
      },
      {
        gazetteerCode: '01020104',
        gazetteerLevel: 'village',
        communeCode: '010201',
        floodAffected: true,
        disasterDate: '2026-08-05',
        submissionId: 1,
      },
    ]);
  });

  it.each([
    ['development', false],
    ['production', true],
  ])(
    'in %s, PARTNER_SKIP_APPROVAL_FILTER leaves the filter on: %p',
    async (nodeEnv, isFiltered) => {
      const savedEnv = { ...process.env };
      Object.assign(process.env, { NODE_ENV: nodeEnv, PARTNER_SKIP_APPROVAL_FILTER: 'true' });

      try {
        await partnersService.getFloodAffectedVillages('2026-08-01', '2026-08-07');
      } finally {
        process.env = savedEnv;
      }

      const [, config] = (httpService.axiosRef.get as jest.Mock).mock.calls[0] as [
        string,
        { params: { query: Record<string, unknown> } },
      ];
      expect('_validation_status.uid' in config.params.query).toBe(isFiltered);
    },
  );

  it('answers 503 without calling Kobo when the Kobo token is not set', async () => {
    const savedEnv = { ...process.env };
    process.env.KOBO_PUBLIC_API_TOKEN = '';

    try {
      await expect(
        partnersService.getFloodAffectedVillages('2026-08-01', '2026-08-07'),
      ).rejects.toThrow(ServiceUnavailableException);
    } finally {
      process.env = savedEnv;
    }
    expect(httpService.axiosRef.get).not.toHaveBeenCalled();
  });

  it('drops unknown village codes and submissions with no village list', async () => {
    (httpService.axiosRef.get as jest.Mock).mockResolvedValueOnce({
      data: {
        count: 2,
        next: null,
        previous: null,
        results: [
          buildFloodSubmission({ _id: 2, 'g2/village': '1020101 9999999' }),
          buildFloodSubmission({ _id: 3, 'g2/village': undefined }),
        ],
      },
    });

    const result = await partnersService.getFloodAffectedVillages('2026-08-01', '2026-08-07');

    expect(result).toEqual([
      expect.objectContaining({ gazetteerCode: '01020101', submissionId: 2 }),
    ]);
  });

  it('follows pagination to collect every approved submission', async () => {
    (httpService.axiosRef.get as jest.Mock)
      .mockResolvedValueOnce({
        data: {
          count: 2,
          next: 'https://eu.kobotoolbox.org/api/v2/assets/x/data.json?cursor=abc',
          previous: null,
          results: [buildFloodSubmission({ _id: 10 })],
        },
      })
      .mockResolvedValueOnce({
        data: {
          count: 2,
          next: null,
          previous: null,
          results: [buildFloodSubmission({ _id: 11, 'g2/village': '1020104' })],
        },
      });

    const result = await partnersService.getFloodAffectedVillages('2026-08-01', '2026-08-07');

    expect(httpService.axiosRef.get).toHaveBeenCalledTimes(2);
    expect(result.map((row) => row.submissionId)).toEqual([10, 10, 11]);
  });
});
