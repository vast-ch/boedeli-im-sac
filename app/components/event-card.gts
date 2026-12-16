import Component from '@glimmer/component';
import { service } from '@ember/service';
import { concat } from '@ember/helper';
import { on } from '@ember/modifier';
import { t } from 'ember-intl';
import { Chip } from 'frontile';

import InterestedButton from './interested-button.gts';
import DateBlock from './date-block.gts';
import StarButton from './star-button.gts';
import StatusBadge from './status-badge.gts';
import { ACTIVITY_ICON } from './labels.ts';
import { daysBetween } from '../events/dates.ts';

import type InterestedService from '../services/interested.ts';
import type CalendarService from '../services/calendar.ts';
import type EventsService from '../services/events.ts';
import type { ClubEvent } from '../events/types.ts';

interface Signature {
  Args: { event: ClubEvent };
}

const gt = (a: number, b: number) => a > b;

/**
 * One event in the list: when, what, how hard, who leads, and whether you
 * can still go. The whole card opens the details; it's a link, so it can be
 * opened in a new tab or copied too.
 */
export default class EventCard extends Component<Signature> {
  @service declare calendar: CalendarService;
  @service declare events: EventsService;
  @service declare interested: InterestedService;

  get days() {
    return daysBetween(this.args.event.start, this.args.event.end);
  }

  get activities() {
    return this.args.event.activities.map((activity) => ({
      activity,
      icon: ACTIVITY_ICON[activity],
    }));
  }

  get href() {
    const url = new URL(window.location.href);

    url.searchParams.set('event', this.args.event.id);

    return url.pathname + url.search;
  }

  get isInterested() {
    return this.interested.has(this.args.event.id);
  }

  get isPast() {
    return this.args.event.end < this.events.today;
  }

  open = (event: MouseEvent) => {
    // A new tab or window: let the browser do it
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0)
      return;

    event.preventDefault();
    this.calendar.open(this.args.event.id);
  };

  <template>
    <article
      class="group relative flex gap-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md sm:gap-4 sm:p-4 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-stone-700
        {{if this.isPast 'opacity-60'}}
        {{if
          this.isInterested
          'border-2 border-success bg-success-subtle shadow-lg shadow-success/20 hover:border-success dark:border-success dark:bg-success-subtle dark:hover:border-success'
        }}"
      data-test-event={{@event.id}}
      data-test-interested={{if this.isInterested "yes"}}
    >
      <DateBlock @event={{@event}} />

      <div class="min-w-0 flex-1">
        <h3
          class="pe-24 font-display text-lg leading-snug font-bold text-stone-900 dark:text-white"
        >
          <a
            href={{this.href}}
            class="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none group-has-[a:focus-visible]:ring-2"
            {{on "click" this.open}}
            data-test-open
          >{{@event.title}}</a>
        </h3>

        <p
          class="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-stone-600 dark:text-stone-400"
        >
          {{#if @event.startTime}}
            <span>🕐
              {{@event.startTime}}{{#if
                @event.endTime
              }}–{{@event.endTime}}{{/if}}</span>
          {{/if}}
          {{#if (gt this.days 1)}}
            <span>🏕️ {{t "event.days" count=this.days}}</span>
          {{/if}}
          {{#if @event.leader.name}}
            <span>👤 {{@event.leader.name}}</span>
          {{/if}}
          {{#if @event.meetingPoint}}
            <span class="truncate">📍 {{@event.meetingPoint}}</span>
          {{/if}}
        </p>

        <div class="mt-2 flex flex-wrap items-center gap-1.5">
          {{#each this.activities as |a|}}
            <Chip @variant="soft" @size="xs">
              <span aria-hidden="true">{{a.icon}}</span>
              {{t (concat "activity." a.activity)}}
            </Chip>
          {{/each}}
          {{#if @event.grade}}
            <Chip @variant="outline" @size="xs" title={{t "event.grade"}}><span
                class="font-mono"
              >{{@event.grade}}</span></Chip>
          {{/if}}
          <StatusBadge @event={{@event}} />
        </div>
      </div>

      {{! Above the card's link (z-1), below the sticky month heading (z-10) }}
      <div class="absolute end-2 top-2 z-1 flex items-center gap-1">
        <InterestedButton @event={{@event}} />
        <StarButton @event={{@event}} />
      </div>
    </article>
  </template>
}
