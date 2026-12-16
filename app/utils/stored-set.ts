import { tracked } from '@glimmer/tracking';

/**
 * A set of event ids kept in this browser's localStorage under `key`: the
 * starred ones, the ones you're interested in. Without storage (private
 * mode) it lasts for the visit.
 */
export class StoredSet {
  @tracked ids: ReadonlySet<string>;

  constructor(private key: string) {
    this.ids = this.#read();
  }

  #read(): ReadonlySet<string> {
    try {
      const raw = window.localStorage.getItem(this.key);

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

    this.#write(next);
  };

  /** All of these too: a shared list, kept. */
  addAll = (ids: readonly string[]) => {
    this.#write(new Set([...this.ids, ...ids]));
  };

  #write(next: ReadonlySet<string>) {
    this.ids = next;

    try {
      window.localStorage.setItem(this.key, JSON.stringify([...next]));
    } catch {
      // Private mode: for this visit only
    }
  }
}
