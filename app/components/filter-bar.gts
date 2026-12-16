import Component from '@glimmer/component';
import type { TOC } from '@ember/component/template-only';
import { service } from '@ember/service';
import { tracked } from '@glimmer/tracking';
import { concat, fn } from '@ember/helper';
import { t } from 'ember-intl';
import {
  Button,
  Drawer,
  Input,
  SegmentedControl,
  Select,
  ToggleButton,
} from 'frontile';

import { modifier } from 'ember-modifier';

import { ACTIVITY_ICON, GROUP_ICON } from './labels.ts';
import { ACTIVITIES, GROUPS } from '../events/types.ts';
import { shareListUrl } from '../events/filter.ts';
import { shareLink } from '../utils/share.ts';

import type IntlService from 'ember-intl/services/intl';
import type CalendarService from '../services/calendar.ts';
import type { View } from '../services/calendar.ts';
import type InterestedService from '../services/interested.ts';
import type StarredService from '../services/starred.ts';
import type { Activity, Group } from '../events/types.ts';

/**
 * Search, what, who, and a few quick ones; list or month. Every chip shows
 * how many events it would leave, so a dead end is visible before the click.
 * Chips with nothing behind them are hidden, unless they're on.
 */
// The bar's height, for the month headers that stick just below it
const measure = modifier((element: HTMLElement) => {
  const observer = new ResizeObserver(() => {
    document.documentElement.style.setProperty(
      '--filters-height',
      `${element.offsetHeight}px`,
    );
  });

  observer.observe(element);

  return () => observer.disconnect();
});

// A chip's count: monospace, three characters wide, right-aligned, so
// "  1", " 23" and "110" take the same room and the chips don't jump as they change
const COUNT = 'inline-block min-w-[3ch] text-end font-mono text-xs opacity-60';

export default class FilterBar extends Component {
  @service declare calendar: CalendarService;
  @service declare intl: IntlService;
  @service declare starred: StarredService;
  @service declare interested: InterestedService;

  get activities() {
    const counts = this.calendar.activityCounts;
    const on = this.calendar.filters.activities;

    // All of them, always: a 0 says there's none with the other filters
    return ACTIVITIES.map((activity) => ({
      activity,
      icon: ACTIVITY_ICON[activity],
      count: counts.get(activity) ?? 0,
      isSelected: on.includes(activity),
    }));
  }

  get groups() {
    const counts = this.calendar.groupCounts;
    const on = this.calendar.filters.groups;

    return GROUPS.map((group) => ({
      group,
      icon: GROUP_ICON[group],
      count: counts.get(group) ?? 0,
      isSelected: on.includes(group),
    }));
  }

  /**
   * Every leader the other filters leave, A to Z as the club writes them
   * (surname first); a picked one stays even when nothing is left.
   */
  get leaders() {
    const counts = this.calendar.leaderCounts;
    const names = new Set([...counts.keys(), ...this.filters.leaders]);

    return [...names]
      .map((name) => ({ key: name, label: name, count: counts.get(name) ?? 0 }))
      .sort((a, b) =>
        a.label.localeCompare(b.label, 'de', { sensitivity: 'base' }),
      );
  }

  get filters() {
    return this.calendar.filters;
  }

  toggleActivity = (activity: Activity) =>
    this.calendar.toggleActivity(activity);
  toggleGroup = (group: Group) => this.calendar.toggleGroup(group);
  setOpen = (open: boolean) => this.calendar.update({ open });
  setMultiDay = (multiDay: boolean) => this.calendar.update({ multiDay });
  setStarred = (starred: boolean) => this.calendar.update({ starred });
  setInterested = (interested: boolean) => this.calendar.update({ interested });

  @tracked listCopied = false;

  /** With ★ or ✓ on: a link to just these events, for someone else. */
  get canShareList() {
    const f = this.filters;

    return (
      (f.starred || f.interested) &&
      !f.ids.length &&
      this.calendar.shareIds.length > 0
    );
  }

