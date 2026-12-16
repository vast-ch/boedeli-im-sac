import Component from '@glimmer/component';
import { service } from '@ember/service';
import { t } from 'ember-intl';
import { Dropdown } from 'frontile';

import { ICON, VARIANT } from '../utils/icon-button.ts';

import type LocaleService from '../services/locale.ts';

/** The flag of the language in use; the menu names them all. */
export default class LanguagePicker extends Component {
  @service declare locale: LocaleService;

  get current() {
    return this.locale.locales.find(({ code }) => code === this.locale.code);
  }

  get selected() {
    return [this.locale.code];
  }

  change = (code: string) => this.locale.use(code);

  <template>
    <Dropdown @placement="bottom-end" as |d|>
      <d.Trigger
        @size="sm"
        @variant={{VARIANT}}
        @class={{ICON}}
        aria-label={{t "app.language"}}
        title={{t "app.language"}}
        data-test-language
      >
        <span
          aria-hidden="true"
          class="text-base leading-none"
        >{{this.current.flag}}</span>
      </d.Trigger>
      <d.Menu
        @selectionMode="single"
        @selectedKeys={{this.selected}}
        @onAction={{this.change}}
        as |Item|
      >
        {{#each this.locale.locales as |l|}}
          <Item @key={{l.code}}>
            {{l.flag}}
            {{l.name}}
          </Item>
        {{/each}}
      </d.Menu>
    </Dropdown>
  </template>
}
