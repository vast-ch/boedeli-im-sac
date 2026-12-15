import Component from '@glimmer/component';
import { service } from '@ember/service';
import { concat } from '@ember/helper';
import { t } from 'ember-intl';
import { Badge } from 'frontile';

import { formatDay } from '../events/format.ts';
import { statusOf } from '../events/status.ts';

import type EventsService from '../services/events.ts';
import type LocaleService from '../services/locale.ts';
import type { ClubEvent } from '../events/types.ts';

interface Signature {
  Args: { event: ClubEvent; size?: 'sm' | 'md' };
}

/** Can I still go? "Sign up online", "Booked out", "Not out yet" ... */
export default class StatusBadge extends Component<Signature> {
  @service declare events: EventsService;
  @service declare locale: LocaleService;

  get status() {
    return statusOf(this.args.event, this.events.today);
  }

  get date() {
    const { date } = this.status;

    return date
      ? formatDay(this.locale.code, date, { day: 'numeric', month: 'short' })
      : '';
  }

  get color() {
    // Frontile's badge has no warning colour: amber is its tertiary
    const { color } = this.status;

    return color === 'warning' ? 'tertiary' : color;
  }

  <template>
    <Badge
      @color={{this.color}}
      @variant="soft"
      @size={{if @size @size "sm"}}
      @withDot={{true}}
      data-test-status={{this.status.key}}
    >
      {{t (concat "status." this.status.key) date=this.date}}
    </Badge>
  </template>
}
