// What a grade ("Kategorie") like "S/WS*" or "W/ T 1 - T 3" means, as keys
// for the translations (grade.*). The SAC's published scales:
//   ski and alpine tours  L, WS, ZS, S, SS, AS, ES  (+/- in between)
//   hiking                T1 to T6
//   snowshoe              WT1 to WT6
//   via ferrata           K1 to K6
//   rock and ice          French grades (4a, 5c+, 6b)
// A star is the club's own mark; its meaning is in the Ausschreibung, so we
// don't guess it.

export interface GradePart {
  /** The code as written, e.g. "WS+", "T3", "5c". */
  code: string;
  /** grade.<key> in the translations. */
  key: string;
}

const KIND: Record<string, string> = {
  S: 'kind.ski',
  SS: 'kind.snowshoe',
  H: 'kind.alpine',
  K: 'kind.climbing',
  KS: 'kind.viaFerrata',
  EK: 'kind.ice',
  W: 'kind.hiking',
  MTB: 'kind.bike',
  TR: 'kind.trailrunning',
  HF: 'kind.hikeAndFly',
  GC: 'kind.geocaching',
};

const LEVEL: Record<string, string> = {
  L: 'level.L',
  WS: 'level.WS',
  ZS: 'level.ZS',
  S: 'level.S',
  SS: 'level.SS',
  AS: 'level.AS',
  ES: 'level.ES',
};

export function explainGrade(grade: string | undefined): GradePart[] {
  if (!grade) return [];

  const parts: GradePart[] = [];
  const seen = new Set<string>();
  const add = (code: string, key: string) => {
    if (seen.has(key)) return;
    seen.add(key);
    parts.push({ code, key });
  };

  // The activity before the slash: "S/WS", "SS/max. WT3", "K/ab 5a"
  const [head, ...rest] = grade.split('/');
  const kind = head?.trim().replace(/\*$/, '').toUpperCase() ?? '';
  const hasKind = rest.length > 0 && KIND[kind];

  if (hasKind) add(kind, KIND[kind]!);
  if (/^Ausbildung/i.test(grade)) add('Ausbildung', 'kind.course');
  if (/^Für alle/i.test(grade)) add('Für alle', 'forEveryone');
  if (/^Einfach/i.test(grade)) add('Einfach', 'easy');

  const body = hasKind ? rest.join('/') : grade;

  for (const match of body.matchAll(/\bWT ?([1-6])\b/gi)) {
    add(`WT${match[1]}`, `wt.${match[1]}`);
  }
  for (const match of body.matchAll(/\bT ?([1-6])\b/g)) {
    add(`T${match[1]}`, `t.${match[1]}`);
  }
  for (const match of body.matchAll(/\bK([1-6])\b/g)) {
    add(`K${match[1]}`, `k.${match[1]}`);
  }
  for (const match of body.matchAll(
    /\b(L|WS|ZS|SS|AS|ES|S)([+-]?)(?![a-z])/g,
  )) {
    const level = match[1]!;

    add(`${level}${match[2]}`, LEVEL[level]!);
  }
  if (/\b[3-9][abc]\+?/.test(body)) {
    add(/\b[3-9][abc]\+?/.exec(body)![0], 'french');
  }

  return parts;
}
