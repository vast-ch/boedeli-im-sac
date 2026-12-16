import Component from '@glimmer/component';
import type { TOC } from '@ember/component/template-only';
import { service } from '@ember/service';
import { t } from 'ember-intl';
import { Button } from 'frontile';

import { modifier } from 'ember-modifier';

import EventCard from './event-card.gts';
import { isPast } from '../events/filter.ts';
import { formatDay, formatMonth } from '../events/format.ts';

import type RouterService from '@ember/routing/router-service';
import type CalendarService from '../services/calendar.ts';
import type EventsService from '../services/events.ts';
import type LocaleService from '../services/locale.ts';
import type { Filters } from '../events/filter.ts';

const eq = (a: unknown, b: unknown) => a === b;

/**
 * Scroll the list to the today line, below the sticky filters and month
 * heading.
 */
function scrollToToday() {
  const line = document.querySelector<HTMLElement>('[data-test-today]');

  if (!line) {
    window.scrollTo(0, 0);
    return;
  }

  const filters =
    document.querySelector<HTMLElement>('[data-test-filters]')?.offsetHeight ??
    0;
  const heading =
    line.closest('section')?.querySelector<HTMLElement>('[data-test-month]')
      ?.offsetHeight ?? 0;
  const top = line.getBoundingClientRect().top + window.scrollY;

  window.scrollTo(0, Math.max(0, top - filters - heading - 8));
}

/**
 * The agenda: month by month, the month's name staying on top. The whole
 * year, past ones dimmed above a line at today, where it starts.
 */
export default class EventList extends Component {
  @service declare calendar: CalendarService;
  @service declare events: EventsService;
  @service declare locale: LocaleService;
  @service declare router: RouterService;

  /** Some in the list are over: only then is there something to divide. */
  get hasPast() {
    const today = this.events.today;

    return this.calendar.visible.some((event) => isPast(event, today));
  }

  /** The first event that isn't over: the today line goes above it. */
  get firstUpcoming() {
    const today = this.events.today;

    if (!this.hasPast) return undefined;

    return this.calendar.visible
      .filter((event) => !isPast(event, today))
      .sort(
        (a, b) =>
          a.start.localeCompare(b.start) ||
          (a.startTime ?? '').localeCompare(b.startTime ?? ''),
      )[0]?.id;
  }

  /** Some are over and none is still to come: the line goes at the end. */
  get lineAtEnd() {
    return this.hasPast && !this.firstUpcoming;
  }

  get todayLabel() {
    return formatDay(this.locale.code, this.events.today, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  }

  /**
   * Where the list starts: where you left it, if the filters are the same;
   * else at today. It notes where you are as you scroll (by the time it's
   * taken away, the page has already shrunk).
   */
  place = modifier((_element: HTMLElement, [filters]: [Filters]) => {
    const before = this.calendar.listPlace;
    let leaving = false;
    const note = () => {
      if (!leaving) this.calendar.listPlace = { y: window.scrollY, filters };
    };
    // Off to another page: the next one may scroll to the top first, while
    // the list is still here, so stop noting
    const leave = () => (leaving = true);

    requestAnimationFrame(() => {
      if (before && before.filters === filters) window.scrollTo(0, before.y);
      else scrollToToday();
      note();
      window.addEventListener('scroll', note, { passive: true });
    });
    this.router.on('routeWillChange', leave);

    return () => {
      window.removeEventListener('scroll', note);
      this.router.off('routeWillChange', leave);
    };
  });

  get months() {
    return this.calendar.months.map(({ month, events }) => ({
      month,
      name: formatMonth(this.locale.code, month),
      events,
    }));
  }

  <template>
    {{#if this.months.length}}
      <div {{this.place this.calendar.filters}}></div>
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
              {{#if (eq event.id this.firstUpcoming)}}
                <TodayLine @label={{this.todayLabel}} />
              {{/if}}
              <li><EventCard @event={{event}} /></li>
            {{/each}}
          </ol>
        </section>
      {{/each}}
      {{#if this.lineAtEnd}}
        <ol class="mt-3"><TodayLine @label={{this.todayLabel}} /></ol>
      {{/if}}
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

/** Today: past ones above, what's coming below. */
const TodayLine: TOC<{ Args: { label: string } }> = <template>
  <li
    class="flex items-center gap-3 py-1 text-sm font-bold text-primary"
    data-test-today
  >
    <span class="h-0.5 flex-1 rounded-full bg-primary"></span>
    <span class="whitespace-nowrap">{{t "list.today" date=@label}}</span>
    <span class="h-0.5 flex-1 rounded-full bg-primary"></span>
  </li>
</template>;
