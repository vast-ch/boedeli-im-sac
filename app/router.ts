import EmberRouter from '@embroider/router';

import config from './config/environment.ts';

export default class Router extends EmberRouter {
  location = config.locationType;
  rootURL = config.rootURL;
}

// One page: the calendar. Its state (filters, view, the open event) lives in
// the URL's query string (app/services/calendar.ts), so a link can be shared.
Router.map(function () {});
