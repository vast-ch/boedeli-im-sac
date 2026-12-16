import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  applyFilters,
  byMonth,
  canSignUp,
  filtersFromParams,
  filtersToParams,
  NO_FILTERS,
  normalize,
  shareListUrl,
} from '../../app/events/filter.ts';
import { statusOf } from '../../app/events/status.ts';
import { ACTIVITIES, GROUPS } from '../../app/events/types.ts';
import { EVENTS, TODAY } from '../fixtures/events.ts';

const ids = (events: { id: string }[]) => events.map((e) => e.id);

test('past events are hidden unless asked for', () => {
  assert.ok(!ids(applyFilters(EVENTS, NO_FILTERS, TODAY)).includes('900'));
  assert.ok(
    ids(applyFilters(EVENTS, { ...NO_FILTERS, past: true }, TODAY)).includes(
      '900',
    ),
  );
});

test('activities and groups: any of the picked ones', () => {
  assert.deepEqual(
    ids(
      applyFilters(
        EVENTS,
        { ...NO_FILTERS, activities: ['ski', 'alpine'] },
        TODAY,
      ),
    ),
    ['1222', '2027-07-30-galenstock'],
  );
  assert.deepEqual(
    ids(applyFilters(EVENTS, { ...NO_FILTERS, groups: ['jeudisten'] }, TODAY)),
    ['1014', '2027-01-14-chuemattentrail'],
  );
});

test('leaders: any of the picked ones, by name', () => {
  assert.deepEqual(
    ids(
      applyFilters(
        EVENTS,
        { ...NO_FILTERS, leaders: ['Balmer Monika'] },
        TODAY,
      ),
    ),
    ['1014'],
  );
  assert.deepEqual(
    applyFilters(EVENTS, { ...NO_FILTERS, leaders: ['Nobody'] }, TODAY),
    [],
  );
});

test('starred and interested: only those in their set', () => {
  const starred = new Set(['1014']);
  const interested = new Set(['1222']);

  assert.deepEqual(
    ids(
      applyFilters(
        EVENTS,
        { ...NO_FILTERS, starred: true },
        TODAY,
        starred,
        interested,
      ),
    ),
    ['1014'],
  );
  assert.deepEqual(
    ids(
      applyFilters(
        EVENTS,
        { ...NO_FILTERS, interested: true },
        TODAY,
        starred,
        interested,
      ),
    ),
    ['1222'],
  );
});

test('a shared list: just those, even the ones that are over', () => {
  assert.deepEqual(
    ids(applyFilters(EVENTS, { ...NO_FILTERS, ids: ['1222', '900'] }, TODAY)),
    ['900', '1222'],
  );
});

test('the link to a shared list: only the ids, and the language', () => {
  assert.equal(
    shareListUrl(
      'https://x.ch/app/?star=1&act=ski&event=1014#top',
      ['1014', '1222'],
      'en',
    ),
    'https://x.ch/app/?ids=1014%2C1222&lang=en',
  );

  const params = new URLSearchParams('ids=1014%2C1222,<script>');

  assert.deepEqual(
    filtersFromParams(params, { activities: ACTIVITIES, groups: GROUPS }).ids,
    ['1014', '1222'],
  );
});

test('open: announced, not booked out', () => {
  assert.deepEqual(
    ids(applyFilters(EVENTS, { ...NO_FILTERS, open: true }, TODAY)),
    ['1014', '2027-01-14-chuemattentrail'],
  );
  assert.equal(canSignUp(EVENTS[2]!, TODAY), false);
});

test('several days', () => {
  assert.deepEqual(
    ids(applyFilters(EVENTS, { ...NO_FILTERS, multiDay: true }, TODAY)),
    ['1222', '2027-07-30-galenstock'],
  );
});

test('starred', () => {
  assert.deepEqual(
    ids(
      applyFilters(
        EVENTS,
        { ...NO_FILTERS, starred: true },
        TODAY,
        new Set(['1222']),
      ),
    ),
    ['1222'],
  );
});

test('search: every word, umlauts either way', () => {
  const find = (q: string) =>
    ids(applyFilters(EVENTS, { ...NO_FILTERS, q }, TODAY));

  assert.deepEqual(find('schoensten'), ['1014']);
  assert.deepEqual(find('Chüematten'), ['2027-01-14-chuemattentrail']);
  assert.deepEqual(find('balmer diemtigtal'), ['1014']);
  assert.deepEqual(find('balmer galenstock'), []);
  assert.equal(normalize('Schneeschuh-Tour'), 'schneeschuh tour');
});

test('by month', () => {
  const months = byMonth(applyFilters(EVENTS, NO_FILTERS, TODAY));

  assert.deepEqual(
    months.map((m) => [m.month, m.events.length]),
    [
      ['2027-01', 2],
      ['2027-02', 1],
      ['2027-07', 1],
    ],
  );
});

test('the URL round trip', () => {
  const filters = {
    ...NO_FILTERS,
    q: 'ski',
    activities: ['ski' as const],
    groups: ['jo' as const],
    leaders: ['Balmer Monika', 'von Känel Stefan'],
    open: true,
    interested: true,
    ids: ['1014', '1222'],
  };
  const params = new URLSearchParams('lang=de');

  filtersToParams(filters, params);
  assert.equal(
    params.toString(),
    'lang=de&q=ski&act=ski&grp=jo&lead=Balmer+Monika%2Cvon+K%C3%A4nel+Stefan&open=1&interested=1&ids=1014%2C1222',
  );
  assert.deepEqual(
    filtersFromParams(params, { activities: ACTIVITIES, groups: GROUPS }),
    filters,
  );
});

test('unknown values in the URL are dropped', () => {
  const filters = filtersFromParams(new URLSearchParams('act=ski,flying'), {
    activities: ACTIVITIES,
    groups: GROUPS,
  });

  assert.deepEqual(filters.activities, ['ski']);
});

test('status', () => {
  assert.equal(statusOf(EVENTS[0]!, TODAY).key, 'past');
  assert.equal(statusOf(EVENTS[1]!, TODAY).key, 'online');
  assert.equal(statusOf(EVENTS[2]!, TODAY).key, 'full');
  assert.equal(statusOf(EVENTS[3]!, TODAY).key, 'notYet');
  assert.deepEqual(statusOf({ ...EVENTS[1]!, signUpBy: '2026-12-20' }, TODAY), {
    key: 'deadlineSoon',
    color: 'warning',
    date: '2026-12-20',
  });
  assert.equal(
    statusOf({ ...EVENTS[1]!, signUpBy: '2026-12-01' }, TODAY).key,
    'deadlinePassed',
  );
});
