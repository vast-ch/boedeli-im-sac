import Component from '@glimmer/component';
import { service } from '@ember/service';

import { formatDay } from '../events/format.ts';

import type LocaleService from '../services/locale.ts';
import type { ClubEvent } from '../events/types.ts';

interface Signature {
  Args: { event: ClubEvent };
}

/**
 * A tear-off calendar leaf: weekday, day, month. "15–17" for a few days,
 * "31–1" over "Dez–Jan" across a month's end.
 */
export default class DateBlock extends Component<Signature> {
  @service declare locale: LocaleService;

  get weekday() {
    return formatDay(this.locale.code, this.args.event.start, {
      weekday: 'short',
    });
  }

  get day() {
    const { start, end } = this.args.event;
    const first = Number(start.slice(8));

    if (start === end) return String(first);

    return `${first}–${Number(end.slice(8))}`;
  }

  /** Both months when it runs into the next one, so "31–1" reads right. */
  get month() {
    const { start, end } = this.args.event;
    const name = (day: string) =>
      formatDay(this.locale.code, day, { month: 'short' }).replace(/\.$/, '');

    return start.slice(0, 7) === end.slice(0, 7)
      ? name(start)
      : `${name(start)}–${name(end)}`;
  }

  get isRange() {
    return this.args.event.start !== this.args.event.end;
  }

  <template>
    <div
      class="flex w-16 shrink-0 flex-col self-start items-center overflow-hidden rounded-xl border border-stone-200 bg-stone-50 text-center sm:w-[4.5rem] dark:border-stone-700 dark:bg-stone-800"
      aria-hidden="true"
    >
      <span
        class="w-full bg-primary py-0.5 text-[0.7rem] font-semibold tracking-wide text-white uppercase"
      >{{this.weekday}}</span>
      <span
        class="px-1 pt-1 font-display leading-none font-extrabold text-stone-900 dark:text-white
          {{if this.isRange 'text-lg' 'text-2xl'}}"
      >{{this.day}}</span>
      <span class="pb-1 text-xs text-stone-600 dark:text-stone-400">
        {{this.month}}
      </span>
    </div>
  </template>
}
