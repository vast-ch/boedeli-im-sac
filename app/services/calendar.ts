import Service, { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';

import {
  applyFilters,
  byMonth,
  countBy,
  filtersFromParams,
  filtersToParams,
  NO_FILTERS,
} from '../events/filter.ts';
import { ACTIVITIES, GROUPS } from '../events/types.ts';

import type { Filters } from '../events/filter.ts';
import type { Activity, Group } from '../events/types.ts';
import type EventsService from './events.ts';
import type InterestedService from './interested.ts';
import type StarredService from './starred.ts';

export type View = 'list' | 'calendar';

/**
 * What the visitor looks at: the filters, list or calendar, which month, which
 * event is open. All of it lives in the URL, so a link shows the same thing
 * (`?act=ski&open=1&event=1244`), and Back closes an open event.
 */
export default class CalendarService extends Service {
  @service declare events: EventsService;
  @service declare starred: StarredService;
  @service declare interested: InterestedService;

  @tracked filters: Filters = NO_FILTERS;
  @tracked view: View = 'list';
  /** The month the calendar shows, YYYY-MM. */
  @tracked month = '';
  @tracked openId?: string;
  /** The last event opened: the drawer shows it while it slides away. */
  @tracked lastId?: string;

  /**
   * Where the list was scrolled to, and for which filters: back on the list
   * with the same filters, it's there again; new filters start at today.
   * For this visit only, so a reload starts at today.
   */
  listPlace?: { y: number; filters: Filters };

  setup() {
    // The list decides where it starts (today, or where you were), not the
    // browser
    window.history.scrollRestoration = 'manual';
    this.#read();
    window.addEventListener('popstate', () => this.#read());
  }

  #read() {
    const params = new URLSearchParams(window.location.search);

    const filters = filtersFromParams(params, {
      activities: ACTIVITIES,
      groups: GROUPS,
    });

    // The same filters stay the same object: the list then knows nothing
    // changed (Back from the help) and keeps its place
    if (JSON.stringify(filters) !== JSON.stringify(this.filters)) {
      this.filters = filters;
    }
    this.view = params.get('view') === 'calendar' ? 'calendar' : 'list';
    this.month = /^\d{4}-\d{2}$/.test(params.get('month') ?? '')
      ? params.get('month')!
      : this.events.today.slice(0, 7);
    this.openId = params.get('event') ?? undefined;
    if (this.openId) this.lastId = this.openId;
  }

  /** The URL as the state is: replaced, or pushed when Back should undo it. */
  syncUrl(push = false) {
    const url = new URL(window.location.href);

    filtersToParams(this.filters, url.searchParams);

    const set = (key: string, value?: string) => {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    };

    set('view', this.view === 'calendar' ? 'calendar' : undefined);
    set(
      'month',
      this.view === 'calendar' && this.month !== this.events.today.slice(0, 7)
        ? this.month
        : undefined,
    );
    set('event', this.openId);

    if (url.href === window.location.href) return;

    if (push) window.history.pushState(null, '', url);
    else window.history.replaceState(window.history.state, '', url);
  }

  // --- What to show -------------------------------------------------------

  get visible() {
    return applyFilters(
      this.events.all,
      this.filters,
      this.events.today,
      this.starred.ids,
      this.interested.ids,
    );
  }

  get months() {
    return byMonth(this.visible);
  }

  get openEvent() {
    return this.events.find(this.openId);
  }

  get lastEvent() {
    return this.events.find(this.lastId);
  }

  /** How many a quick filter would show switched on, the others as they are. */
  countWith = (change: Partial<Filters>) =>
    applyFilters(
      this.events.all,
      { ...this.filters, ...change },
      this.events.today,
      this.starred.ids,
      this.interested.ids,
    ).length;

  get quickCounts() {
    return {
      open: this.countWith({ open: true }),
      multiDay: this.countWith({ multiDay: true }),
      starred: this.countWith({ starred: true }),
      interested: this.countWith({ interested: true }),
    };
  }

  /** How many each activity chip would show, with the other filters on. */
  get activityCounts() {
    return countBy(
      applyFilters(
        this.events.all,
        { ...this.filters, activities: [] },
        this.events.today,
        this.starred.ids,
        this.interested.ids,
      ),
      (e) => e.activities,
    );
  }

  get groupCounts() {
    return countBy(
      applyFilters(
        this.events.all,
        { ...this.filters, groups: [] },
        this.events.today,
        this.starred.ids,
        this.interested.ids,
      ),
      (e) => e.groups,
    );
  }

  /** Every leader with how many events the other filters leave, by name. */
  get leaderCounts() {
    return countBy(
      applyFilters(
        this.events.all,
        { ...this.filters, leaders: [] },
        this.events.today,
        this.starred.ids,
        this.interested.ids,
      ),
      (e) => (e.leader ? [e.leader.name] : []),
    );
  }

  get isFiltered() {
    const f = this.filters;

    return Boolean(
      f.q ||
      f.activities.length ||
      f.groups.length ||
      f.leaders.length ||
      f.open ||
      f.multiDay ||
      f.starred ||
      f.interested ||
      f.ids.length,
    );
  }

  // --- Changing it (arrow functions: templates pass them around) ----------

  update = (change: Partial<Filters>) => {
    this.filters = { ...this.filters, ...change };
    this.syncUrl();
  };

  search = (q: string) => this.update({ q });

  toggleActivity = (activity: Activity) => {
    const now = this.filters.activities;

    this.update({
      activities: now.includes(activity)
        ? now.filter((a) => a !== activity)
        : [...now, activity],
    });
  };

  toggleGroup = (group: Group) => {
    const now = this.filters.groups;

    this.update({
      groups: now.includes(group)
        ? now.filter((g) => g !== group)
        : [...now, group],
    });
  };

  setLeaders = (leaders: string[]) => this.update({ leaders });

  /** Only this leader's events, from the event's drawer. */
  showLeader = (name: string) => {
    this.filters = { ...NO_FILTERS, leaders: [name] };
    this.view = 'list';
    this.openId = undefined;
    this.syncUrl(true);
  };

  /** A list someone shared: these events only. */
  get sharedIds() {
    return this.filters.ids;
  }

  /** What a "share this list" link holds: the events on screen. */
  get shareIds() {
    return this.visible.map(({ id }) => id);
  }

  reset = () => {
    this.filters = NO_FILTERS;
    this.syncUrl();
  };

  setView = (view: View) => {
    this.view = view;
    this.syncUrl();
  };

  showMonth = (month: string) => {
    this.month = month;
    this.syncUrl();
  };

  open = (id: string) => {
    this.openId = id;
    this.lastId = id;
    this.syncUrl(true);
  };

  close = () => {
    if (!this.openId) return;

    this.openId = undefined;
    this.syncUrl();
  };
}

declare module '@ember/service' {
  interface Registry {
    calendar: CalendarService;
  }
}
