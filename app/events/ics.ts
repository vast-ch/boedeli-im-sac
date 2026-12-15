// iCalendar (RFC 5545) for one event, a starred list, or a whole feed to
// subscribe to. Plain TypeScript: the scraper writes the feeds with it, the
// app the downloads.

import { nextDay } from './dates.ts';

import type { ClubEvent } from './types.ts';

export interface IcsOptions {
  /** The calendar's name in the calendar app. */
  name: string;
  /** Where an event lives in the app: `${appUrl}?event=<id>`. */
  appUrl: string;
  /** Text for the labels in the description, e.g. { grade: 'Kategorie' }. */
  labels?: Partial<Record<Label, string>>;
  now?: Date;
}

type Label = 'grade' | 'leader' | 'meetingPoint' | 'cost' | 'details' | 'full';

const LABELS: Record<Label, string> = {
  grade: 'Kategorie',
  leader: 'Leitung',
  meetingPoint: 'Treffpunkt',
  cost: 'Kosten',
  details: 'Details und Anmeldung',
  full: 'ausgebucht',
};

// Switzerland's time, so a "19:00" stays 19:00 wherever the phone is
const ZURICH = [
  'BEGIN:VTIMEZONE',
  'TZID:Europe/Zurich',
  'BEGIN:DAYLIGHT',
  'TZOFFSETFROM:+0100',
  'TZOFFSETTO:+0200',
  'TZNAME:CEST',
  'DTSTART:19700329T020000',
  'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
  'END:DAYLIGHT',
  'BEGIN:STANDARD',
  'TZOFFSETFROM:+0200',
  'TZOFFSETTO:+0100',
  'TZNAME:CET',
  'DTSTART:19701025T030000',
  'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
  'END:STANDARD',
  'END:VTIMEZONE',
];

export function escapeText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/** Lines of at most 75 octets, continued with a space (RFC 5545 3.1). */
export function fold(line: string): string {
  const encoder = new TextEncoder();

  if (encoder.encode(line).length <= 75) return line;

  const parts: string[] = [];
  let current = '';
  let size = 0;

  for (const char of line) {
    const bytes = encoder.encode(char).length;
    const limit = parts.length === 0 ? 75 : 74;

    if (size + bytes > limit) {
      parts.push(current);
      current = '';
      size = 0;
    }

    current += char;
    size += bytes;
  }

  parts.push(current);

  return parts.join('\r\n ');
}

const compact = (day: string) => day.replace(/-/g, '');
const clock = (time: string) => `${time.replace(':', '')}00`;

function stamp(now: Date): string {
  return `${now.toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`;
}

export function eventUrl(appUrl: string, event: ClubEvent): string {
  const url = new URL(appUrl);

  url.searchParams.set('event', event.id);

  return url.toString();
}

function description(event: ClubEvent, options: IcsOptions): string {
  const label = { ...LABELS, ...options.labels };
  const lines: string[] = [];

  if (event.full) lines.push(`(${label.full})`);
  if (event.grade) lines.push(`${label.grade}: ${event.grade}`);

  if (event.leader) {
    const how = [...event.leader.emails, ...event.leader.phones].join(', ');

    lines.push(`${label.leader}: ${event.leader.name}${how ? `, ${how}` : ''}`);
  }

  if (event.meetingPoint) {
    lines.push(`${label.meetingPoint}: ${event.meetingPoint}`);
  }
  if (event.cost) lines.push(`${label.cost}: ${event.cost}`);
  if (event.description) lines.push('', event.description);

  lines.push('', `${label.details}: ${eventUrl(options.appUrl, event)}`);

  return lines.join('\n');
}

function vevent(event: ClubEvent, options: IcsOptions, now: Date): string[] {
  const lines = [
    'BEGIN:VEVENT',
    `UID:${event.id}@belay-the-date`,
    `DTSTAMP:${stamp(now)}`,
  ];

  if (event.startTime) {
    lines.push(
      `DTSTART;TZID=Europe/Zurich:${compact(event.start)}T${clock(event.startTime)}`,
    );

    // An end time only when the club gives one; none means "starts then"
    if (event.endTime) {
      lines.push(
        `DTEND;TZID=Europe/Zurich:${compact(event.end)}T${clock(event.endTime)}`,
      );
    }
  } else {
    lines.push(
      `DTSTART;VALUE=DATE:${compact(event.start)}`,
      `DTEND;VALUE=DATE:${compact(nextDay(event.end))}`,
    );
  }

  lines.push(`SUMMARY:${escapeText(event.title)}`);

  if (event.meetingPoint) {
    lines.push(`LOCATION:${escapeText(event.meetingPoint)}`);
  }

  lines.push(
    `DESCRIPTION:${escapeText(description(event, options))}`,
    `URL:${eventUrl(options.appUrl, event)}`,
  );

  if (event.full) lines.push('STATUS:TENTATIVE');

  lines.push('END:VEVENT');

  return lines;
}

export function toIcs(events: ClubEvent[], options: IcsOptions): string {
  const now = options.now ?? new Date();
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//vast.ch//Belay the Date//DE',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeText(options.name)}`,
    'X-WR-TIMEZONE:Europe/Zurich',
    // Subscribed: look again twice a day
    'REFRESH-INTERVAL;VALUE=DURATION:PT12H',
    'X-PUBLISHED-TTL:PT12H',
    ...ZURICH,
    ...events.flatMap((event) => vevent(event, options, now)),
    'END:VCALENDAR',
  ];

  return `${lines.map(fold).join('\r\n')}\r\n`;
}

/** "Add to Google Calendar" for one event. */
export function googleCalendarUrl(event: ClubEvent, appUrl: string): string {
  const dates = event.startTime
    ? `${compact(event.start)}T${clock(event.startTime)}/${compact(event.end)}T${clock(event.endTime ?? event.startTime)}`
    : `${compact(event.start)}/${compact(nextDay(event.end))}`;
  const url = new URL('https://calendar.google.com/calendar/render');

  url.searchParams.set('action', 'TEMPLATE');
  url.searchParams.set('text', event.title);
  url.searchParams.set('dates', dates);
  url.searchParams.set('ctz', 'Europe/Zurich');
  url.searchParams.set('details', description(event, { name: '', appUrl }));
  if (event.meetingPoint) url.searchParams.set('location', event.meetingPoint);

  return url.toString();
}
