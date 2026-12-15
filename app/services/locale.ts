import Service, { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';

import { flatten, LOCALES, localeOf, pickLocale } from '../i18n/locales.ts';

import type IntlService from 'ember-intl/services/intl';

const KEY = 'boedeli-im-sac:locale';

// Every language's words, by code: translations/<code>.json, all in the
// bundle (a few kB each)
const files = import.meta.glob<Record<string, unknown>>(
  '../../translations/*.json',
  { eager: true, import: 'default' },
);
const TRANSLATIONS = Object.fromEntries(
  Object.entries(files).map(([path, messages]) => [
    path.replace(/^.*\/(.+)\.json$/, '$1'),
    flatten(messages),
  ]),
);

/**
 * The language: `?lang=` in the URL, else the one picked last time, else the
 * browser's (German when it's none of ours). Sets ember-intl and <html lang>.
 */
export default class LocaleService extends Service {
  @service declare intl: IntlService;

  @tracked code = 'de';

  locales = LOCALES;

  setup() {
    for (const [code, messages] of Object.entries(TRANSLATIONS)) {
      this.intl.addTranslations(code, messages);
    }

    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    let stored: string | null = null;

    try {
      stored = window.localStorage.getItem(KEY);
    } catch {
      // Private mode: the browser's language it is
    }

    this.use(
      pickLocale(
        [fromUrl, stored, ...navigator.languages].filter((tag): tag is string =>
          Boolean(tag),
        ),
      ),
      false,
    );
  }

  get dir() {
    return localeOf(this.code).dir;
  }

  use(code: string, remember = true) {
    this.code = localeOf(code).code;
    // German under every language: a missing word shows in German
    this.intl.setLocale([this.code, 'de']);
    document.documentElement.lang = this.code;
    document.documentElement.dir = this.dir;

    if (!remember) return;
    try {
      window.localStorage.setItem(KEY, this.code);
    } catch {
      // Not remembered, still used
    }

    const url = new URL(window.location.href);

    url.searchParams.set('lang', this.code);
    window.history.replaceState(window.history.state, '', url);
  }
}

declare module '@ember/service' {
  interface Registry {
    locale: LocaleService;
  }
}
