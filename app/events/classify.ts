// What an event is and who it's for, when the club's icons don't say: from
// its grade ("Kategorie") and its title. The club's own words, so German.

import type { Activity, Group } from './types.ts';

const BY_TITLE: [RegExp, Activity][] = [
  [/eisklett/i, 'ice'],
  [/boulder/i, 'bouldering'],
  [/schneeschuh/i, 'snowshoe'],
  [/hochtour|skihochtour/i, 'alpine'],
  [
    /skitour|ski[- ]?weekend|skisafari|freeri|freetour|\bski\b|skilager|skitouren/i,
    'ski',
  ],
  [/klett|mehrseill|seillänge|plaisir.*kletter/i, 'climbing'],
  [/wander|bergweg|höhenweg|trekking|\bweg\b/i, 'hiking'],
  [/bike|velo|rad\b/i, 'bike'],
  [/ausbildung|kurs|schulung|lawinen|planen mit/i, 'course'],
  [/jass/i, 'cards'],
  [/versammlung|\bgv\b|\bhv\b/i, 'meeting'],
  [
    /höck|silvester|meet&greet|meet & greet|abend|\babe\b|zmittag|fest|brunch|essen|holzen|apéro|apero|feier/i,
    'social',
  ],
];

/** "S/WS*" -> ski, "SS/max. WT3" -> snowshoe, "H/ZS*" -> alpine ... */
function byGrade(grade: string): Activity | undefined {
  const g = grade.replace(/\s/g, '');

  if (/^EK/i.test(g)) return 'ice';
  if (/^SS\b|^SS\/|WT\d/i.test(g)) return 'snowshoe';
  if (/^S\//i.test(g)) return 'ski';
  if (/^H(\/|\*|$)/i.test(g)) return 'alpine';
  if (/^K\//i.test(g) || /^\d[abc]\+?(-\d[abc]\+?)?$/i.test(g))
    return 'climbing';
  if (/^T\d|^W\b|^W\/|^W\d|^TR$|^HF$/i.test(g)) return 'hiking';
  if (/^B\//i.test(g)) return 'bike';
  if (/^Ausbildung/i.test(g)) return 'course';

  return undefined;
}

export function guessActivities(title: string, grade?: string): Activity[] {
  const found = new Set<Activity>();
  const fromGrade = grade ? byGrade(grade) : undefined;

  if (fromGrade) found.add(fromGrade);

  for (const [pattern, activity] of BY_TITLE) {
    if (pattern.test(title)) found.add(activity);
  }

  // A ski tour that is also a "Hochtour" is a ski-mountaineering tour: both
  return [...found];
}

export function guessGroups(title: string, leader?: string): Group[] {
  const found = new Set<Group>();
  const text = `${title} ${leader ?? ''}`;

  if (/\bJO\b/.test(text)) found.add('jo');
  if (/\bFA ?BE\b/i.test(text)) found.add('fabe');
  if (/grizzl/i.test(text)) found.add('grizzlis');
  if (/jeudist/i.test(text)) found.add('jeudisten');

  return [...found];
}
