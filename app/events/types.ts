// One tour or event of SAC Interlaken, as the scraper (scripts/scrape.ts)
// writes it to public/data/events.json and the app reads it. Plain data: the
// Node scraper and the browser share this file.

/** What you do there. From the club's icons, else from the grade and title. */
export const ACTIVITIES = [
  'ski',
  'snowshoe',
  'alpine',
  'climbing',
  'bouldering',
  'ice',
  'hiking',
  'bike',
  'course',
  'cards',
  'social',
  'meeting',
] as const;

export type Activity = (typeof ACTIVITIES)[number];

/** Who it's for: the section, and its groups. */
export const GROUPS = [
  'sektion',
  'jeudisten',
  'grizzlis',
  'jo',
  'fabe',
] as const;

export type Group = (typeof GROUPS)[number];

export interface Contact {
  name: string;
  emails: string[];
  phones: string[];
}

export interface ClubEvent {
  /** Stable within a scrape: the club's id if it has one, else date + title. */
  id: string;
  /** The club's id: opens its Ausschreibung (and the sign-up form) there. */
  sacId?: number;
  title: string;
  /** First and last day, YYYY-MM-DD (the same for a one-day event). */
  start: string;
  end: string;
  /** Start and end time, HH:MM, when the club gives them. */
  startTime?: string;
  endTime?: string;
  /** The date as the club writes it, e.g. "Fr 15. - So. 17. Januar 2027". */
  dateText: string;
  /** The club's "Kategorie", e.g. "S/WS*", "SS/max. WT3", "Für alle". */
  grade?: string;
  activities: Activity[];
  groups: Group[];
  leader?: Contact;
  meetingPoint?: string;
  cost?: string;
  /** Plain text, paragraphs split by blank lines. */
  description?: string;
  /** The Ausschreibung as a PDF. */
  pdf?: string;
  /** The Ausschreibung is out: details, and maybe a form to sign up. */
  published: boolean;
  full: boolean;
  waitlist: boolean;
  /** The club's online sign-up form is there. */
  signUpOnline: boolean;
  /** "Anmeldung bis" as YYYY-MM-DD, when given. */
  signUpBy?: string;
  /** "Anmeldung an", when not the online form. */
  signUpTo?: string;
  /** What the form asks besides name and contact, e.g. "ich kann fahren". */
  signUpAsks: string[];
  /** Which pages of the club's site it came from. */
  sources: Source[];
}

export type Source =
  'jahresprogramm' | 'ausschreibungen' | 'jeudisten' | 'grizzlis' | 'fabe';

export interface EventData {
  /** When the scraper read the club's site, ISO 8601. */
  scrapedAt: string;
  events: ClubEvent[];
}

export const SAC_BASE = 'https://sac-interlaken.ch';

/** Where an Ausschreibung (with its sign-up form) lives: a POST of its id. */
export const AUSSCHREIBUNG_URL = `${SAC_BASE}/index.php/termine/ausschreibungen`;

/** The club's pages, for events that have no Ausschreibung id. */
export const SAC_PAGES: Record<Source, string> = {
  jahresprogramm: `${SAC_BASE}/index.php/programm/jahresprogramm?view=jahresprogramm`,
  ausschreibungen: `${SAC_BASE}/index.php/termine/ausschreibungen?view=ausschreibungen`,
  jeudisten: `${SAC_BASE}/index.php/termine/jeudisten-touren?view=jeudisten`,
  grizzlis: `${SAC_BASE}/index.php/termine/grizzli-aktuell?view=grizzlis`,
  fabe: `${SAC_BASE}/index.php/termine/fabe-kalender?view=fabe`,
};