  shareList = async () => {
    const url = shareListUrl(
      window.location.href,
      this.calendar.shareIds,
      new URLSearchParams(window.location.search).get('lang') ?? undefined,
    );
    const how = await shareLink(url, this.intl.t('app.title'));

    if (how !== 'copied') return;
    this.listCopied = true;
    setTimeout(() => (this.listCopied = false), 2000);
  };
  setLeaders = (leaders: string[]) => this.calendar.setLeaders(leaders);
  showPast = () => this.calendar.update({ past: true });

  // --- The filter sheet (phones) ------------------------------------------

  @tracked sheetOpen = false;

  openSheet = () => (this.sheetOpen = true);
  closeSheet = () => (this.sheetOpen = false);

  /** How many filters in the sheet are on: on the button. */
  get pickedCount() {
    return this.activeChips.length;
  }

  /**
   * Phones: each filter that's on, as a chip in the bar; tapping it switches
   * that one off. The rest wait in the sheet.
   */
  get activeChips() {
    const f = this.filters;
    const t = (key: string) => this.intl.t(key);
    const chips: {
      key: string;
      icon: string;
      label: string;
      color: 'primary' | 'secondary' | 'success' | 'warning';
      remove: () => void;
    }[] = [];

    for (const a of f.activities) {
      chips.push({
        key: `act-${a}`,
        icon: ACTIVITY_ICON[a],
        label: t(`activity.${a}`),
        color: 'primary',
        remove: () => this.toggleActivity(a),
      });
    }
    for (const g of f.groups) {
      chips.push({
        key: `grp-${g}`,
        icon: GROUP_ICON[g],
        label: t(`group.${g}.name`),
        color: 'secondary',
        remove: () => this.toggleGroup(g),
      });
    }
    for (const name of f.leaders) {
      chips.push({
        key: `lead-${name}`,
        icon: '👤',
        label: name,
        color: 'secondary',
        remove: () => this.setLeaders(f.leaders.filter((l) => l !== name)),
      });
    }

    const toggles = (
      list: readonly (readonly [
        'open' | 'multiDay' | 'starred' | 'interested',
        string,
        string,
        'primary' | 'secondary' | 'success' | 'warning',
      ])[],
    ) =>
      list
        .filter(([key]) => f[key])
        .map(([key, icon, label, color]) => ({
          key,
          icon,
          label: t(label),
          color,
          remove: () => this.calendar.update({ [key]: false }),
        }));

    // In the order of the sheet: Meine first, Allgemein last
    return [
      ...toggles([
        ['starred', '★', 'filters.starred', 'warning'],
        ['interested', '✓', 'filters.interested', 'success'],
      ]),
      ...chips,
      ...toggles([
        ['open', '✍️', 'filters.open', 'success'],
        ['multiDay', '🏕️', 'filters.multiDay', 'secondary'],
      ]),
    ];
  }

  get hasPicked() {
    return this.pickedCount > 0;
  }

  clearPicked = () =>
    this.calendar.update({
      activities: [],
      groups: [],
      leaders: [],
      open: false,
      multiDay: false,
      starred: false,
      interested: false,
    });
  setView = (view: View) => this.calendar.setView(view);

