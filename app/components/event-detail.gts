import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { service } from '@ember/service';
import { concat, fn } from '@ember/helper';
import { t } from 'ember-intl';
import { Button, Chip, Drawer, ExternalLink } from 'frontile';

import InterestedButton from './interested-button.gts';
import CalendarButtons from './calendar-buttons.gts';
import GradeInfo from './grade-info.gts';
import StarButton from './star-button.gts';
import StatusBadge from './status-badge.gts';
import { ACTIVITY_ICON, GROUP_ICON } from './labels.ts';
import { daysBetween } from '../events/dates.ts';
import { canSignUp } from '../events/filter.ts';
import { formatDay, formatRange } from '../events/format.ts';
import { AUSSCHREIBUNG_URL, SAC_PAGES } from '../events/types.ts';

import type InterestedService from '../services/interested.ts';
import type CalendarService from '../services/calendar.ts';
import type EventsService from '../services/events.ts';
import type LocaleService from '../services/locale.ts';
import type { ClubEvent } from '../events/types.ts';
import type IntlService from 'ember-intl/services/intl';
import type Owner from '@ember/owner';

const WIDE = '(min-width: 768px)';

/**
 * Everything about one event, and what to do next: sign up on the club's
 * site, write to the leader, put it in your calendar, star it, share it.
 * From the right on a computer, from the bottom on a phone. Its id is in the
 * URL (?event=), so Back closes it and a link opens it.
 */
export default class EventDetail extends Component {
  @service declare calendar: CalendarService;
  @service declare interested: InterestedService;
  @service declare events: EventsService;
  @service declare intl: IntlService;
  @service declare locale: LocaleService;

  @tracked isWide = window.matchMedia(WIDE).matches;
  @tracked copied = false;

  constructor(owner: Owner, args: object) {
    super(owner, args);
    window
      .matchMedia(WIDE)
      .addEventListener('change', (e) => (this.isWide = e.matches));
  }

  get isInterested() {
    return this.event ? this.interested.has(this.event.id) : false;
  }

  /** The open one, or the last one while the drawer slides away. */
  get event(): ClubEvent | undefined {
    return this.calendar.openEvent ?? this.calendar.lastEvent;
  }

  get isOpen() {
    return Boolean(this.calendar.openEvent);
  }

