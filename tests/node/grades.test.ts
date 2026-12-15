import assert from 'node:assert/strict';
import { test } from 'node:test';

import { explainGrade } from '../../app/events/grades.ts';
import { guessActivities, guessGroups } from '../../app/events/classify.ts';

const keys = (grade: string) => explainGrade(grade).map((p) => p.key);

test('ski and alpine tours', () => {
  assert.deepEqual(keys('S/WS*'), ['kind.ski', 'level.WS']);
  assert.deepEqual(keys('S/ZS'), ['kind.ski', 'level.ZS']);
  assert.deepEqual(keys('H/ZS*'), ['kind.alpine', 'level.ZS']);
  assert.deepEqual(
    explainGrade('S/WS+').map((p) => p.code),
    ['S', 'WS+'],
  );
});

test('snowshoe, hiking and climbing', () => {
  assert.deepEqual(keys('SS/max. WT3'), ['kind.snowshoe', 'wt.3']);
  assert.deepEqual(keys('W/ T 1 - T 3'), ['kind.hiking', 't.1', 't.3']);
  assert.deepEqual(keys('K/5b bis 6a'), ['kind.climbing', 'french']);
  assert.deepEqual(keys('KS K4'), ['k.4']);
});

test('words, and nothing', () => {
  assert.deepEqual(keys('Für alle'), ['forEveryone']);
  assert.deepEqual(keys(''), []);
});

test('activities from the grade and the title', () => {
  assert.deepEqual(guessActivities('Skitour Troneggrat', 'S/WS+'), ['ski']);
  assert.deepEqual(guessActivities('Steinige Matte (Hohgant)', 'SS/max.WT3'), [
    'snowshoe',
  ]);
  assert.deepEqual(guessActivities('Eisklettern mit JO', 'EK*/WS'), [
    'ice',
    'climbing',
  ]);
  assert.deepEqual(guessActivities('Jassmorgen'), ['cards']);
  assert.deepEqual(guessGroups('Hochtour Fründenhorn mit JO'), ['jo']);
  assert.deepEqual(guessGroups('Mehrseillängen Tour FABE'), ['fabe']);
});
