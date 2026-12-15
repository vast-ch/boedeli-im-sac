import Component from '@glimmer/component';
import { service } from '@ember/service';
import { t } from 'ember-intl';
import { Button } from 'frontile';

import { appUrl, download, slug } from '../events/download.ts';
import { googleCalendarUrl, toIcs } from '../events/ics.ts';

import type { ClubEvent } from '../events/types.ts';
import type IntlService from 'ember-intl/services/intl';

interface Signature {
  Args: { event: ClubEvent };
}

/** Into your calendar: a file for any calendar app, or Google's page. */
export default class CalendarButtons extends Component<Signature> {
  @service declare intl: IntlService;

  get google() {
    return googleCalendarUrl(this.args.event, appUrl());
  }

  ics = () => {
    const { event } = this.args;

    download(
      `${slug(event.title)}.ics`,
      toIcs([event], {
        name: event.title,
        appUrl: appUrl(),
        labels: icsLabels(this.intl),
      }),
      'text/calendar',
    );
  };

  <template>
    <Button @variant="outline" @size="sm" @onPress={{this.ics}} data-test-ics>
      📅
      {{t "calendar.ics"}}
    </Button>
    <Button @isRenderless={{true}} @variant="outline" @size="sm" as |b|>
      <a
        href={{this.google}}
        target="_blank"
        rel="noopener noreferrer"
        class={{b.classNames}}
        data-test-google
      >{{t "calendar.google"}} ↗</a>
    </Button>
  </template>
}

/** The words in a calendar entry's description, in the visitor's language. */
export function icsLabels(intl: IntlService) {
  return {
    grade: intl.t('event.grade'),
    leader: intl.t('detail.leader'),
    meetingPoint: intl.t('detail.meetingPoint'),
    cost: intl.t('detail.cost'),
    details: intl.t('calendar.details'),
    full: intl.t('status.full'),
  };
}
