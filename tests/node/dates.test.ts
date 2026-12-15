import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  daysBetween,
  nextDay,
  parseDeadline,
  parseGermanDate,
} from '../../app/events/dates.ts';

test('one day, with and without a time', () => {
  assert.deepEqual(parseGermanDate('Mo 28. Dezember 2026 19:00 Uhr'), {
    start: '2026-12-28',
    end: '2026-12-28',
    startTime: '19:00',
    endTime: undefined,
  });
  assert.deepEqual(parseGermanDate('Fr 8. Januar 2027'), {
    start: '2027-01-08',
    end: '2027-01-08',
    startTime: undefined,
    endTime: undefined,
  });
});

test('a time range', () => {
  const parsed = parseGermanDate('Mi 6. Januar 2027 16:00 - 18:00 Uhr');

  assert.equal(parsed?.startTime, '16:00');
  assert.equal(parsed?.endTime, '18:00');
});

test('days in one month', () => {
  const parsed = parseGermanDate('Fr 15. - So. 17. Januar 2027');

  assert.equal(parsed?.start, '2027-01-15');
  assert.equal(parsed?.end, '2027-01-17');
});

test('across months, and across the new year', () => {
  assert.equal(
    parseGermanDate('So 28. Februar - Fr. 5. März 2027')?.start,
    '2027-02-28',
  );
  assert.deepEqual(
    [
      parseGermanDate('Do 31. Dezember - Fr. 1. Januar 2027')?.start,
      parseGermanDate('Do 31. Dezember - Fr. 1. Januar 2027')?.end,
    ],
    ['2026-12-31', '2027-01-01'],
  );
});

test('nonsense is undefined, not a wrong date', () => {
  assert.equal(parseGermanDate('vakant'), undefined);
});

test('deadlines, by number or by name', () => {
  assert.equal(parseDeadline('27.1.2027'), '2027-01-27');
  assert.equal(parseDeadline('Mi 27. Januar 2027'), '2027-01-27');
});

test('counting days', () => {
  assert.equal(daysBetween('2027-02-28', '2027-03-05'), 6);
  assert.equal(daysBetween('2027-01-10', '2027-01-10'), 1);
  assert.equal(nextDay('2026-12-31'), '2027-01-01');
});
