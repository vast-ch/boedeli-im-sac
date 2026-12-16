# Changelog

## 0.4.1 (2026-12-16)

- The help page matches the app again: the filter groups and the phone's
  filter sheet, the list opening at today and keeping its place, that only
  ✓ Interessiert has the green border, sharing a list as a link, and what a
  shared link holds.

## 0.4.0 (2026-12-16)

- No more "auch vergangene zeigen": the list holds everything and opens at
  today, past events faded above a red "Heute" line (shown only when
  something is over). Coming back from an event, the calendar or the help
  (or with the browser's Back), it's where you left it; new filters start at
  today again. The help page always opens at its top.
- The Leitung filter is last: on a computer, in the sheet, and in the phone
  bar's chips.
- The calendar's previous and next month buttons are bold chevrons instead
  of thin ‹ and › characters.
- The page's background goes all the way: scrolling past the end (or the
  bounce on a phone) no longer shows grey in dark mode, or white in light.
- On a phone, the filters no longer make you scroll sideways through twenty
  chips: they're all in a sheet behind one "Filter" button (with how many
  are on), and the bar shows only the ones switched on, each a chip that
  switches it off with a tap.
- On a computer, the filters are grouped and named as in the sheet: a row
  each for Meine (★ Gemerkt, ✓ Interessiert, first), Aktivität, Gruppe,
  Allgemein and Leitung (last), without the unexplained divider.
- Scrolling the list, a card's ✓ and ☆ no longer show over the sticky month
  heading.
- The header's subtitle says what it shows, "Touren und Anlässe der SAC
  Sektion Interlaken", without the list of what you can do.

## 0.3.0 (2026-12-16)

- The leaders in the Leitung filter are listed A to Z, not busiest first.
- An event over a month's end shows its whole span: "31–1" over "Dez–Jan"
  instead of a puzzling "31.–" over "Dez".
- Every filter chip shows its count, not just the activities: the groups,
  "Anmeldung offen", "Mehrtägig", "Gemerkt" and "Interessiert", each how
  many you'd see with it on. Chips with none stay, showing 0, instead of
  disappearing. The counts are monospace, right-aligned in three characters,
  so the chips don't jump as they change.
- Share your starred or interested events as a link: with ★ or ✓ on,
  "🔗 Diese 2 teilen" shares (or copies) a link to exactly those. Whoever
  opens it sees just that list, with "Alle merken", "Alle interessant" and
  "Alle Anlässe zeigen".
- A favicon that reads in a browser tab: cropped tight, the small details
  left out, thicker lines.
- A bigger ibex on the installed app icon: it filled about half the icon,
  now three quarters (the build no longer pads it a second time).
- The logo's white edge is CSS now, not part of the drawing.

## 0.2.1 (2026-12-16)

- The header's icon buttons are Frontile's soft button, a light opaque grey
  (dark grey at night) with a thin border and a bit more padding, instead
  of see-through outlines.

## 0.2.0 (2026-12-16)

- The header's buttons are icons only, all outline and the same size:
  📅 subscribe, ? help, and the flag of the language, which opens a menu of
  the languages. On a phone they sit next to the title.
- The data is read from the club's site once a week (Monday morning)
  instead of every day, and the subscribed calendars check once a day. The
  help page says so, and that changes in between only show on the SAC site.
- A help page ("? Hilfe" in the header) instead of the footer: up front and
  in red, that this is not the SAC, signs no one up and may be wrong, with a
  link to the club's calendar; then how it works, what each status colour
  means, where the data comes from and how fresh it is, privacy, the name
  and the credits.
- Opening or reloading /help (or any other path) on GitHub Pages loads the
  app instead of a 404.
- Tick the events you're interested in (✓ next to the star): they show with
  a green border and a ✓ in the list, the calendar and the event, and
  "Interessiert" filters to just those. Kept in this browser, like the stars.
- The star and the ✓ are the same toggle as the filter chips.
- A deeper, readable green for "sign-up open" and "interested" (was a
  pale lime).
- Downloads work again: "… Anlässe aus der Liste" and "Gemerkte" in the
  subscribe dialog, and "In den Kalender" in an event, did nothing.
- The subscribed calendars are named in German, e.g. "SAC Interlaken:
  Versammlung" instead of "meeting".
- The help page says who made it: vast.ch.
- A new logo and app icon to match the name: an ibex (Steinbock, from the
  Interlaken and Unterseen arms) peeking out of a sack and looking right,
  with a white border so it shows on dark backgrounds.
- Renamed to **Bödeli im SAC** (was Belay the Date): new address
  vast-ch.github.io/boedeli-im-sac.
- The month view is now called Calendar, and is just the calendar, without
  the list below it; bigger tap targets for the events on a phone.
- Filter by leader: a searchable picker among the filter chips (several at
  once, with counts), and an "All events by this leader" button in an event.
- The search icon has room from the text, and the search field has one clear
  button instead of two; the List/Calendar switch is as tall as the search.
- On a phone, the page no longer gets wider than the screen (the event
  drawer was cut off on the right).
- The month header in the list stays readable when it sticks while scrolling.
- Buttons, tags and links are Frontile components throughout; in the
  calendar, booked-out events are struck through.

## 0.1.0 (2026-12-15)

- The SAC Interlaken calendar in one list: the Jahresprogramm, Ausschreibungen,
  Termine and the Jeudisten, Grizzli and FABE calendars, merged.
- Filters by activity, group, open sign-up, several days, starred, search;
  in the URL.
- Month view.
- Event details with grade explanations, contacts, map, PDF, status, and a
  button that opens the club's sign-up form.
- Calendar: .ics and Google Calendar per event, downloads of the starred or
  listed events, daily-updated subscriptions.
- German and English, dark mode, PWA.
