export type ReportRow = Record<string, string | string[] | number | undefined>;

/**
 * Sums the numeric columns of report rows and merges their villages. Other
 * columns come from the first row. A row only has the columns it has data for
 * (e.g. one per choice answered), so every row's columns are summed.
 */
export const sumReportRows = ([head, ...rest]: ReportRow[]): ReportRow => {
  const total: ReportRow = { ...head };
  rest.forEach(row => {
    Object.entries(row).forEach(([key, value]) => {
      const current = total[key];
      if (key === 'village') {
        total[key] = [current ?? [], value ?? []].flat().map(String);
      } else if (typeof value === 'number') {
        total[key] = typeof current === 'number' ? current + value : value;
      }
    });
  });

  return total;
};