  get when() {
    const e = this.event;

    if (!e) return '';

    return formatRange(this.locale.code, e.start, e.end, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  get days() {
    return this.event ? daysBetween(this.event.start, this.event.end) : 0;
  }

  get activities() {
    return (this.event?.activities ?? []).map((activity) => ({
      activity,
      icon: ACTIVITY_ICON[activity],
    }));
  }

  get groups() {
    return (this.event?.groups ?? []).map((group) => ({
      group,
      icon: GROUP_ICON[group],
    }));
  }

  get canSignUp() {
    return this.event ? canSignUp(this.event, this.events.today) : false;
  }

  /** The club's page for it: its Ausschreibung, else the page it's on. */
  get clubPage() {
    const e = this.event;

    if (!e || e.sacId) return undefined;

    const source = e.sources.find((s) => s !== 'jahresprogramm');

    return SAC_PAGES[source ?? 'jahresprogramm'];
  }

  get signUpBy() {
    const by = this.event?.signUpBy;

    return by
      ? formatDay(this.locale.code, by, {
          weekday: 'short',
          day: 'numeric',
          month: 'long',
        })
      : undefined;
  }

  get mapUrl() {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(this.event?.meetingPoint ?? '')}`;
  }

  get paragraphs() {
    return (this.event?.description ?? '').split(/\n{2,}/).filter(Boolean);
  }

  /** A mail to the leader, the subject already written. */
  mailto = (email: string) => {
    const e = this.event!;
    const subject = this.intl.t('detail.mailSubject', {
      title: e.title,
      date: formatDay(this.locale.code, e.start, {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
      }),
    });

    return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
  };

  share = async () => {
    const url = window.location.href;
    const title = this.event?.title ?? '';

    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // Cancelled
      }

      return;
    }

    await navigator.clipboard.writeText(url);
    this.copied = true;
    setTimeout(() => (this.copied = false), 2000);
  };

  <template>
    <Drawer
      @isOpen={{this.isOpen}}
      @onClose={{this.calendar.close}}
      @placement={{if this.isWide "right" "bottom"}}
      @size={{if this.isWide "lg" "xl"}}
      @variant="flat"
      data-test-detail
      as |d|
    >
      {{#let this.event as |e|}}
        {{#if e}}
          <d.Header>
            <div
              class="pe-8
                {{if this.isInterested 'border-s-4 border-success ps-3'}}"
            >
              <p class="text-sm font-semibold text-primary" data-test-when>
                {{this.when}}
                {{#if e.startTime}}
                  ·
                  {{e.startTime}}{{#if e.endTime}}–{{e.endTime}}{{/if}}
                {{/if}}
                {{#if (gt this.days 1)}}
                  ·
                  {{t "event.days" count=this.days}}
                {{/if}}
              </p>
              <h2
                id={{d.headerId}}
                class="mt-1 font-display text-2xl leading-tight font-extrabold text-stone-900 dark:text-white"
                data-test-detail-title
              >{{e.title}}</h2>
              <div class="mt-2 flex flex-wrap items-center gap-1.5">
                <StatusBadge @event={{e}} @size="md" />
                {{#each this.activities as |a|}}
                  <Chip @variant="soft">
                    <span aria-hidden="true">{{a.icon}}</span>
                    {{t (concat "activity." a.activity)}}
                  </Chip>
                {{/each}}
                {{#each this.groups as |g|}}
                  <Chip
                    @variant="soft"
                    @color="secondary"
                    title={{t (concat "group." g.group ".about")}}
                  >
                    <span aria-hidden="true">{{g.icon}}</span>
                    {{t (concat "group." g.group ".name")}}
                  </Chip>
                {{/each}}
              </div>
            </div>
          </d.Header>

          <d.Body>
            <div class="flex flex-col gap-6 pb-4">

              {{! What to do: the club's form first, then the rest }}
              <div class="flex flex-wrap gap-2" data-test-actions>
                {{#if e.sacId}}
                  {{! The club's page opens with this event unfolded and its
                    form ready: it wants a POST of the id }}
                  <form
                    action={{AUSSCHREIBUNG_URL}}
                    method="post"
                    target="_blank"
                  >
                    <input type="hidden" name="selektiert" value={{e.sacId}} />
                    <Button
                      @type="submit"
                      @color={{if this.canSignUp "primary" "neutral"}}
                      @variant={{if this.canSignUp "solid" "outline"}}
                      data-test-sign-up
                    >
                      {{#if this.canSignUp}}
                        {{#if e.signUpOnline}}
                          ✍️
                          {{t "detail.signUpOnline"}}
                        {{else}}
                          📄
                          {{t "detail.openAusschreibung"}}
                        {{/if}}
                      {{else}}
                        📄
                        {{t "detail.openAusschreibung"}}
                      {{/if}}
                      <span aria-hidden="true">↗</span>
                    </Button>
                  </form>
                {{else if this.clubPage}}
                  <Button @isRenderless={{true}} as |b|>
                    <a
                      href={{this.clubPage}}
                      target="_blank"
                      rel="noopener noreferrer"
                      class={{b.classNames}}
                      data-test-club-page
                    >📄 {{t "detail.openClubPage"}} ↗</a>
                  </Button>
                {{/if}}

                <InterestedButton @event={{e}} @withLabel={{true}} />
                <StarButton @event={{e}} @withLabel={{true}} />
                <CalendarButtons @event={{e}} />
                <Button
                  @variant="outline"
                  @size="sm"
                  @onPress={{this.share}}
                  data-test-share
                >
                  🔗
                  {{if this.copied (t "detail.copied") (t "detail.share")}}
                </Button>
              </div>

              {{#unless e.published}}
                <p
                  class="rounded-xl bg-stone-100 p-3 text-sm text-stone-700 dark:bg-stone-800 dark:text-stone-300"
                  data-test-not-published
                >
                  {{t "detail.notPublished"}}
                </p>
              {{/unless}}

              {{#if e.full}}
                <p
                  class="rounded-xl bg-danger-subtle p-3 text-sm text-danger-bolder"
                >
                  {{#if e.waitlist}}
                    {{t "detail.waitlist"}}
                  {{else}}
                    {{t "detail.full"}}
                  {{/if}}
                </p>
              {{/if}}

              {{#if this.paragraphs.length}}
                <section>
                  <h3 class="sr-only">{{t "detail.about"}}</h3>
                  <div
                    class="flex flex-col gap-3 text-base leading-relaxed whitespace-pre-line text-stone-800 dark:text-stone-200"
                    data-test-description
                  >
                    {{#each this.paragraphs as |paragraph|}}
                      <p>{{paragraph}}</p>
                    {{/each}}
                  </div>
                </section>
              {{/if}}

              <dl
                class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 rounded-2xl border border-stone-200 p-4 text-sm dark:border-stone-800"
              >
                {{#if e.grade}}
                  <dt class="font-semibold text-stone-500">{{t
                      "event.grade"
                    }}</dt>
                  <dd><GradeInfo @grade={{e.grade}} /></dd>
                {{/if}}

                {{#if e.meetingPoint}}
                  <dt class="font-semibold text-stone-500">{{t
                      "detail.meetingPoint"
                    }}</dt>
                  <dd>
                    {{e.meetingPoint}}
                    <ExternalLink @href={{this.mapUrl}} @underline="always">{{t
                        "detail.map"
                      }}</ExternalLink>
                  </dd>
                {{/if}}

                {{#if e.cost}}
                  <dt class="font-semibold text-stone-500">{{t
                      "detail.cost"
                    }}</dt>
                  <dd class="whitespace-pre-line">{{e.cost}}</dd>
                {{/if}}

                {{#if this.signUpBy}}
                  <dt class="font-semibold text-stone-500">{{t
                      "detail.signUpBy"
                    }}</dt>
                  <dd>{{this.signUpBy}}</dd>
                {{/if}}

                {{#if e.signUpTo}}
                  <dt class="font-semibold text-stone-500">{{t
                      "detail.signUpTo"
                    }}</dt>
                  <dd class="whitespace-pre-line">{{e.signUpTo}}</dd>
                {{/if}}

                {{#if e.signUpAsks.length}}
                  <dt class="font-semibold text-stone-500">{{t
                      "detail.formAsks"
                    }}</dt>
                  <dd>
                    <ul class="list-inside list-disc">
                      {{#each e.signUpAsks as |ask|}}
                        <li>{{ask}}</li>
                      {{/each}}
                    </ul>
                  </dd>
                {{/if}}

                {{#if e.leader}}
                  <dt class="font-semibold text-stone-500">{{t
                      "detail.leader"
                    }}</dt>
                  <dd data-test-leader>
                    <p>{{e.leader.name}}</p>
                    <ul class="mt-1 flex flex-col gap-1">
                      {{#each e.leader.emails as |email|}}
                        <li>
                          <ExternalLink
                            @href={{this.mailto email}}
                            @target="_self"
                            @showIcon={{false}}
                            @underline="always"
                            data-test-mail
                          >✉️
                            <span
                              class="break-all"
                            >{{email}}</span></ExternalLink>
                        </li>
                      {{/each}}
                      {{#each e.leader.phones as |phone|}}
                        <li>
                          <ExternalLink
                            @href="tel:{{phone}}"
                            @target="_self"
                            @showIcon={{false}}
                            @underline="always"
                          >📞 {{phone}}</ExternalLink>
                        </li>
                      {{/each}}
                    </ul>
                    <Button
                      @variant="soft"
                      @color="secondary"
                      @size="sm"
                      @onPress={{fn this.calendar.showLeader e.leader.name}}
                      class="mt-2"
                      data-test-leader-events
                    >
                      <span aria-hidden="true">🔎</span>
                      {{t "detail.leaderEvents"}}
                      <span aria-hidden="true">→</span>
                    </Button>
                  </dd>
                {{/if}}

                {{#if e.pdf}}
                  <dt class="font-semibold text-stone-500">PDF</dt>
                  <dd>
                    <ExternalLink @href={{e.pdf}} @underline="always">{{t
                        "detail.pdf"
                      }}</ExternalLink>
                  </dd>
                {{/if}}
              </dl>

              <p class="text-xs text-stone-500">
                {{t "detail.source"}}
              </p>
            </div>
          </d.Body>
        {{/if}}
      {{/let}}
    </Drawer>
  </template>
}

const gt = (a: number, b: number) => a > b;
