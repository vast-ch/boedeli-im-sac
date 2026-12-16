import Service from '@ember/service';

import { StoredSet } from '../utils/stored-set.ts';

/** The events you starred, in this browser only. */
export default class StarredService extends Service {
  #store = new StoredSet('boedeli-im-sac:starred');

  get ids() {
    return this.#store.ids;
  }

  has = (id: string) => this.#store.has(id);
  toggle = (id: string) => this.#store.toggle(id);
  addAll = (ids: readonly string[]) => this.#store.addAll(ids);
}

declare module '@ember/service' {
  interface Registry {
    starred: StarredService;
  }
}
