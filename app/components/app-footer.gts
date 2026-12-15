import Component from '@glimmer/component';
import { service } from '@ember/service';
import { t } from 'ember-intl';
import { ExternalLink } from 'frontile';

import type EventsService from '../services/events.ts';
import type LocaleService from '../services/locale.ts';

/** Where the data comes from, how fresh it is, and that we're not the club. */
export default class AppFooter extends Component {
  @service declare events: EventsService;
  @service declare locale: LocaleService;

  get scrapedAt() {
    const at = this.events.scrapedAt;

    return at
      ? new Intl.DateTimeFormat(this.locale.code, {
          dateStyle: 'medium',
          timeStyle: 'short',
          timeZone: 'Europe/Zurich',
        }).format(new Date(at))
      : '';
  }

  <template>
    <footer
      class="border-t border-stone-200 bg-stone-100 px-4 py-6 text-sm text-stone-600 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400"
    >
      <div class="mx-auto flex max-w-5xl flex-col gap-2">
        {{#if this.scrapedAt}}
          <p data-test-scraped-at>{{t "footer.fresh" at=this.scrapedAt}}</p>
        {{/if}}
        <p>
          {{t "footer.unofficial"}}
          <ExternalLink
            @href="https://sac-interlaken.ch/index.php/termine?view=termine"
            @underline="always"
          >sac-interlaken.ch</ExternalLink>.
          <ExternalLink
            @href="https://sac-interlaken.ch/dokumente/jahresprogramm/Jahresprogramm_2027.pdf"
            @underline="always"
          >{{t "footer.pdf"}}</ExternalLink>
        </p>
        <p>
          <ExternalLink
            @href="https://github.com/vast-ch/boedeli-im-sac"
            @underline="always"
          >GitHub</ExternalLink>
          ·
          {{t "footer.made"}}
          <ExternalLink
            @href="https://vast.ch"
            @underline="always"
            data-test-vast
          >vast.ch</ExternalLink>
        </p>
      </div>
    </footer>
  </template>
}
