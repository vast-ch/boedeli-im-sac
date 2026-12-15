// Dates in the visitor's language: "Sa 9. Jan." or "Fr 15.–So 17. Jan.".
// Intl does the work, so every language gets its own order and words.

const at = (day: string) => new Date(`${day}T12:00:00Z`);

const cache = new Map<string, Intl.DateTimeFormat>();

function formatter(locale: string, options: Intl.DateTimeFormatOptions) {
  const key = `${locale}|${JSON.stringify(options)}`;
  let found = cache.get(key);

  if (!found) {
    found = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options });
    cache.set(key, found);
  }

  return found;
}

export function formatRange(
  locale: string,
  start: string,
  end: string,
  options: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  },
): string {
  const f = formatter(locale, options);

  return start === end
    ? f.format(at(start))
    : f.formatRange(at(start), at(end));
}

export const formatDay = (
  locale: string,
  day: string,
  options: Intl.DateTimeFormatOptions,
) => formatter(locale, options).format(at(day));

/** "Januar 2027" for "2027-01". */
export const formatMonth = (locale: string, month: string) =>
  formatter(locale, { month: 'long', year: 'numeric' }).format(
    at(`${month}-01`),
  );

/** The weeks of a month for a grid, Monday first: days as YYYY-MM-DD, null
 * for the gaps before the 1st and after the last. */
export function monthGrid(month: string): (string | null)[][] {
  const [year, m] = month.split('-').map(Number) as [number, number];
  const first = new Date(Date.UTC(year, m - 1, 1));
  const days = new Date(Date.UTC(year, m, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7;
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);

  for (let d = 1; d <= days; d++) {
    cells.push(`${month}-${String(d).padStart(2, '0')}`);
  }

  while (cells.length % 7) cells.push(null);

  const weeks: (string | null)[][] = [];

  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  return weeks;
}

/** "2027-01" -> "2027-02" (or back with -1). */
export function addMonths(month: string, delta: number): string {
  const [year, m] = month.split('-').map(Number) as [number, number];
  const d = new Date(Date.UTC(year, m - 1 + delta, 1));

  return d.toISOString().slice(0, 7);
}
