import Route from '@ember/routing/route';
import { service } from '@ember/service';

import type CalendarService from '../services/calendar.ts';
import type EventsService from '../services/events.ts';
import type LocaleService from '../services/locale.ts';

export default class ApplicationRoute extends Route {
  @service declare calendar: CalendarService;
  @service('events') declare clubEvents: EventsService;
  @service declare locale: LocaleService;

  async beforeModel() {
    this.locale.setup();
    this.calendar.setup();
    await this.clubEvents.load();
  }
}
