import { pageTitle } from 'ember-page-title';
import { t } from 'ember-intl';
import { service } from '@ember/service';
import Component from '@glimmer/component';

import AppHeader from '../components/app-header.gts';
import AppFooter from '../components/app-footer.gts';
import EventDetail from '../components/event-detail.gts';
import EventList from '../components/event-list.gts';
import FilterBar from '../components/filter-bar.gts';
import CalendarView from '../components/calendar-view.gts';

import type CalendarService from '../services/calendar.ts';
import type EventsService from '../services/events.ts';

export default class Application extends Component {
  @service declare calendar: CalendarService;
  @service declare events: EventsService;

  get isCalendar() {
    return this.calendar.view === 'calendar';
  }

  <template>
    {{pageTitle (t "app.title")}}

    <div
      class="isolate flex min-h-full flex-col bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100"
    >
      <AppHeader />

      <main class="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 sm:px-6">
        {{#if this.events.failed}}
          <p
            class="mt-8 rounded-xl bg-danger-subtle p-4 text-danger-bolder"
            role="alert"
          >
            {{t "app.loadFailed"}}
          </p>
        {{else}}
          <FilterBar />

          {{#if this.isCalendar}}
            <CalendarView />
          {{else}}
            <EventList />
          {{/if}}
        {{/if}}
      </main>

      <AppFooter />
      <EventDetail />
    </div>
  </template>
}
