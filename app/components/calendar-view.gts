import Component from '@glimmer/component';
import { service } from '@ember/service';
import { fn } from '@ember/helper';
import { t } from 'ember-intl';
import { Button } from 'frontile';

import { ACTIVITY_ICON } from './labels.ts';
import {
  addMonths,
  formatDay,
  formatMonth,
  monthGrid,
} from '../events/format.ts';
import { statusOf } from '../events/status.ts';

import type InterestedService from '../services/interested.ts';
import type CalendarService from '../services/calendar.ts';
import type EventsService from '../services/events.ts';
import type LocaleService from '../services/locale.ts';
import type { ClubEvent } from '../events/types.ts';

/**
 * A month on a wall calendar: what's on which day, so clashes and free
 * weekends show at a glance. A multi-day tour is on each of its days. On a
 * phone the days show an icon per event; a tap opens it.
 */
// One you're interested in: a green ring and a tick, whatever its status
// colour
const INTERESTED =
  'ring-2 ring-success ring-offset-1 ring-offset-white font-bold shadow-md shadow-success/30 dark:ring-offset-stone-900';

export default class CalendarView extends Component {
  @service declare calendar: CalendarService;
  @service declare events: EventsService;
  @service declare locale: LocaleService;
  @service declare interested: InterestedService;

  get month() {
    return this.calendar.month;
  }

  get title() {
    return formatMonth(this.locale.code, this.month);
  }

  get weekdays() {
    // 2024-01-01 was a Monday
    return [1, 2, 3, 4, 5, 6, 7].map((d) =>
      formatDay(this.locale.code, `2024-01-0${d}`, { weekday: 'short' }),
    );
  }

  /** The filtered events, past ones too: a month is a month. */
  get inMonth(): ClubEvent[] {
    const first = `${this.month}-01`;
    const last = `${this.month}-31`;

    return this.calendar.visibleWithPast.filter(
      (e) => e.start <= last && e.end >= first,
    );
  }

  get weeks() {
    const today = this.events.today;

    return monthGrid(this.month).map((week) =>
      week.map((day) => {
        if (!day) return null;

        const events = this.inMonth
          .filter((e) => e.start <= day && e.end >= day)
          .map((event) => ({
            event,
            icon: event.activities[0]
              ? ACTIVITY_ICON[event.activities[0]]
              : '•',
            color: statusOf(event, today).color,
            isFull: event.full,
            isInterested: this.interested.has(event.id),
            continues: event.start < day,
          }));

        return {
          day,
          number: Number(day.slice(8)),
          isToday: day === today,
          isWeekend: [5, 6].includes(
            (new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7,
          ),
          events,
        };
      }),
    );
  }

  previous = () => this.calendar.showMonth(addMonths(this.month, -1));
  next = () => this.calendar.showMonth(addMonths(this.month, 1));
  thisMonth = () => this.calendar.showMonth(this.events.today.slice(0, 7));

  <template>
    <section class="mt-4" aria-labelledby="month-title" data-test-month-view>
      <div class="mb-3 flex items-center gap-2">
        <h2
          id="month-title"
          class="flex-1 font-display text-2xl font-bold capitalize"
          data-test-month-title
        >{{this.title}}</h2>
        <Button @size="sm" @variant="outline" @onPress={{this.thisMonth}}>
          {{t "month.today"}}
        </Button>
        <Button
          @size="sm"
          @variant="outline"
          @onPress={{this.previous}}
          aria-label={{t "month.previous"}}
          data-test-previous
        ><svg
            viewBox="0 0 24 24"
            class="size-4 rtl:rotate-180"
            fill="none"
            stroke="currentColor"
            stroke-width="2.75"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          ><path d="m15 5-7 7 7 7" /></svg></Button>
        <Button
          @size="sm"
          @variant="outline"
          @onPress={{this.next}}
          aria-label={{t "month.next"}}
          data-test-next
        ><svg
            viewBox="0 0 24 24"
            class="size-4 rtl:rotate-180"
            fill="none"
            stroke="currentColor"
            stroke-width="2.75"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          ><path d="m9 5 7 7-7 7" /></svg></Button>
      </div>

      <div
        class="overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900"
        role="grid"
        aria-labelledby="month-title"
      >
        <div
          class="grid grid-cols-7 border-b border-stone-200 bg-stone-100 text-center text-xs font-semibold text-stone-600 uppercase dark:border-stone-800 dark:bg-stone-800 dark:text-stone-400"
          role="row"
        >
          {{#each this.weekdays as |name|}}
            <div class="py-1.5" role="columnheader">{{name}}</div>
          {{/each}}
        </div>

        {{#each this.weeks as |week|}}
          <div
            class="grid grid-cols-7 border-b border-stone-200 last:border-b-0 dark:border-stone-800"
            role="row"
          >
            {{#each week as |cell|}}
              {{#if cell}}
                <div
                  class="min-h-16 border-e border-stone-200 p-1 last:border-e-0 sm:min-h-24 dark:border-stone-800
                    {{if cell.isWeekend 'bg-stone-50 dark:bg-stone-900/60'}}"
                  role="gridcell"
                  data-test-day={{cell.day}}
                >
                  <div
                    class="mb-0.5 flex size-6 items-center justify-center rounded-full text-xs font-semibold
                      {{if
                        cell.isToday
                        'bg-primary text-white'
                        'text-stone-500'
                      }}"
                  >{{cell.number}}</div>

                  {{! Phone: a dot per event; wider: a pill with the title }}
                  <div class="flex flex-wrap gap-0.5 sm:hidden">
                    {{#each cell.events as |e|}}
                      <Button
                        @variant="soft"
                        @color={{e.color}}
                        @size="xs"
                        @onPress={{fn this.calendar.open e.event.id}}
                        title={{e.event.title}}
                        aria-label={{e.event.title}}
                        class={{if e.isInterested INTERESTED}}
                        data-test-interested={{if e.isInterested "yes"}}
                      >{{e.icon}}</Button>
                    {{/each}}
                  </div>
                  {{! A grid track: the button fills the day, the title truncates }}
                  <div class="hidden grid-cols-[minmax(0,1fr)] gap-0.5 sm:grid">
                    {{#each cell.events as |e|}}
                      <Button
                        @variant="soft"
                        @color={{e.color}}
                        @size="xs"
                        @onPress={{fn this.calendar.open e.event.id}}
                        title={{e.event.title}}
                        class={{if e.isInterested INTERESTED}}
                        data-test-pill={{e.event.id}}
                        data-test-interested={{if e.isInterested "yes"}}
                      >
                        <span
                          class="min-w-0 flex-1 truncate text-start
                            {{if e.isFull 'line-through'}}
                            {{if e.continues 'opacity-70'}}"
                        >
                          {{#if e.isInterested}}✓{{/if}}
                          {{#if e.continues}}↳{{else}}{{e.icon}}{{/if}}
                          {{e.event.title}}
                        </span>
                      </Button>
                    {{/each}}
                  </div>
                </div>
              {{else}}
                <div
                  class="border-e border-stone-200 bg-stone-50/60 last:border-e-0 dark:border-stone-800 dark:bg-stone-950/40"
                  role="gridcell"
                ></div>
              {{/if}}
            {{/each}}
          </div>
        {{/each}}
      </div>

      {{#unless this.inMonth.length}}
        <p
          class="mt-6 text-center text-stone-600 dark:text-stone-400"
          data-test-month-empty
        >
          {{t "month.empty"}}
        </p>
      {{/unless}}
    </section>
  </template>
}
