import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { flatten, LOCALES } from '../../app/i18n/locales.ts';
import { ACTIVITIES, GROUPS } from '../../app/events/types.ts';

const load = (code: string) =>
  flatten(
    JSON.parse(readFileSync(`translations/${code}.json`, 'utf8')) as Record<
      string,
      unknown
    >,
  );

const placeholders = (text: string) =>
  [...text.matchAll(/\{(\w+)[,}]/g)].map((m) => m[1]).sort();

const reference = load('de');

for (const { code } of LOCALES) {
  test(`${code}: the same words as German, the same placeholders`, () => {
    const messages = load(code);

    assert.deepEqual(
      Object.keys(messages).sort(),
      Object.keys(reference).sort(),
    );

    for (const [key, text] of Object.entries(reference)) {
      assert.deepEqual(placeholders(messages[key]!), placeholders(text), key);
    }
  });
}

test('every activity and group has a name', () => {
  for (const activity of ACTIVITIES)
    assert.ok(reference[`activity.${activity}`]);
  for (const group of GROUPS) assert.ok(reference[`group.${group}.name`]);
});
