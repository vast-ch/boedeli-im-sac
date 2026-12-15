import Service from '@ember/service';
import { tracked } from '@glimmer/tracking';

const KEY = 'boedeli-im-sac:starred';

/** The events you starred, in this browser only. */
export default class StarredService extends Service {
  @tracked ids: ReadonlySet<string> = this.#read();

  #read(): ReadonlySet<string> {
    try {
      const raw = window.localStorage.getItem(KEY);

      return new Set(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      return new Set();
    }
  }

  has = (id: string) => this.ids.has(id);

  toggle = (id: string) => {
    const next = new Set(this.ids);

    if (next.has(id)) next.delete(id);
    else next.add(id);

    this.ids = next;

    try {
      window.localStorage.setItem(KEY, JSON.stringify([...next]));
    } catch {
      // Private mode: starred for this visit only
    }
  };
}

declare module '@ember/service' {
  interface Registry {
    starred: StarredService;
  }
}
