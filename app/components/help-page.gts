import Component from '@glimmer/component';
import { service } from '@ember/service';
import { concat } from '@ember/helper';
import { LinkTo } from '@ember/routing';
import { t } from 'ember-intl';
import { Badge, Button, ExternalLink } from 'frontile';

import { formatDay } from '../events/format.ts';
import { SAC_BASE } from '../events/types.ts';

import type EventsService from '../services/events.ts';
import type LocaleService from '../services/locale.ts';

// The club's pages the data comes from, as scripts/scrape.ts reads them
const SOURCES = [
  ['Termine', `${SAC_BASE}/index.php/termine?view=termine`],
  [
    'Ausschreibungen',
    `${SAC_BASE}/index.php/termine/ausschreibungen?view=ausschreibungen`,
  ],
  [
    'Jahresprogramm',
    `${SAC_BASE}/index.php/programm/jahresprogramm?view=jahresprogramm`,
  ],
  [
    'Jeudisten',
    `${SAC_BASE}/index.php/termine/jeudisten-touren?view=jeudisten`,
  ],
  ['Grizzlis', `${SAC_BASE}/index.php/termine/grizzli-aktuell?view=grizzlis`],
  ['FABE', `${SAC_BASE}/index.php/termine/fabe-kalender?view=fabe`],
].map(([name, url]) => ({ name: name!, url: url! }));

const GITHUB = 'https://github.com/vast-ch/boedeli-im-sac';

// Every status badge, in the colours the cards use (Badge has no warning
// colour: amber is its tertiary)
const STATUSES = (
  [
    ['online', 'success'],
    ['contact', 'secondary'],
    ['deadlineSoon', 'tertiary'],
    ['deadlinePassed', 'danger'],
    ['waitlist', 'tertiary'],
    ['full', 'danger'],
    ['notYet', 'neutral'],
    ['noSignUp', 'neutral'],
    ['past', 'neutral'],
  ] as const
).map(([key, color]) => ({ key, color }));

const HOW = [
  'filter',
  'views',
  'mine',
  'signUp',
  'calendar',
  'install',
] as const;

const card =
  'rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6 dark:border-stone-800 dark:bg-stone-900';
const headingClass =
  'font-display text-xl font-bold text-stone-900 sm:text-2xl dark:text-white';
const proseClass =
  'mt-3 flex flex-col gap-3 leading-relaxed text-stone-700 dark:text-stone-300';

/**
 * What it is and why, how to use it, what the colours mean, where the data
 * comes from, privacy, the name, and who made it: all the small print.
 */
export default class HelpPage extends Component {
  @service declare events: EventsService;
  @service declare locale: LocaleService;

  get scrapedAt() {
    const at = this.events.scrapedAt;

    return at
      ? new Intl.DateTimeFormat(this.locale.code, {
          dateStyle: 'full',
          timeStyle: 'short',
          timeZone: 'Europe/Zurich',
        }).format(new Date(at))
      : '';
  }

  /** A date for the example badges: in ten days. */
  get someDay() {
    const day = new Date(`${this.events.today}T12:00:00`);

    day.setDate(day.getDate() + 10);

    return formatDay(this.locale.code, day.toISOString().slice(0, 10), {
      day: 'numeric',
      month: 'short',
    });
  }

  <template>
    <main
      class="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 pb-16 sm:px-6"
      data-test-help
    >
      <div>
        <Button @isRenderless={{true}} @size="sm" @variant="outline" as |b|>
          <LinkTo @route="index" class={{b.classNames}} data-test-back>
            ←
            {{t "help.back"}}
          </LinkTo>
        </Button>
      </div>

      <section
        class="rounded-2xl border-2 border-danger bg-danger-subtle p-5 text-danger-bolder shadow-sm sm:p-6"
        role="note"
        data-test-help-section="disclaimer"
      >
        <h2 class="font-display text-xl font-bold sm:text-2xl">
          <span aria-hidden="true">⚠️</span>
          {{t "help.disclaimer.title"}}
        </h2>
        <ul class="mt-3 flex list-disc flex-col gap-2 ps-5 leading-relaxed">
          <li><strong>{{t "help.disclaimer.notSac"}}</strong></li>
          <li><strong>{{t "help.disclaimer.noBooking"}}</strong></li>
          <li><strong>{{t "help.disclaimer.mayBeWrong"}}</strong></li>
        </ul>
        <p class="mt-3 leading-relaxed">
          {{t "help.disclaimer.check"}}
          <ExternalLink
            @href="https://sac-interlaken.ch/index.php/termine?view=termine"
            @underline="always"
            class="font-semibold"
          >{{t "help.disclaimer.checkLink"}}</ExternalLink>.
        </p>
      </section>

