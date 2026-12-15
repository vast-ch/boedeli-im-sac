import Component from '@glimmer/component';
import { service } from '@ember/service';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { t } from 'ember-intl';
import { Button } from 'frontile';

import EventCard from './event-card.gts';
import { ACTIVITY_ICON } from './labels.ts';
import {
  addMonths,
  formatDay,
  formatMonth,
  monthGrid,
} from '../events/format.ts';
import { statusOf } from '../events/status.ts';

import type CalendarService from '../services/calendar.ts';
import type EventsService from '../services/events.ts';
import type LocaleService from '../services/locale.ts';
import type { ClubEvent } from '../events/types.ts';

// Written out in full: Tailwind only builds classes it can read here
const PILL: Record<string, string> = {
  success:
    'bg-success-subtle text-success-bolder border-success-soft hover:bg-success-muted',
  warning:
    'bg-warning-subtle text-warning-bolder border-warning-soft hover:bg-warning-muted',
  danger:
    'bg-danger-subtle text-danger-bolder border-danger-soft hover:bg-danger-muted line-through decoration-1',
  secondary:
    'bg-secondary-subtle text-secondary-bolder border-secondary-soft hover:bg-secondary-muted',
  neutral:
    'bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700',
};

/**
 * A month on a wall calendar: what's on which day, so clashes and free
 * weekends show at a glance. A multi-day tour is on each of its days. Below
 * it, the month's events as cards. On a phone the days show dots.
 */
export default class MonthView extends Component {
  @service declare calendar: CalendarService;
  @service declare events: EventsService;
  @service declare locale: LocaleService;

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
            pill: PILL[statusOf(event, today).color] ?? PILL.neutral,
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

  get list() {
    return this.inMonth;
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
        ><span aria-hidden="true" class="rtl:rotate-180">‹</span></Button>
        <Button
          @size="sm"
          @variant="outline"
          @onPress={{this.next}}
          aria-label={{t "month.next"}}
          data-test-next
        ><span aria-hidden="true" class="rtl:rotate-180">›</span></Button>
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
                      <button
                        type="button"
                        class="rounded border px-0.5 text-xs {{e.pill}}"
                        title={{e.event.title}}
                        aria-label={{e.event.title}}
                        {{on "click" (fn this.calendar.open e.event.id)}}
                      >{{e.icon}}</button>
                    {{/each}}
                  </div>
                  <div class="hidden flex-col gap-0.5 sm:flex">
                    {{#each cell.events as |e|}}
                      <button
                        type="button"
                        class="truncate rounded-md border px-1 py-0.5 text-start text-xs leading-tight
                          {{e.pill}}
                          {{if e.continues 'opacity-70'}}"
                        title={{e.event.title}}
                        {{on "click" (fn this.calendar.open e.event.id)}}
                        data-test-pill={{e.event.id}}
                      >
                        {{#if e.continues}}↳{{else}}{{e.icon}}{{/if}}
                        {{e.event.title}}
                      </button>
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

      {{#if this.list.length}}
        <ol class="mt-6 flex flex-col gap-3">
          {{#each this.list key="id" as |event|}}
            <li><EventCard @event={{event}} /></li>
          {{/each}}
        </ol>
      {{else}}
        <p class="mt-6 text-center text-stone-600 dark:text-stone-400">
          {{t "month.empty"}}
        </p>
      {{/if}}
    </section>
  </template>
}
