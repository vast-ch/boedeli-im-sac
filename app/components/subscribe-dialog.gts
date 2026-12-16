import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { service } from '@ember/service';
import { fn } from '@ember/helper';
import { t } from 'ember-intl';
import { Button, Modal } from 'frontile';

import { icsLabels } from './calendar-buttons.gts';
import { ACTIVITY_ICON } from './labels.ts';
import { appUrl, download } from '../events/download.ts';
import { toIcs } from '../events/ics.ts';
import { ACTIVITIES } from '../events/types.ts';

import type CalendarService from '../services/calendar.ts';
import type EventsService from '../services/events.ts';
import type StarredService from '../services/starred.ts';
import type IntlService from 'ember-intl/services/intl';

interface Signature {
  Args: { isOpen: boolean; onClose: () => void };
}

/**
 * The club in your own calendar. A subscription stays up to date by itself
 * (the feeds are rewritten every week); a download is a copy of now: the
 * starred ones, or what the filters show.
 */
export default class SubscribeDialog extends Component<Signature> {
  @service declare calendar: CalendarService;
  @service declare events: EventsService;
  @service declare intl: IntlService;
  @service declare starred: StarredService;

  @tracked copied?: string;

  feedUrl(name: string) {
    return new URL(`calendar/${name}.ics`, appUrl()).toString();
  }

  get feeds() {
    const counts = new Map(
      ACTIVITIES.map((a) => [
        a,
        this.events.all.filter((e) => e.activities.includes(a)).length,
      ]),
    );

    return [
      { name: 'all', icon: '🏔️', label: this.intl.t('subscribe.all') },
      ...ACTIVITIES.filter((a) => (counts.get(a) ?? 0) > 0).map((a) => ({
        name: a,
        icon: ACTIVITY_ICON[a],
        label: this.intl.t(`activity.${a}`),
      })),
    ].map((feed) => {
      const https = this.feedUrl(feed.name);

      return {
        ...feed,
        https,
        webcal: https.replace(/^https?:/, 'webcal:'),
        google: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(https.replace(/^https?:/, 'webcal:'))}`,
      };
    });
  }

  get starredEvents() {
    return this.events.all.filter((e) => this.starred.has(e.id));
  }

  copy = async (url: string) => {
    await navigator.clipboard.writeText(url);
    this.copied = url;
    setTimeout(() => (this.copied = undefined), 2000);
  };

  downloadStarred = () => this.#download(this.starredEvents, 'starred');
  downloadVisible = () => this.#download(this.calendar.visible, 'selection');

  #download(events: typeof this.events.all, name: string) {
    download(
      `sac-interlaken-${name}.ics`,
      toIcs(events, {
        name: this.intl.t(`subscribe.${name}Name`),
        appUrl: appUrl(),
        labels: icsLabels(this.intl),
      }),
      'text/calendar',
    );
  }

  <template>
    <Modal
      @isOpen={{@isOpen}}
      @onClose={{@onClose}}
      @size="lg"
      data-test-subscribe-dialog
      as |m|
    >
      <m.Header>{{t "subscribe.title"}}</m.Header>
      <m.Body>
        <div class="flex flex-col gap-5">
          <section>
            <h3 class="font-display text-lg font-bold">{{t
                "subscribe.liveTitle"
              }}</h3>
            <p class="mt-1 text-sm text-stone-600 dark:text-stone-400">
              {{t "subscribe.liveText"}}
            </p>
            <ul
              class="mt-3 flex flex-col divide-y divide-stone-200 dark:divide-stone-800"
            >
              {{#each this.feeds as |feed|}}
                <li
                  class="flex flex-wrap items-center gap-2 py-2"
                  data-test-feed={{feed.name}}
                >
                  <span class="flex-1 font-medium">
                    <span aria-hidden="true">{{feed.icon}}</span>
                    {{feed.label}}
                  </span>
                  <Button
                    @isRenderless={{true}}
                    @size="xs"
                    @color="primary"
                    as |b|
                  >
                    <a href={{feed.webcal}} class={{b.classNames}}>{{t
                        "subscribe.apple"
                      }}</a>
                  </Button>
                  <Button
                    @isRenderless={{true}}
                    @size="xs"
                    @variant="outline"
                    as |b|
                  >
                    <a
                      href={{feed.google}}
                      target="_blank"
                      rel="noopener noreferrer"
                      class={{b.classNames}}
                    >Google ↗</a>
                  </Button>
                  <Button
                    @size="xs"
                    @variant="plain"
                    @onPress={{fn this.copy feed.https}}
                  >
                    {{if
                      (eq this.copied feed.https)
                      (t "detail.copied")
                      (t "subscribe.copy")
                    }}
                  </Button>
                </li>
              {{/each}}
            </ul>
          </section>

          <section>
            <h3 class="font-display text-lg font-bold">{{t
                "subscribe.fileTitle"
              }}</h3>
            <p class="mt-1 text-sm text-stone-600 dark:text-stone-400">
              {{t "subscribe.fileText"}}
            </p>
            <div class="mt-3 flex flex-wrap gap-2">
              <Button
                @color="warning"
                @variant="outline"
                @onPress={{this.downloadStarred}}
                disabled={{eq this.starredEvents.length 0}}
                data-test-download-starred
              >
                ★
                {{t "subscribe.starred" count=this.starredEvents.length}}
              </Button>
              <Button
                @variant="outline"
                @onPress={{this.downloadVisible}}
                data-test-download-visible
              >
                {{t "subscribe.visible" count=this.calendar.visible.length}}
              </Button>
            </div>
          </section>
        </div>
      </m.Body>
    </Modal>
  </template>
}

const eq = (a: unknown, b: unknown) => a === b;