      <section class={{card}} data-test-help-section="what">
        <h2 class={{headingClass}}>{{t "help.what.title"}}</h2>
        <div class={{proseClass}}>
          <p>{{t "help.what.intro"}}</p>
          <p>{{t "help.what.why"}}</p>
        </div>
      </section>

      <section class={{card}} data-test-help-section="how">
        <h2 class={{headingClass}}>{{t "help.how.title"}}</h2>
        <dl class="mt-3 flex flex-col gap-3 leading-relaxed">
          {{#each HOW as |key|}}
            <div>
              <dt class="font-semibold text-stone-900 dark:text-white">{{t
                  (concat "help.how." key ".title")
                }}</dt>
              <dd class="text-stone-700 dark:text-stone-300">{{t
                  (concat "help.how." key ".text")
                }}</dd>
            </div>
          {{/each}}
        </dl>
      </section>

      <section class={{card}} data-test-help-section="status">
        <h2 class={{headingClass}}>{{t "help.status.title"}}</h2>
        <p class={{proseClass}}>{{t "help.status.intro"}}</p>
        <dl class="mt-3 grid gap-x-4 gap-y-2 sm:grid-cols-[auto_1fr]">
          {{#each STATUSES as |s|}}
            <dt>
              <Badge
                @color={{s.color}}
                @variant="soft"
                @size="sm"
                @withDot={{true}}
              >{{t (concat "status." s.key) date=this.someDay}}</Badge>
            </dt>
            <dd class="mb-2 text-stone-700 sm:mb-0 dark:text-stone-300">{{t
                (concat "help.status." s.key)
              }}</dd>
          {{/each}}
        </dl>
      </section>

      <section class={{card}} data-test-help-section="data">
        <h2 class={{headingClass}}>{{t "help.data.title"}}</h2>
        <div class={{proseClass}}>
          <p>{{t "help.data.daily"}}</p>
          <ul class="flex flex-wrap gap-x-4 gap-y-1">
            {{#each SOURCES as |source|}}
              <li>
                <ExternalLink
                  @href={{source.url}}
                  @underline="always"
                >{{source.name}}</ExternalLink>
              </li>
            {{/each}}
          </ul>
          {{#if this.scrapedAt}}
            <p data-test-scraped-at>{{t
                "help.data.fresh"
                at=this.scrapedAt
              }}</p>
          {{/if}}
          <p class="font-semibold text-stone-900 dark:text-white">{{t
              "help.data.weekly"
            }}</p>
          <p>{{t "help.data.activities"}}</p>
          <p>{{t "help.data.grades"}}</p>
        </div>
      </section>

      <section class={{card}} data-test-help-section="privacy">
        <h2 class={{headingClass}}>{{t "help.privacy.title"}}</h2>
        <div class={{proseClass}}>
          <p>{{t "help.privacy.text"}}</p>
          <p>{{t "help.privacy.leaders"}}</p>
        </div>
      </section>

      <section class={{card}} data-test-help-section="name">
        <h2 class={{headingClass}}>{{t "help.name.title"}}</h2>
        <div class={{proseClass}}>
          <p>{{t "help.name.boedeli"}}</p>
          <p>{{t "help.name.sack"}}</p>
          <p>{{t "help.name.ibex"}}</p>
        </div>
      </section>

      <section class={{card}} data-test-help-section="credits">
        <h2 class={{headingClass}}>{{t "help.credits.title"}}</h2>
        <div class={{proseClass}}>
          <p>
            {{t "help.credits.made"}}
            <ExternalLink
              @href="https://vast.ch"
              @underline="always"
              data-test-vast
            >vast.ch</ExternalLink>.
            {{t "help.credits.tools"}}
          </p>
          <p>
            {{t "help.credits.code"}}
            <ExternalLink
              @href={{GITHUB}}
              @underline="always"
            >GitHub</ExternalLink>.
            {{t "help.credits.issues"}}
            <ExternalLink @href="{{GITHUB}}/issues" @underline="always">{{t
                "help.credits.issuesLink"
              }}</ExternalLink>.
          </p>
          <p>{{t "help.credits.data"}}</p>
        </div>
      </section>
    </main>
  </template>
}
