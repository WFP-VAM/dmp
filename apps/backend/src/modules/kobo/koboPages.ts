import { HttpService } from '@nestjs/axios';

const KOBO_PAGE_LIMIT = 1000;

interface KoboPage {
  next: string | null;
  results: unknown[];
}

/** Reads a Kobo list endpoint and follows its pagination, returning every result as one page. */
export const getAllKoboPages = async <T extends KoboPage>(
  httpService: HttpService,
  path: string,
  params?: Record<string, unknown>,
): Promise<T> => {
  const { data: firstPage } = await httpService.axiosRef.get<T>(path, {
    params: { ...params, limit: KOBO_PAGE_LIMIT },
  });

  const results = [...firstPage.results];
  let nextUrl = firstPage.next;

  while (nextUrl !== null) {
    const { data: nextPage } = await httpService.axiosRef.get<T>(nextUrl);

    results.push(...nextPage.results);
    nextUrl = nextPage.next;
  }

  return { ...firstPage, next: null, results };
};
