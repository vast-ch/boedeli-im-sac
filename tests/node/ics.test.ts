import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  escapeText,
  fold,
  googleCalendarUrl,
  toIcs,
} from '../../app/events/ics.ts';
import { EVENTS } from '../fixtures/events.ts';

const options = {
  name: 'Test',
  appUrl: 'https://example.org/belay-the-date/',
  now: new Date('2026-12-15T06:00:00Z'),
};

test('an all-day event ends the day after its last day', () => {
  const ics = toIcs([EVENTS[2]!], options);

  assert.match(ics, /DTSTART;VALUE=DATE:20270228\r\n/);
  assert.match(ics, /DTEND;VALUE=DATE:20270306\r\n/);
  assert.match(ics, /STATUS:TENTATIVE/);
});

test('a timed event is in Swiss time, with no made-up end', () => {
  const ics = toIcs([EVENTS[0]!], options);

  assert.match(ics, /DTSTART;TZID=Europe\/Zurich:20261201T190000/);
  assert.doesNotMatch(ics, /DTEND/);
  assert.match(ics, /BEGIN:VTIMEZONE/);
});

test('links back to the app, text escaped, lines folded', () => {
  const ics = toIcs([EVENTS[1]!], options);

  assert.match(ics, /URL:https:\/\/example.org\/belay-the-date\/\?event=1014/);
  assert.ok(
    ics
      .split('\r\n')
      .every((line) => new TextEncoder().encode(line).length <= 75),
  );
  assert.equal(escapeText('a,b;c\nd'), 'a\\,b\\;c\\nd');
  assert.equal(fold('x'.repeat(80)), `${'x'.repeat(75)}\r\n ${'x'.repeat(5)}`);
});

test('Google Calendar gets the dates', () => {
  const url = new URL(googleCalendarUrl(EVENTS[2]!, options.appUrl));

  assert.equal(url.searchParams.get('dates'), '20270228/20270306');
  assert.equal(url.searchParams.get('text'), EVENTS[2]!.title);
});
