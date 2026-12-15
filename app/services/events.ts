import Service from '@ember/service';
import { tracked } from '@glimmer/tracking';

import { todayInZurich } from '../events/dates.ts';

import type { ClubEvent, EventData } from '../events/types.ts';

/**
 * The club's events, from public/data/events.json (written by
 * scripts/scrape.ts). Loaded once; the service worker keeps a copy for
 * offline use and fetches a fresh one when online.
 */
export default class EventsService extends Service {
  @tracked all: ClubEvent[] = [];
  @tracked scrapedAt?: string;
  @tracked failed = false;

  /** Today in Switzerland. Fixed for the visit: the list doesn't jump. */
  today = todayInZurich();

  #loading?: Promise<void>;

  load(): Promise<void> {
    this.#loading ??= this.#fetch();

    return this.#loading;
  }

  async #fetch() {
    try {
      const response = await fetch(
        `${import.meta.env.BASE_URL}data/events.json`,
      );

      if (!response.ok) throw new Error(String(response.status));

      const data = (await response.json()) as EventData;

      this.all = data.events;
      this.scrapedAt = data.scrapedAt;
    } catch {
      this.failed = true;
    }
  }

  /** Tests hand in their own events. */
  use(data: EventData) {
    this.all = data.events;
    this.scrapedAt = data.scrapedAt;
    this.#loading = Promise.resolve();
  }

  find(id: string | undefined): ClubEvent | undefined {
    return id ? this.all.find((event) => event.id === id) : undefined;
  }
}

declare module '@ember/service' {
  interface Registry {
    events: EventsService;
  }
}
