import Component from '@glimmer/component';
import { service } from '@ember/service';
import { t } from 'ember-intl';
import { ToggleButton } from 'frontile';

import type InterestedService from '../services/interested.ts';
import type { ClubEvent } from '../events/types.ts';

interface Signature {
  Args: { event: ClubEvent; withLabel?: boolean };
}

/**
 * Tick it: you're interested, so it shows green everywhere. The same toggle
 * as the star, green when on.
 */
export default class InterestedButton extends Component<Signature> {
  @service declare interested: InterestedService;

  get isInterested() {
    return this.interested.has(this.args.event.id);
  }

  toggle = () => this.interested.toggle(this.args.event.id);

  <template>
    <ToggleButton
      @isSelected={{this.isInterested}}
      @onChange={{this.toggle}}
      @color="success"
      @size={{if @withLabel "sm" "xs"}}
      aria-label={{unless @withLabel (t "interested.add")}}
      title={{if
        this.isInterested
        (t "interested.remove")
        (t "interested.add")
      }}
      data-test-interest={{if this.isInterested "on" "off"}}
    >
      <span aria-hidden="true">✓</span>
      {{#if @withLabel}}
        {{if
          this.isInterested
          (t "interested.interested")
          (t "interested.add")
        }}
      {{/if}}
    </ToggleButton>
  </template>
}
