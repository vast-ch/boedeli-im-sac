// Reads SAC Interlaken's calendar pages and writes what the app shows:
//   public/data/events.json   every tour and event (app/events/types.ts)
//   public/calendar/*.ics      feeds to subscribe to: all, and per activity
//
//   pnpm scrape             read the club's site (6 pages, ~8 MB, sequential)
//   pnpm scrape --offline   only rewrite the feeds from events.json
//
// The club's site sends no CORS headers, so the browser can't read it: this
// runs before every build and once a day (.github/workflows/pages.yml).
//
// The pages:
//   Jahresprogramm   the whole year: date, title, grade, leader, club id
//   Ausschreibungen  the next ~5 months in full: text, costs, contacts, the
//                    sign-up form, booked out, the PDF
//   Termine          the next weeks: club ids for the Jeudisten and Grizzlis
//   Jeudisten, Grizzlis, FABE  the groups' own events, in full

import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

import * as cheerio from 'cheerio';

import { guessActivities, guessGroups } from '../app/events/classify.ts';
import { parseDeadline, parseGermanDate } from '../app/events/dates.ts';
import { toIcs } from '../app/events/ics.ts';
import { ACTIVITIES, SAC_BASE } from '../app/events/types.ts';

import type { Cheerio, CheerioAPI } from 'cheerio';
import type { AnyNode, Element } from 'domhandler';
import type {
  Activity,
  ClubEvent,
  Contact,
  EventData,
  Group,
  Source,
} from '../app/events/types.ts';

const OUT_JSON = 'public/data/events.json';
const OUT_ICS = 'public/calendar';
const APP_URL = 'https://vast-ch.github.io/boedeli-im-sac/';

const PAGES = {
  // The same as SAC_PAGES, and the Termine page
  jahresprogramm: `${SAC_BASE}/index.php/programm/jahresprogramm?view=jahresprogramm`,
  ausschreibungen: `${SAC_BASE}/index.php/termine/ausschreibungen?view=ausschreibungen`,
  termine: `${SAC_BASE}/index.php/termine?view=termine`,
  jeudisten: `${SAC_BASE}/index.php/termine/jeudisten-touren?view=jeudisten`,
  grizzlis: `${SAC_BASE}/index.php/termine/grizzli-aktuell?view=grizzlis`,
  fabe: `${SAC_BASE}/index.php/termine/fabe-kalender?view=fabe`,
} as const;

// The club's icons are inline PNGs; this is which is which, by a hash of the
// image. An icon that isn't here is reported and skipped.
const ICONS: Record<string, Activity | Group> = {
  '38e04071': 'sektion',
  '2a995c3d': 'jeudisten',
  '61d55a18': 'grizzlis',
  a9186a21: 'jo',
  b96b7d9a: 'ski',
  a10648b1: 'snowshoe',
  '1dc7ce9a': 'hiking',
  '06f7a78b': 'climbing',
  bc953da7: 'bouldering',
  '93dd2231': 'cards',
  // Two pictures of people at a table: both for get-togethers
  b8ff5a4b: 'social',
  fe4e9c14: 'social',
  e65f1465: 'course',
};

// Icons that say nothing we filter by (geocaching)
const IGNORED_ICONS = new Set(['ca544dbd']);

const isActivity = (value: string): value is Activity =>
  (ACTIVITIES as readonly string[]).includes(value);

const unknownIcons = new Map<string, string>();

async function fetchPage(url: string): Promise<CheerioAPI> {
  const response = await fetch(url, {
    headers: {
      'User-Agent':
        'boedeli-im-sac/1.0 (+https://github.com/vast-ch/boedeli-im-sac)',
    },
  });

  if (!response.ok) throw new Error(`${response.status} for ${url}`);

  return cheerio.load(await response.text());
}

