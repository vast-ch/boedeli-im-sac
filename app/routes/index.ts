import Route from '@ember/routing/route';
import { service } from '@ember/service';

import type CalendarService from '../services/calendar.ts';

export default class IndexRoute extends Route {
  @service declare calendar: CalendarService;

  // Back from /help: the filters and view are still in the service, so put
  // them back in the URL
  activate() {
    this.calendar.syncUrl();
  }
}