  <template>
    <section
      class="sticky top-0 z-20 -mx-4 border-b border-stone-200 bg-stone-50/90 px-4 pt-3 pb-2 backdrop-blur-md sm:-mx-6 sm:px-6 dark:border-stone-800 dark:bg-stone-950/90"
      aria-label={{t "filters.label"}}
      data-test-filters
      {{measure}}
    >
      {{! The switch stretches to the search field's height }}
      <div class="flex items-stretch gap-2">
        <div class="min-w-0 flex-1">
          <Input
            @type="search"
            @value={{this.filters.q}}
            @onInput={{this.calendar.search}}
            @isClearable={{true}}
            @size="md"
            placeholder={{t "filters.search"}}
            aria-label={{t "filters.search"}}
            data-test-search
          >
            <:startContent>
              <svg
                viewBox="0 0 24 24"
                class="size-4 text-stone-500 dark:text-stone-400"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="round"
                aria-hidden="true"
              >
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="m15.5 15.5 5 5" />
              </svg>
            </:startContent>
          </Input>
        </div>

        <SegmentedControl
          @value={{this.calendar.view}}
          @onChange={{this.setView}}
          @size="md"
          @color="primary"
          aria-label={{t "view.label"}}
          class="self-stretch"
          as |s|
        >
          <s.Item @value="list" data-test-view="list">
            <span aria-hidden="true">☰</span>
            <span class="hidden sm:inline">{{t "view.list"}}</span>
            <span class="sr-only sm:hidden">{{t "view.list"}}</span>
          </s.Item>
          <s.Item @value="calendar" data-test-view="calendar">
            <span aria-hidden="true">▦</span>
            <span class="hidden sm:inline">{{t "view.calendar"}}</span>
            <span class="sr-only sm:hidden">{{t "view.calendar"}}</span>
          </s.Item>
        </SegmentedControl>
      </div>

      {{! What: on a phone these are in the filter sheet }}
      {{! Computers: every filter, a row per kind, named as in the sheet }}
      <div class="mt-2 hidden items-start gap-2 sm:flex">
        <span
          class="w-24 shrink-0 pt-1.5 text-sm font-semibold text-stone-500"
        >{{t "filters.mine"}}</span>
        <div class="flex flex-1 flex-wrap items-center gap-1.5">
          <MineChips @bar={{this}} />
        </div>
      </div>

      <div class="mt-1.5 hidden items-start gap-2 sm:flex">
        <span
          class="w-24 shrink-0 pt-1.5 text-sm font-semibold text-stone-500"
        >{{t "filters.activities"}}</span>
        <div
          class="flex flex-1 flex-wrap gap-1.5"
          role="group"
          aria-label={{t "filters.activities"}}
        >
          <ActivityChips @bar={{this}} />
        </div>
      </div>

      <div class="mt-1.5 hidden items-start gap-2 sm:flex">
        <span
          class="w-24 shrink-0 pt-1.5 text-sm font-semibold text-stone-500"
        >{{t "filters.groups"}}</span>
        <div class="flex flex-1 flex-wrap items-center gap-1.5">
          <div
            class="flex gap-1.5"
            role="group"
            aria-label={{t "filters.groups"}}
          >
            <GroupChips @bar={{this}} />
          </div>

        </div>
      </div>

      <div class="mt-1.5 hidden items-start gap-2 sm:flex">
        <span
          class="w-24 shrink-0 pt-1.5 text-sm font-semibold text-stone-500"
        >{{t "filters.leaders"}}</span>
        <div class="relative w-64" data-test-leaders>
          <LeaderPicker @bar={{this}} />
        </div>
      </div>

      <div class="mt-1.5 hidden items-start gap-2 sm:flex">
        <span
          class="w-24 shrink-0 pt-1.5 text-sm font-semibold text-stone-500"
        >{{t "filters.quick"}}</span>
        <div class="flex flex-1 flex-wrap items-center gap-1.5">
          <QuickChips @bar={{this}} />
        </div>
      </div>

      {{! Phones: the button to the filter sheet, then what's switched on }}
      <div
        class="-mx-4 mt-2 flex items-center gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:hidden"
        data-test-active-filters
      >
        <ToggleButton
          @isSelected={{this.hasPicked}}
          @onChange={{this.openSheet}}
          @color="primary"
          class="shrink-0"
          data-test-open-filters
        >
          <span aria-hidden="true">🎚️</span>
          <span class="whitespace-nowrap">{{t "filters.more"}}</span>
          {{#if this.pickedCount}}
            <span
              class="inline-flex size-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-white"
            >{{this.pickedCount}}</span>
          {{/if}}
        </ToggleButton>
        {{#each this.activeChips key="key" as |c|}}
          <ToggleButton
            @isSelected={{true}}
            @onChange={{c.remove}}
            @color={{c.color}}
            class="shrink-0"
            aria-label={{t "filters.remove" name=c.label}}
            data-test-active-filter={{c.key}}
          >
            <span aria-hidden="true">{{c.icon}}</span>
            <span class="whitespace-nowrap">{{c.label}}</span>
            <span aria-hidden="true" class="ms-0.5 opacity-70">✕</span>
          </ToggleButton>
        {{/each}}
      </div>

      <div
        class="mt-1 flex min-h-8 flex-wrap items-center justify-between gap-x-2 gap-y-1 text-sm text-stone-600 dark:text-stone-400"
      >
        <p aria-live="polite" data-test-count>
          {{t "filters.count" count=this.calendar.visible.length}}
          {{#unless this.filters.past}}
            ·
            <Button
              @variant="link"
              @size="xs"
              @onPress={{this.showPast}}
              data-test-show-past
            >{{t "filters.showPast"}}</Button>
          {{/unless}}
        </p>
        <div class="ms-auto flex shrink-0 items-center gap-1">
          {{#if this.canShareList}}
            <Button
              @size="xs"
              @variant="soft"
              @onPress={{this.shareList}}
              data-test-share-list
            >
              <span aria-hidden="true">🔗</span>
              <span class="whitespace-nowrap">{{if
                  this.listCopied
                  (t "shared.copied")
                  (t "shared.share" count=this.calendar.shareIds.length)
                }}</span>
            </Button>
          {{/if}}
          {{#if this.calendar.isFiltered}}
            <Button
              @variant="plain"
              @size="xs"
              @onPress={{this.calendar.reset}}
              data-test-reset
            >
              <span class="whitespace-nowrap">✕ {{t "filters.reset"}}</span>
            </Button>
          {{/if}}
        </div>
      </div>
    </section>

    {{! Phones: everything but the quick ones, wrapped, no scrolling sideways }}
    <Drawer
      @isOpen={{this.sheetOpen}}
      @onClose={{this.closeSheet}}
      @placement="bottom"
      @size="xl"
      @variant="flat"
      data-test-filter-sheet
      as |d|
    >
      <d.Header>{{t "filters.more"}}</d.Header>
      <d.Body>
        <div class="flex flex-col gap-5 pb-2">
          <section>
            <h3 class="mb-2 text-sm font-semibold text-stone-500">{{t
                "filters.mine"
              }}</h3>
            <div class="flex flex-wrap gap-1.5">
              <MineChips @bar={{this}} />
            </div>
          </section>
          <section>
            <h3 class="mb-2 text-sm font-semibold text-stone-500">{{t
                "filters.activities"
              }}</h3>
            <div class="flex flex-wrap gap-1.5">
              <ActivityChips @bar={{this}} />
            </div>
          </section>
          <section>
            <h3 class="mb-2 text-sm font-semibold text-stone-500">{{t
                "filters.groups"
              }}</h3>
            <div class="flex flex-wrap gap-1.5">
              <GroupChips @bar={{this}} />
            </div>
          </section>
          <section>
            <h3 class="mb-2 text-sm font-semibold text-stone-500">{{t
                "filters.leaders"
              }}</h3>
            <div class="relative">
              <LeaderPicker @bar={{this}} />
            </div>
          </section>
          <section>
            <h3 class="mb-2 text-sm font-semibold text-stone-500">{{t
                "filters.quick"
              }}</h3>
            <div class="flex flex-wrap gap-1.5">
              <QuickChips @bar={{this}} />
            </div>
          </section>
        </div>
      </d.Body>
      <d.Footer>
        <div class="flex w-full gap-2">
          {{#if this.pickedCount}}
            <Button
              @variant="plain"
              @onPress={{this.clearPicked}}
              data-test-sheet-clear
            ><span class="whitespace-nowrap">{{t
                  "filters.clearPicked"
                }}</span></Button>
          {{/if}}
          <Button
            @color="primary"
            @onPress={{this.closeSheet}}
            class="flex-1"
            data-test-sheet-done
          ><span class="whitespace-nowrap">{{t
                "filters.showCount"
                count=this.calendar.visible.length
              }}</span></Button>
        </div>
      </d.Footer>
    </Drawer>
  </template>
}

// The chips and the leader picker, the same in the bar (wide screens) and in
// the filter sheet (phones)
const ActivityChips: TOC<{ Args: { bar: FilterBar } }> = <template>
  {{#each @bar.activities as |a|}}
    <ToggleButton
      @isSelected={{a.isSelected}}
      @onChange={{fn @bar.toggleActivity a.activity}}
      @color="primary"
      data-test-activity={{a.activity}}
    >
      <span aria-hidden="true">{{a.icon}}</span>
      <span class="whitespace-nowrap">{{t
          (concat "activity." a.activity)
        }}</span>
      <span class={{COUNT}}>{{a.count}}</span>
    </ToggleButton>
  {{/each}}
</template>;

const GroupChips: TOC<{ Args: { bar: FilterBar } }> = <template>
  {{#each @bar.groups as |g|}}
    <ToggleButton
      @isSelected={{g.isSelected}}
      @onChange={{fn @bar.toggleGroup g.group}}
      @color="secondary"
      data-test-group={{g.group}}
    >
      <span aria-hidden="true">{{g.icon}}</span>
      <span class="whitespace-nowrap">{{t
          (concat "group." g.group ".name")
        }}</span>
      <span class={{COUNT}}>{{g.count}}</span>
    </ToggleButton>
  {{/each}}
</template>;

const LeaderPicker: TOC<{ Args: { bar: FilterBar } }> = <template>
  <Select
    @selectionMode="multiple"
    @selectedItemsDisplay="text"
    @items={{@bar.leaders}}
    @selectedKeys={{@bar.filters.leaders}}
    @onSelectionChange={{@bar.setLeaders}}
    @isFilterable={{true}}
    @isClearable={{true}}
    @closeOnItemSelect={{false}}
    @inputSize="sm"
    @popoverSize="md"
    @placeholder={{t "filters.leaders"}}
    aria-label={{t "filters.leaders"}}
  >
    <:startContent>
      <span aria-hidden="true">👤</span>
    </:startContent>
    <:item as |l|>
      <l.Item
        @key={{l.key}}
        @textValue={{l.label}}
        data-test-leader-option={{l.key}}
      >
        <span class="flex w-full items-baseline justify-between gap-3">
          <span>{{l.label}}</span>
          <span class={{COUNT}}>{{l.item.count}}</span>
        </span>
      </l.Item>
    </:item>
  </Select>
</template>;

const QuickChips: TOC<{ Args: { bar: FilterBar } }> = <template>
  <ToggleButton
    @isSelected={{@bar.filters.open}}
    @onChange={{@bar.setOpen}}
    @color="success"
    data-test-quick="open"
  >
    <span aria-hidden="true">✍️</span>
    <span class="whitespace-nowrap">{{t "filters.open"}}</span>
    <span class={{COUNT}}>{{@bar.calendar.quickCounts.open}}</span>
  </ToggleButton>
  <ToggleButton
    @isSelected={{@bar.filters.multiDay}}
    @onChange={{@bar.setMultiDay}}
    @color="secondary"
    data-test-quick="multi"
  >
    <span aria-hidden="true">🏕️</span>
    <span class="whitespace-nowrap">{{t "filters.multiDay"}}</span>
    <span class={{COUNT}}>{{@bar.calendar.quickCounts.multiDay}}</span>
  </ToggleButton>
</template>;

const MineChips: TOC<{ Args: { bar: FilterBar } }> = <template>
  <ToggleButton
    @isSelected={{@bar.filters.starred}}
    @onChange={{@bar.setStarred}}
    @color="warning"
    data-test-quick="starred"
  >
    <span aria-hidden="true">★</span>
    <span class="whitespace-nowrap">{{t "filters.starred"}}</span>
    <span class={{COUNT}}>{{@bar.calendar.quickCounts.starred}}</span>
  </ToggleButton>
  <ToggleButton
    @isSelected={{@bar.filters.interested}}
    @onChange={{@bar.setInterested}}
    @color="success"
    data-test-quick="interested"
  >
    <span aria-hidden="true">✓</span>
    <span class="whitespace-nowrap">{{t "filters.interested"}}</span>
    <span class={{COUNT}}>{{@bar.calendar.quickCounts.interested}}</span>
  </ToggleButton>
</template>;
