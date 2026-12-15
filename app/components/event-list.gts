import Component from '@glimmer/component';
import { service } from '@ember/service';
import { t } from 'ember-intl';
import { Button } from 'frontile';

import EventCard from './event-card.gts';
import { formatMonth } from '../events/format.ts';

import type CalendarService from '../services/calendar.ts';
import type LocaleService from '../services/locale.ts';

/** The agenda: month by month, the month's name staying on top. */
export default class EventList extends Component {
  @service declare calendar: CalendarService;
  @service declare locale: LocaleService;

  get months() {
    return this.calendar.months.map(({ month, events }) => ({
      month,
      name: formatMonth(this.locale.code, month),
      events,
    }));
  }

  <template>
    {{#if this.months.length}}
      {{#each this.months key="month" as |m|}}
        <section class="mt-6" aria-labelledby="month-{{m.month}}">
          <h2
            id="month-{{m.month}}"
            class="scroll-mt-header sticky top-[var(--filters-height,0)] z-10 -mx-4 mb-3 flex items-baseline gap-2 border-b border-stone-200 bg-stone-50/95 px-4 py-2 font-display text-xl font-bold text-stone-800 backdrop-blur-md sm:-mx-6 sm:px-6 dark:border-stone-800 dark:bg-stone-950/95 dark:text-stone-200"
            data-test-month={{m.month}}
          >
            {{m.name}}
            <span class="text-sm font-normal text-stone-500">
              {{t "filters.count" count=m.events.length}}
            </span>
          </h2>
          <ol class="flex flex-col gap-3">
            {{#each m.events key="id" as |event|}}
              <li><EventCard @event={{event}} /></li>
            {{/each}}
          </ol>
        </section>
      {{/each}}
    {{else}}
      <div class="mt-12 text-center" data-test-empty>
        <p class="text-5xl" aria-hidden="true">🏔️</p>
        <p class="mt-3 font-display text-xl font-bold">{{t "empty.title"}}</p>
        <p class="mt-1 text-stone-600 dark:text-stone-400">
          {{t "empty.text"}}
        </p>
        {{#if this.calendar.isFiltered}}
          <div class="mt-4">
            <Button @color="primary" @onPress={{this.calendar.reset}}>
              {{t "filters.reset"}}
            </Button>
          </div>
        {{/if}}
      </div>
    {{/if}}
  </template>
}
