# CLAUDE.md

Belay the Date: a better front door to SAC Sektion Interlaken's tours and
events. A member opens it to see what's coming, filter it, check it against
their calendar and sign up. See README.md for the features, stack and layout.

## Goals

- **The member's questions, answered on the card**: when, how long, what,
  how hard, who leads, and can I still go (the status badge).
- **Signing up stays on the club's site.** Its form has reCAPTCHA Enterprise
  bound to its domain; we POST `selektiert=<id>` to its Ausschreibungen page
  in a new tab, which opens the event unfolded with the form.
- **Fewest clicks, shareable state.** Filters, view, month and the open event
  live in the URL (`app/services/calendar.ts`); Back closes the drawer.
- **Never invent.** Data only from the club's pages. Unknown stays empty
  (no made-up end times in .ics; the grade's `*` is "see the Ausschreibung").

## Data

- `scripts/scrape.ts` reads six pages with cheerio and merges them by start
  day + normalised title. The club's inline PNG icons are mapped by SHA-1
  prefix (`ICONS`); a new icon is reported on the console: look at it and add
  it. Activities are icons plus `guessActivities` (grade and title).
- `public/data/events.json` and `public/calendar/*.ics` are committed as the
  fallback; CI re-scrapes daily before building.
- Be polite to the club's server: sequential requests, once a day.
- The data has leaders' emails and phone numbers: the same as the club
  publishes. Don't add any other personal data.

## Code

- `app/events/` is plain TypeScript (no Ember) so the scraper and the Node
  tests use it. A rule there needs a test in `tests/node/`.
- Components are `.gts` with Tailwind classes on the elements. Frontile
  components are styled by `frontile.config.mjs` and `app/theme.ts`
  (`registerCustomStyles`), not by `@class`. Use `@color`/`@variant`
  (`@intent`/`@appearance` are deprecated). ToggleButton only renders
  `outline`; the star is a plain `Button` with `aria-pressed`.
- Frontile for every control, tag and text link (Button, ToggleButton,
  SegmentedControl, Chip, Badge, ExternalLink, Input, Drawer, Modal). A link
  that looks like a button is an `<a>` with the Button's `classNames`
  (`@isRenderless`). Only the whole-card link and the logo stay plain `<a>`.
- Overlays portal to `<body>`: the app root is `isolate` so its sticky
  z-indexes don't cover them; in tests, assert on them with
  `assert.dom(selector, document.body)`.
- Translations: `translations/de.json` is the reference; `en.json` has the
  same keys and placeholders (`pnpm test:node` checks).
- Logical Tailwind classes (`ms-`, `pe-`, `text-start`).
- `data-test-*` attributes are the test hooks.
- Never use an em dash or en dash in prose: a plain `-`. (Date ranges from
  Intl are fine.)
- Commit each step (conventional commits), CHANGELOG for what a user notices.

## Checks

- `pnpm lint` and `pnpm test` before every commit.
- Look at it on a phone width with mobile emulation (`pnpm screenshot`
  uses `isMobile`): anything wider than the screen widens the whole page.
- After a visible change, `pnpm screenshot` remakes `docs/screenshots.jpg`.
