import Component from '@glimmer/component';
import { service } from '@ember/service';
import { t } from 'ember-intl';
import { ToggleButton } from 'frontile';

import type StarredService from '../services/starred.ts';
import type { ClubEvent } from '../events/types.ts';

interface Signature {
  Args: { event: ClubEvent; withLabel?: boolean };
}

/**
 * Star it: on your list, in this browser. The same toggle as the filter
 * chips and the "interested" tick, amber when on.
 */
export default class StarButton extends Component<Signature> {
  @service declare starred: StarredService;

  get isStarred() {
    return this.starred.has(this.args.event.id);
  }

  toggle = () => this.starred.toggle(this.args.event.id);

  <template>
    <ToggleButton
      @isSelected={{this.isStarred}}
      @onChange={{this.toggle}}
      @color="warning"
      @size={{if @withLabel "sm" "xs"}}
      aria-label={{unless @withLabel (t "star.add")}}
      title={{if this.isStarred (t "star.remove") (t "star.add")}}
      data-test-star={{if this.isStarred "on" "off"}}
    >
      <span aria-hidden="true">{{if this.isStarred "★" "☆"}}</span>
      {{#if @withLabel}}
        {{if this.isStarred (t "star.starred") (t "star.add")}}
      {{/if}}
    </ToggleButton>
  </template>
}
