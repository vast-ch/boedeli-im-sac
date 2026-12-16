import Route from '@ember/routing/route';

export default class HelpRoute extends Route {
  // The page scrolls where the app says (app/services/calendar.ts), so the
  // help opens at its top, not where the list was
  activate() {
    window.scrollTo(0, 0);
  }
}
