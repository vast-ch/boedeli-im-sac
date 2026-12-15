// The club's German dates, e.g.
//   "Mo 28. Dezember 2026 19:00 Uhr"
//   "Fr 15. - So. 17. Januar 2027"
//   "Do 31. Dezember - Fr. 1. Januar 2027"
//   "Mi 6. Januar 2027 16:00 - 18:00 Uhr"
// as first and last day (YYYY-MM-DD) and times (HH:MM).

const MONTHS: Record<string, number> = {
  januar: 1,
  jan: 1,
  februar: 2,
  feb: 2,
  märz: 3,
  maerz: 3,
  mär: 3,
  april: 4,
  apr: 4,
  mai: 5,
  juni: 6,
  jun: 6,
  juli: 7,
  jul: 7,
  august: 8,
  aug: 8,
  september: 9,
  sept: 9,
  sep: 9,
  oktober: 10,
  okt: 10,
  november: 11,
  nov: 11,
  dezember: 12,
  dez: 12,
};

export interface ParsedDate {
  start: string;
  end: string;
  startTime?: string;
  endTime?: string;
}

interface Side {
  day?: number;
  month?: number;
  year?: number;
}

const pad = (n: number) => String(n).padStart(2, '0');

export const isoDay = (y: number, m: number, d: number) =>
  `${y}-${pad(m)}-${pad(d)}`;

function time(raw: string): string {
  const [h, m] = raw.split(/[:.]/);

  return `${pad(Number(h))}:${m}`;
}

/** One side of a range: "Fr. 1. Januar 2027", "Fr 15.", "So. 17. Januar". */
function side(text: string): Side {
  const out: Side = {};
  const day = /(\d{1,2})\./.exec(text);

  if (day) out.day = Number(day[1]);

  for (const word of text.toLowerCase().match(/\p{L}+/gu) ?? []) {
    if (MONTHS[word]) out.month = MONTHS[word];
  }

  const year = /\b(20\d{2})\b/.exec(text);

  if (year) out.year = Number(year[1]);

  return out;
}

export function parseGermanDate(raw: string): ParsedDate | undefined {
  const text = raw.replace(/\s+/g, ' ').trim();

  // Times first, then they're out of the way: "16:00 Uhr", "16:00 - 18:00 Uhr"
  const times = [...text.matchAll(/\b(\d{1,2}[:.]\d{2})\b/g)].map((m) =>
    time(m[1]!),
  );
  const dates = text.replace(/\b\d{1,2}[:.]\d{2}\b/g, '').replace(/Uhr/g, '');
  const [left = '', right] = dates.split(/\s[-–]\s/, 2);
  const a = side(left);
  const b = right ? side(right) : {};

  const day2 = b.day ?? a.day;
  const month2 = b.month ?? a.month;
  const year2 = b.year ?? a.year;

  if (!a.day || !month2 || !year2 || !day2) return undefined;

  const month1 = a.month ?? month2;
  // "Do 31. Dezember - Fr. 1. Januar 2027": the year is the end's, less one
  const year1 = a.year ?? (month1 > month2 ? year2 - 1 : year2);

  return {
    start: isoDay(year1, month1, a.day),
    end: isoDay(year2, month2, day2),
    startTime: times[0],
    endTime: times[1],
  };
}

/** "27.1.2027", "27. Januar 2027" -> 2027-01-27 */
export function parseDeadline(raw: string): string | undefined {
  const numeric = /(\d{1,2})\.\s*(\d{1,2})\.\s*(20\d{2})/.exec(raw);

  if (numeric) {
    return isoDay(Number(numeric[3]), Number(numeric[2]), Number(numeric[1]));
  }

  return parseGermanDate(raw)?.start;
}

/** Days from `from` to `to` (YYYY-MM-DD), counting both: 1 for one day. */
export function daysBetween(from: string, to: string): number {
  const ms = Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`);

  return Math.round(ms / 86_400_000) + 1;
}

/** The day after (YYYY-MM-DD): an all-day event ends there in iCalendar. */
export function nextDay(day: string): string {
  const d = new Date(`${day}T00:00:00Z`);

  d.setUTCDate(d.getUTCDate() + 1);

  return d.toISOString().slice(0, 10);
}

/** Today in Switzerland, YYYY-MM-DD. */
export function todayInZurich(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Zurich',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}
