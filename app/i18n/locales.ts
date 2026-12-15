// The languages of the site: the club's German, and English for the guests
// and newcomers. Each one is a file in translations/, its code the file's
// name. The club's own texts (titles, descriptions) stay as the club wrote
// them.

export interface Locale {
  code: string;
  /** The language's name, in itself. */
  name: string;
  dir: 'ltr' | 'rtl';
  /** The flag of the country most of its speakers who visit come from. */
  flag: string;
}

export const LOCALES: Locale[] = [
  { code: 'de', name: 'Deutsch', flag: '🇨🇭', dir: 'ltr' },
  { code: 'en', name: 'English', flag: '🇬🇧', dir: 'ltr' },
];

export const DEFAULT_LOCALE = 'de';

/** { a: { b: 'x' } } -> { 'a.b': 'x' }: ember-intl looks words up by the
 * whole key (its own build would flatten them; we load the JSON ourselves). */
export function flatten(
  tree: Record<string, unknown>,
  prefix = '',
  out: Record<string, string> = {},
): Record<string, string> {
  for (const [key, value] of Object.entries(tree)) {
    if (value && typeof value === 'object') {
      flatten(value as Record<string, unknown>, `${prefix}${key}.`, out);
    } else {
      out[`${prefix}${key}`] = String(value);
    }
  }

  return out;
}

/** The best of our languages for a browser's list (`navigator.languages`). */
export function pickLocale(wanted: readonly string[]): string {
  for (const tag of wanted) {
    const lower = tag.toLowerCase();
    const exact = LOCALES.find((l) => l.code === lower);

    if (exact) return exact.code;

    const base = lower.split('-')[0];
    const loose = LOCALES.find((l) => l.code.split('-')[0] === base);

    if (loose) return loose.code;
  }

  return DEFAULT_LOCALE;
}

export function localeOf(code: string): Locale {
  return LOCALES.find((l) => l.code === code) ?? LOCALES[0]!;
}
