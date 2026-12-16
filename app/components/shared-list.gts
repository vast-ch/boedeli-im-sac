import Component from '@glimmer/component';
import { service } from '@ember/service';
import { t } from 'ember-intl';
import { Button } from 'frontile';

import type CalendarService from '../services/calendar.ts';
import type InterestedService from '../services/interested.ts';
import type StarredService from '../services/starred.ts';

/**
 * Opened a link to someone's list (?ids=): say so, offer to keep the lot
 * (★ or ✓), or go back to everything.
 */
export default class SharedList extends Component {
  @service declare calendar: CalendarService;
  @service declare starred: StarredService;
  @service declare interested: InterestedService;

  get ids() {
    return this.calendar.sharedIds;
  }

  get allStarred() {
    return this.ids.every((id) => this.starred.has(id));
  }

  get allInterested() {
    return this.ids.every((id) => this.interested.has(id));
  }

  starAll = () => this.starred.addAll(this.ids);
  interestAll = () => this.interested.addAll(this.ids);

  <template>
    {{#if this.ids.length}}
      <div
        class="mt-4 flex flex-col gap-3 rounded-2xl border border-secondary-soft bg-secondary-subtle p-4 sm:flex-row sm:items-center"
        role="status"
        data-test-shared-list
      >
        <p class="flex-1 text-secondary-bolder">
          <span aria-hidden="true">🔗</span>
          <strong>{{t "shared.title"}}</strong>
          {{t "shared.text" count=this.ids.length}}
        </p>
        <div class="flex flex-wrap gap-2">
          <Button
            @size="sm"
            @color="warning"
            @variant={{if this.allStarred "solid" "soft"}}
            @onPress={{this.starAll}}
            data-test-shared-star
          >
            {{if this.allStarred "★" "☆"}}
            {{if this.allStarred (t "shared.starred") (t "shared.starAll")}}
          </Button>
          <Button
            @size="sm"
            @color="success"
            @variant={{if this.allInterested "solid" "soft"}}
            @onPress={{this.interestAll}}
            data-test-shared-interested
          >
            ✓
            {{if
              this.allInterested
              (t "shared.interested")
              (t "shared.interestAll")
            }}
          </Button>
          <Button
            @size="sm"
            @variant="outline"
            @onPress={{this.calendar.reset}}
            data-test-shared-all
          >
            {{t "shared.showAll"}}
          </Button>
        </div>
      </div>
    {{/if}}
  </template>
}
