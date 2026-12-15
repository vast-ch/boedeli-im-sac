// A small, fixed slice of the club's year for the tests: a booked-out week,
// a tour with the online form, one not announced yet, a past one, a group's.

import type { ClubEvent, EventData } from '../../app/events/types.ts';

const base = {
  activities: [],
  groups: ['sektion'],
  published: true,
  full: false,
  waitlist: false,
  signUpOnline: false,
  signUpAsks: [],
  sources: ['jahresprogramm', 'ausschreibungen'],
} satisfies Partial<ClubEvent>;

export const EVENTS: ClubEvent[] = [
  {
    ...base,
    id: '900',
    sacId: 900,
    title: 'Altjahrshöck',
    start: '2026-12-01',
    end: '2026-12-01',
    startTime: '19:00',
    dateText: 'Di 1. Dezember 2026 19:00 Uhr',
    activities: ['social'],
  },
  {
    ...base,
    id: '1014',
    sacId: 1014,
    title: "Schneeschuhtour wo's am Schönsten ist",
    start: '2027-01-10',
    end: '2027-01-10',
    dateText: 'So 10. Januar 2027',
    grade: 'SS/max. WT3',
    activities: ['snowshoe'],
    groups: ['sektion', 'jeudisten'],
    leader: {
      name: 'Balmer Monika',
      emails: ['monika@example.ch'],
      phones: ['+41 79 000 00 00'],
    },
    meetingPoint: 'Bahnhof Interlaken Ost',
    cost: 'Reisespesen',
    description: 'Abendberg im Diemtigtal',
    signUpOnline: true,
    signUpAsks: ['ich kann fahren'],
  },
  {
    ...base,
    id: '1222',
    sacId: 1222,
    title: 'Skitourenwoche Langtaufer (Vinschgau, It)',
    start: '2027-02-28',
    end: '2027-03-05',
    dateText: 'So 28. Februar - Fr. 5. März 2027',
    grade: 'S/ZS*',
    activities: ['ski'],
    full: true,
    pdf: 'https://sac-interlaken.ch/dokumente/ausschreibungen/1222/x.pdf',
  },
  {
    ...base,
    id: '2027-07-30-galenstock',
    title: 'Galenstock',
    start: '2027-07-30',
    end: '2027-07-31',
    dateText: 'Fr 30. - Sa. 31. Juli 2027',
    grade: 'H/WS+',
    activities: ['alpine'],
    published: false,
    sources: ['jahresprogramm'],
    leader: { name: 'Muster Hans', emails: [], phones: [] },
  },
  {
    ...base,
    id: '2027-01-14-chuemattentrail',
    title: 'Von der Vorsass über den Chüemattentrail nach Waldegg',
    start: '2027-01-14',
    end: '2027-01-14',
    dateText: 'Do 14. Januar 2027',
    grade: 'W/T2',
    activities: ['hiking'],
    groups: ['jeudisten'],
    sources: ['jeudisten'],
  },
];

export const DATA: EventData = {
  scrapedAt: '2026-12-15T06:00:00.000Z',
  events: EVENTS,
};

export const TODAY = '2026-12-15';
