# Bödeli im SAC

**Every tour and event of SAC Sektion Interlaken: find it, star it, put it in
your calendar, and sign up with the club in one click.**

![The list, the calendar and an open tour, on a phone](docs/screenshots.jpg)

The name: the Bödeli is the plain between the lakes where Interlaken lies,
and "die Katze im Sack kaufen" is buying a pig in a poke. Here you know
exactly what's in the SAC. The logo is an ibex (Steinbock, from the
Interlaken and Unterseen coats of arms) peeking out of one. The drawing is in
`app/components/logo.gts` (its white sticker edge is CSS) and
`public/pwa-icon.svg` (the app icon); `public/favicon.svg` is a simpler, tighter
cut that still reads at 16px.

The club's own calendar is spread over several pages (Termine, Ausschreibungen,
Jahresprogramm, the Jeudisten, Grizzli and FABE calendars), each with a
different layout, a dropdown that reloads the page, and details hidden behind
a ⋮. Bödeli im SAC puts them together in one place:

- **One list for the whole year**, month by month, merged from all six pages
  of the club's site. It opens at today: anything already over sits faded
  above a red line at today (no line when nothing is over). Back from an
  event, the calendar or the help, it's where you left it; new filters start
  at today again.
- **Filters that show their count**: activity (ski tour, snowshoe, alpine,
  climbing, ...), group (Section, Jeudisten, Grizzlis, JO, Families), leader
  (A to Z), _sign-up open_, _several days_, _starred_, _interested_, and a
  search over title, leader, place and text. Every chip counts what it would
  show with the other filters (0 included, never hidden). All of it lives in
  the URL, so a filtered view can be shared. On a phone they all sit in a sheet
  behind one **Filter** button, and the bar shows just the ones switched on;
  on a computer they're in named rows (Meine, Aktivität, Gruppe,
  Allgemein, Leitung).
- **A calendar view**, a month at a time, to see clashes and free weekends.
- **Each event in full**: date and duration, what the grade means (SAC
  scales), meeting point with a map, cost, what the form asks, the leader with
  a mail already addressed, the PDF, and where it stands: _online sign-up
  open_, _sign up by ..._, _booked out_, _waiting list_, _not announced yet_.
- **Sign up with the SAC**: the button opens the club's Ausschreibung with
  this event unfolded and its form ready (the club's form has a reCAPTCHA, so
  signing up stays on its site).
- **In your calendar**: one event as .ics or Google Calendar, the starred ones
  or the current list as a file, or a **subscription** (all events, or one
  activity) that updates itself every week.
- **Star** events to keep a shortlist, and **tick** the ones you're
  interested in: they show with a green border in the list, the
  calendar and the event (both only in this browser; filters for each).
  **Share** either list as a link (`?ids=1014,939`): whoever opens it sees
  just those events, and can star them all or mark them all interested.
- German and English, light and dark, a phone first, installable (PWA),
  works offline with the last data it saw.
- **A help page** (`/help`) with all the small print: how it works, what the
  status colours mean, where the data comes from, privacy, the name, credits.
  It sits behind the **?** in the header, next to 📅 (subscribe) and the
  language's flag: three icon buttons, so the header stays calm.

It's unofficial and not affiliated with the SAC: nothing here signs you up,
the data may be wrong, and the club's own calendar is what counts. The help
page says so first, in red.

## How it works

The club's site sends no CORS headers, so a browser can't read it. Instead,
`scripts/scrape.ts` reads the six pages (sequentially, about 8 MB, once a day)
and writes:

- `public/data/events.json`: every event (`app/events/types.ts`)
- `public/calendar/*.ics`: the feeds to subscribe to, all and per activity

GitHub Actions runs it every Monday morning and on every push, then tests, builds
and publishes to GitHub Pages (`.github/workflows/pages.yml`). If the club's
site is down, the last data in the repo is published.

## Stack

[Ember.js](https://emberjs.com) 7 (Vite, Embroider, strict mode `.gts`,
TypeScript, Glint), [Tailwind CSS](https://tailwindcss.com) 4,
[Frontile](https://frontile.dev) components, ember-intl,
vite-plugin-pwa, [cheerio](https://cheerio.js.org) for the scraper.

## Develop

```sh
pnpm install
pnpm scrape        # fresh data from sac-interlaken.ch (optional)
pnpm start         # http://localhost:4200
pnpm lint
pnpm test          # Node tests (dates, filters, grades, ics, translations) and the app
pnpm screenshot    # remake docs/screenshots.jpg
```

## Layout

- `app/events/`: plain TypeScript, no Ember: types, German date parsing,
  activity and group guessing, filters, status, grade explanations, iCalendar.
  Shared by the scraper, the app and the Node tests.
- `app/services/`: `events` (the data), `calendar` (filters, view and open
  event, synced to the URL), `starred` and `interested` (sets of ids in
  localStorage), `locale`.
- `app/templates/`: `index` (the calendar) and `help`, inside `application`
  (the header).
- `app/components/`: the header, filter bar, list, calendar view, event card and
  drawer, subscribe dialog, help page. The header's icon buttons share one
  look from `app/utils/icon-button.ts`.
- `translations/`: `de.json` (the reference) and `en.json`.

## Made by

[vast.ch](https://vast.ch). Not affiliated with the SAC.
