import EmberRouter from '@embroider/router';

import config from './config/environment.ts';

export default class Router extends EmberRouter {
  location = config.locationType;
  rootURL = config.rootURL;
}

// The calendar at /, its state (filters, view, the open event) in the URL's
// query string (app/services/calendar.ts), so a link can be shared. /help:
// what it is, how it works, where the data comes from, credits.
Router.map(function () {
  this.route('help');
});
