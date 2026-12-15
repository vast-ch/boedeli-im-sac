import Component from '@glimmer/component';
import { service } from '@ember/service';
import { t } from 'ember-intl';
import { NativeSelect } from 'frontile';

import type LocaleService from '../services/locale.ts';

export default class LanguagePicker extends Component {
  @service declare locale: LocaleService;

  get items() {
    return this.locale.locales.map(({ code, flag, name }) => ({
      key: code,
      label: `${flag} ${name}`,
    }));
  }

  change = (code: string | null) => {
    if (code) this.locale.use(code);
  };

  <template>
    <NativeSelect
      @items={{this.items}}
      @selectedKey={{this.locale.code}}
      @onSelectionChange={{this.change}}
      @size="sm"
      aria-label={{t "app.language"}}
      data-test-language
    />
  </template>
}
