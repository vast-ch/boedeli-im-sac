// Which events to show: the filters the visitor picked, as plain data, so
// they fit in the URL and the Node tests can run them.

import { daysBetween } from './dates.ts';

import type { Activity, ClubEvent, Group } from './types.ts';

export interface Filters {
  /** Words to find in the title, leader, place, grade or text. */
  q: string;
  activities: Activity[];
  groups: Group[];
  /** Led by one of these, by the name as the club writes it. */
  leaders: string[];
  /** Only those you can still sign up for: published and not booked out. */
  open: boolean;
  /** Only those of two days or more. */
  multiDay: boolean;
  /** Only the starred ones. */
  starred: boolean;
  /** Only the ones you ticked as interested. */
  interested: boolean;
  /** Also those that are over. */
  past: boolean;
  /** Only these events, past or not: a list someone shared (?ids=). */
  ids: string[];
}

export const NO_FILTERS: Filters = {
  q: '',
  activities: [],
  groups: [],
  leaders: [],
  open: false,
  multiDay: false,
  starred: false,
  interested: false,
  past: false,
  ids: [],
};

/** "Schnee schuh" finds "Schneeschuhtour", "ö" finds "oe" and the other way. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function haystack(event: ClubEvent): string {
  return normalize(
    [
      event.title,
      event.grade,
      event.leader?.name,
      event.meetingPoint,
      event.description,
    ]
      .filter(Boolean)
      .join(' '),
  );
}

export const isMultiDay = (event: ClubEvent) =>
  daysBetween(event.start, event.end) > 1;

/** Over: it ended before today. */
export const isPast = (event: ClubEvent, today: string) => event.end < today;

/** You can still sign up: it's out, not booked out, not past its deadline. */
export function canSignUp(event: ClubEvent, today: string): boolean {
  return (
    event.published &&
    !event.full &&
    !isPast(event, today) &&
    (!event.signUpBy || event.signUpBy >= today)
  );
}

export function applyFilters(
  events: readonly ClubEvent[],
  filters: Filters,
  today: string,
  starred: ReadonlySet<string> = new Set(),
  interested: ReadonlySet<string> = new Set(),
): ClubEvent[] {
  const words = normalize(filters.q).split(' ').filter(Boolean);

  const only = filters.ids.length ? new Set(filters.ids) : undefined;

  return events.filter((event) => {
    if (only && !only.has(event.id)) return false;
    // A shared list shows what was shared, over or not
    if (!only && !filters.past && isPast(event, today)) return false;
    if (filters.starred && !starred.has(event.id)) return false;
    if (filters.interested && !interested.has(event.id)) return false;
    if (filters.open && !canSignUp(event, today)) return false;
    if (filters.multiDay && !isMultiDay(event)) return false;

    if (
      filters.activities.length &&
      !filters.activities.some((a) => event.activities.includes(a))
    ) {
      return false;
    }

    if (
      filters.groups.length &&
      !filters.groups.some((g) => event.groups.includes(g))
    ) {
      return false;
    }

    if (
      filters.leaders.length &&
      !filters.leaders.includes(event.leader?.name ?? '')
    ) {
      return false;
    }

    if (words.length) {
      const text = haystack(event);

      // Every word, anywhere: "ski zs" finds the harder ski tours
      if (!words.every((word) => text.includes(word))) return false;
    }

    return true;
  });
}

export interface MonthGroup {
  /** YYYY-MM */
  month: string;
  events: ClubEvent[];
}

/** By the month they start in, months and events in order. */
export function byMonth(events: readonly ClubEvent[]): MonthGroup[] {
  const months = new Map<string, ClubEvent[]>();
  const sorted = [...events].sort(
    (a, b) =>
      a.start.localeCompare(b.start) ||
      (a.startTime ?? '').localeCompare(b.startTime ?? ''),
  );

  for (const event of sorted) {
    const month = event.start.slice(0, 7);

    months.set(month, [...(months.get(month) ?? []), event]);
  }

  return [...months].map(([month, list]) => ({ month, events: list }));
}

/** How many events of each activity (or leader...) the other filters leave. */
export function countBy<T extends string>(
  events: readonly ClubEvent[],
  pick: (event: ClubEvent) => readonly T[],
): Map<T, number> {
  const counts = new Map<T, number>();

  for (const event of events) {
    for (const key of pick(event)) counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return counts;
}

// --- The URL: ?q=&act=ski,hiking&grp=jo&lead=Jost+Beatrice&open=1&ids=1,2 --

export function filtersToParams(filters: Filters, params: URLSearchParams) {
  const set = (key: string, value: string | undefined) => {
    if (value) params.set(key, value);
    else params.delete(key);
  };

  set('q', filters.q.trim() || undefined);
  set('act', filters.activities.join(',') || undefined);
  set('grp', filters.groups.join(',') || undefined);
  set('lead', filters.leaders.join(',') || undefined);
  set('open', filters.open ? '1' : undefined);
  set('multi', filters.multiDay ? '1' : undefined);
  set('star', filters.starred ? '1' : undefined);
  set('interested', filters.interested ? '1' : undefined);
  set('past', filters.past ? '1' : undefined);
  set('ids', filters.ids.join(',') || undefined);
}

/**
 * A link to exactly these events (?ids=1014,939), for someone else: their own
 * stars mean nothing to them, so the list goes in the link instead.
 */
export function shareListUrl(
  href: string,
  ids: readonly string[],
  lang?: string,
): string {
  const url = new URL(href);

  url.search = '';
  url.hash = '';
  url.searchParams.set('ids', ids.join(','));
  if (lang) url.searchParams.set('lang', lang);

  return url.href;
}

export function filtersFromParams(
  params: URLSearchParams,
  known: { activities: readonly string[]; groups: readonly string[] },
): Filters {
  const list = <T extends string>(key: string, allowed: readonly string[]) =>
    (params.get(key) ?? '')
      .split(',')
      .filter((value): value is T => allowed.includes(value));

  return {
    q: params.get('q') ?? '',
    activities: list<Activity>('act', known.activities),
    groups: list<Group>('grp', known.groups),
    // Any name: the data may not be loaded yet, and an unknown one shows none
    leaders: (params.get('lead') ?? '').split(',').filter(Boolean),
    open: params.get('open') === '1',
    multiDay: params.get('multi') === '1',
    starred: params.get('star') === '1',
    interested: params.get('interested') === '1',
    past: params.get('past') === '1',
    ids: (params.get('ids') ?? '')
      .split(',')
      .filter((id) => /^[\w-]+$/.test(id)),
  };
}
