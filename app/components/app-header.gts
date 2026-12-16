import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { LinkTo } from '@ember/routing';
import { t } from 'ember-intl';
import { Button } from 'frontile';

import { ICON, VARIANT } from '../utils/icon-button.ts';
import LanguagePicker from './language-picker.gts';
import Logo from './logo.gts';
import SubscribeDialog from './subscribe-dialog.gts';

export default class AppHeader extends Component {
  @tracked subscribing = false;

  openSubscribe = () => (this.subscribing = true);
  closeSubscribe = () => (this.subscribing = false);

  <template>
    <header
      class="relative overflow-hidden bg-gradient-to-b from-sky-200 via-sky-100 to-stone-50 dark:from-slate-900 dark:via-slate-900 dark:to-stone-950"
    >
      <div
        class="mx-auto flex max-w-5xl items-start gap-2 px-4 pt-4 pb-10 sm:items-center sm:gap-4 sm:px-6 sm:pt-8 sm:pb-14"
      >
        <LinkTo
          @route="index"
          class="flex min-w-0 items-center gap-3 text-stone-900 no-underline flex-1 dark:text-white"
          data-test-home
        >
          <Logo />
          <span class="min-w-0">
            <span
              class="block font-display text-2xl leading-tight font-extrabold tracking-tight sm:text-4xl"
            >
              {{t "app.title"}}
            </span>
            <span
              class="block text-sm text-stone-600 sm:text-base dark:text-stone-300"
            >
              {{t "app.tagline"}}
            </span>
          </span>
        </LinkTo>

        <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Button
            @size="sm"
            @variant={{VARIANT}}
            @class={{ICON}}
            @onPress={{this.openSubscribe}}
            aria-label={{t "subscribe.button"}}
            title={{t "subscribe.button"}}
            data-test-subscribe
          >
            <span aria-hidden="true">📅</span>
          </Button>
          <Button @isRenderless={{true}} @size="sm" @variant={{VARIANT}} as |b|>
            <LinkTo
              @route="help"
              class="{{b.classNames}} {{ICON}}"
              aria-label={{t "help.link"}}
              title={{t "help.link"}}
              data-test-help-link
            >?</LinkTo>
          </Button>
          <LanguagePicker />
        </div>
      </div>

      {{! The ridge line: the mountains between the sky and the list }}
      <div
        class="ridge absolute inset-x-0 bottom-0 h-8 bg-stone-300/70 sm:h-12 dark:bg-slate-800"
        aria-hidden="true"
      ></div>
      <div
        class="ridge absolute inset-x-0 -bottom-px h-5 translate-x-1/4 scale-x-150 bg-stone-50 sm:h-8 dark:bg-stone-950"
        aria-hidden="true"
      ></div>
    </header>

    <SubscribeDialog
      @isOpen={{this.subscribing}}
      @onClose={{this.closeSubscribe}}
    />
  </template>
}
