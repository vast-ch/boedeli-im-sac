import Service from '@ember/service';

import { StoredSet } from '../utils/stored-set.ts';

/**
 * The events you ticked as interested in, in this browser only: they show
 * green everywhere. Just your note.
 */
export default class InterestedService extends Service {
  #store = new StoredSet('boedeli-im-sac:interested');

  get ids() {
    return this.#store.ids;
  }

  has = (id: string) => this.#store.has(id);
  toggle = (id: string) => this.#store.toggle(id);
  addAll = (ids: readonly string[]) => this.#store.addAll(ids);
}

declare module '@ember/service' {
  interface Registry {
    interested: InterestedService;
  }
}