const clean = (text: string | undefined) =>
  (text ?? '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Same event across pages: the day and the title's letters and digits. */
const keyOf = (start: string, title: string) =>
  `${start}|${title.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')}`;

/** <p> with <br>s as text: lines kept, blank lines between paragraphs. */
function textOf($: CheerioAPI, nodes: Cheerio<AnyNode>): string {
  return nodes
    .toArray()
    .map((node) => {
      const html = $(node).html() ?? '';
      const text = cheerio
        .load(html.replace(/<br\s*\/?>/gi, '\n'))
        .text()
        .replace(/\u00a0/g, ' ');

      return text
        .split('\n')
        .map((line) => line.replace(/[ \t]+/g, ' ').trim())
        .join('\n')
        .trim();
    })
    .filter(Boolean)
    .join('\n\n');
}

/** "Name, <a mailto>, <a tel> oder <a tel>" */
function contactOf($: CheerioAPI, cell: Cheerio<Element>): Contact {
  const emails = cell
    .find('a[href^="mailto:"]')
    .toArray()
    .map((a) => clean($(a).attr('href')).replace(/^mailto:/, ''));
  const phones = cell
    .find('a[href^="tel:"]')
    .toArray()
    .map((a) => clean($(a).attr('href')).replace(/^tel:/, ''));
  const name = clean(cell.clone().children('a').remove().end().text())
    .replace(/(,|\boder\b|\s)+$/g, '')
    .split(',')[0]!
    .trim();

  return { name, emails, phones };
}

function iconsOf($: CheerioAPI, scope: Cheerio<Element>, title: string) {
  const found: string[] = [];

  for (const img of scope.find('img').toArray()) {
    const src = $(img).attr('src') ?? '';
    const data = /^data:image\/\w+;base64,(.+)$/s.exec(src)?.[1];

    if (!data) continue;

    const hash = createHash('sha1')
      .update(Buffer.from(data.replace(/\s/g, ''), 'base64'))
      .digest('hex')
      .slice(0, 8);
    const meaning = ICONS[hash];

    if (meaning) found.push(meaning);
    else if (!IGNORED_ICONS.has(hash) && !unknownIcons.has(hash)) {
      unknownIcons.set(hash, title);
    }
  }

  return found;
}

// --- Jahresprogramm: a table, one row per event ----------------------------

function readJahresprogramm($: CheerioAPI): ClubEvent[] {
  const events: ClubEvent[] = [];

  for (const row of $('table.jahresprogrammOeffentlich tr').toArray()) {
    const cells = $(row).children('td');

    if (cells.length < 2) continue;

    const dateText = clean(cells.eq(0).text());
    const titleCell = cells.eq(1);
    const title =
      clean(titleCell.find('input[type="submit"]').attr('value')) ||
      clean(titleCell.text());
    const id = Number(titleCell.find('input[name="selektiert"]').attr('value'));
    const grade = clean(cells.eq(2).text()) || undefined;
    const leader = clean(cells.eq(3).text()) || undefined;
    const date = parseGermanDate(dateText);

    if (!date || !title) {
      console.warn(`Jahresprogramm: skipped "${dateText}" "${title}"`);
      continue;
    }

    events.push({
      id: Number.isFinite(id) && id > 0 ? String(id) : '',
      sacId: Number.isFinite(id) && id > 0 ? id : undefined,
      title,
      ...date,
      dateText,
      grade,
      activities: [],
      groups: [],
      leader: leader ? { name: leader, emails: [], phones: [] } : undefined,
      published: false,
      full: false,
      waitlist: false,
      signUpOnline: false,
      signUpAsks: [],
      sources: ['jahresprogramm'],
    });
  }

  return events;
}

// --- Ausschreibungen, Jeudisten, Grizzlis: one card per event --------------

function readCards($: CheerioAPI, source: Source): ClubEvent[] {
  const events: ClubEvent[] = [];

  for (const card of $('div.ausschreibungen > div').toArray()) {
    const $card = $(card);
    const title = clean(
      $card.children('div').first().find('h3').first().text(),
    );
    const datum = $card.children('div.datumpdf');
    const dateText = clean(datum.children('div').eq(0).text());
    const date = parseGermanDate(dateText);

    if (!title || !date) {
      if (title || dateText) {
        console.warn(`${source}: skipped "${dateText}" "${title}"`);
      }
      continue;
    }

    const status = clean(datum.text()).toLowerCase();
    const pdfHref = datum.find('a[href$=".pdf"]').attr('href');
    const fields = new Map<string, Cheerio<Element>>();

    for (const row of $card.children('table').find('tr').toArray()) {
      const [key, value] = $(row).children('td').toArray();

      if (key && value) {
        fields.set(
          clean($(key).text()).replace(/:$/, '').toLowerCase(),
          $(value),
        );
      }
    }

    const field = (name: string) => {
      const cell = fields.get(name);

      return cell ? textOf($, cell) || undefined : undefined;
    };

    const online = $card.children('div.online');
    const icons = iconsOf($, datum, title);
    const idFromPdf = /\/ausschreibungen\/(\d+)\//.exec(pdfHref ?? '')?.[1];
    const leaderCell = fields.get('verantwortlich');
    const deadline = field('anmeldung bis');

    events.push({
      id: idFromPdf ?? '',
      sacId: idFromPdf ? Number(idFromPdf) : undefined,
      title,
      ...date,
      dateText,
      grade: field('kategorie'),
      activities: icons.filter(isActivity),
      groups: icons.filter((icon): icon is Group => !isActivity(icon)),
      leader: leaderCell ? contactOf($, leaderCell) : undefined,
      meetingPoint: field('treffpunkt'),
      cost: field('kosten'),
      description: textOf($, $card.children('p')) || undefined,
      pdf: pdfHref ? new URL(pdfHref, SAC_BASE).toString() : undefined,
      published: true,
      full: status.includes('ausgebucht'),
      waitlist: status.includes('warteliste'),
      signUpOnline: online.find('form').length > 0,
      signUpBy: deadline ? parseDeadline(deadline) : undefined,
      signUpTo: field('anmeldung an'),
      signUpAsks: online
        .find('label[for^="feld"]')
        .toArray()
        .map((label) => clean($(label).text()))
        .filter(Boolean),
      sources: [source],
    });
  }

  return events;
}

// --- Termine: the club ids of the next weeks' events -----------------------

function readTermineIds($: CheerioAPI): Map<string, number> {
  const ids = new Map<string, number>();

  for (const block of $('div.terminepublic > div').toArray()) {
    const dateText = clean($(block).children('div').first().text());
    const date = parseGermanDate(dateText);
    const title = clean($(block).find('h3').first().text());
    const id = Number($(block).find('input[name="selektiert"]').attr('value'));

    if (date && title && id > 0) ids.set(keyOf(date.start, title), id);
  }

  return ids;
}

// --- Putting the pages together ---------------------------------------------

function merge(into: ClubEvent, from: ClubEvent): ClubEvent {
  const leader =
    from.leader && (from.leader.emails.length || from.leader.phones.length)
      ? from.leader
      : (into.leader ?? from.leader);

  return {
    ...into,
    ...Object.fromEntries(
      Object.entries(from).filter(([, value]) => value !== undefined),
    ),
    id: into.id || from.id,
    sacId: into.sacId ?? from.sacId,
    // The year list's wording of the date and title is the club's canonical
    title: into.title,
    grade: into.grade ?? from.grade,
    leader,
    activities: [...new Set([...into.activities, ...from.activities])],
    groups: [...new Set([...into.groups, ...from.groups])],
    published: into.published || from.published,
    sources: [...new Set([...into.sources, ...from.sources])],
  };
}

function finish(event: ClubEvent): ClubEvent {
  // The icons, and what the grade and title say (icons are often missing)
  const activities = [
    ...new Set([
      ...event.activities,
      ...guessActivities(event.title, event.grade),
    ]),
  ];
  const groups = new Set([
    ...event.groups,
    ...guessGroups(event.title, event.leader?.name),
  ]);

  if (event.sources.includes('jeudisten')) groups.add('jeudisten');
  if (event.sources.includes('grizzlis')) groups.add('grizzlis');
  if (event.sources.includes('fabe')) groups.add('fabe');
  if (event.sources.includes('jahresprogramm')) groups.add('sektion');
  if (groups.size === 0) groups.add('sektion');

  return {
    ...event,
    id: event.id || keyOf(event.start, event.title).replace(/\|/, '-'),
    activities,
    groups: [...groups],
  };
}

async function scrape(): Promise<EventData> {
  const read = async (name: keyof typeof PAGES) => {
    console.log(`Reading ${name}`);

    return fetchPage(PAGES[name]);
  };

  const year = readJahresprogramm(await read('jahresprogramm'));
  const cards = [
    ...readCards(await read('ausschreibungen'), 'ausschreibungen'),
    ...readCards(await read('jeudisten'), 'jeudisten'),
    ...readCards(await read('grizzlis'), 'grizzlis'),
    ...readCards(await read('fabe'), 'fabe'),
  ];
  const termineIds = readTermineIds(await read('termine'));

  const byKey = new Map<string, ClubEvent>();

  for (const event of [...year, ...cards]) {
    const key = keyOf(event.start, event.title);
    const known = byKey.get(key);

    byKey.set(key, known ? merge(known, event) : event);
  }

  const events = [...byKey.entries()]
    .map(([key, event]) => {
      const sacId = event.sacId ?? termineIds.get(key);

      return finish({
        ...event,
        sacId,
        id: event.id || (sacId ? String(sacId) : ''),
      });
    })
    .sort(
      (a, b) =>
        a.start.localeCompare(b.start) ||
        (a.startTime ?? '').localeCompare(b.startTime ?? '') ||
        a.title.localeCompare(b.title),
    );

  for (const [hash, title] of unknownIcons) {
    console.warn(`Unknown icon ${hash}, first seen on "${title}"`);
  }

  return { scrapedAt: new Date().toISOString(), events };
}

async function writeFeeds(data: EventData) {
  await mkdir(OUT_ICS, { recursive: true });

  // The feeds' names in the calendar app, in German like the app's default:
  // "SAC Interlaken: Versammlung", not the code's "meeting"
  const de = JSON.parse(
    await readFile(new URL('../translations/de.json', import.meta.url), 'utf8'),
  ) as { activity: Record<string, string> };

  const feeds: [string, string, ClubEvent[]][] = [
    ['all', 'SAC Interlaken', data.events],
    ...ACTIVITIES.map((activity): [string, string, ClubEvent[]] => [
      activity,
      `SAC Interlaken: ${de.activity[activity] ?? activity}`,
      data.events.filter((e) => e.activities.includes(activity)),
    ]),
  ];

  for (const [file, name, events] of feeds) {
    await writeFile(
      `${OUT_ICS}/${file}.ics`,
      toIcs(events, { name, appUrl: APP_URL, now: new Date(data.scrapedAt) }),
    );
  }
}

const offline = process.argv.includes('--offline');
let data: EventData;

if (offline) {
  data = JSON.parse(await readFile(OUT_JSON, 'utf8')) as EventData;
} else {
  data = await scrape();
  await mkdir('public/data', { recursive: true });
  await writeFile(OUT_JSON, `${JSON.stringify(data, null, 1)}\n`);
}

await writeFeeds(data);

const count = (pick: (e: ClubEvent) => boolean) =>
  data.events.filter(pick).length;

console.log(
  `${data.events.length} events, ${count((e) => e.published)} published, ` +
    `${count((e) => e.signUpOnline)} with an online form, ` +
    `${count((e) => !e.activities.length)} without an activity`,
);
