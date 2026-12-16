import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { LinkTo } from '@ember/routing';
import { t } from 'ember-intl';
import { Button } from 'frontile';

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
        class="mx-auto flex max-w-5xl flex-col gap-3 px-4 pt-4 pb-10 sm:flex-row sm:items-center sm:gap-4 sm:px-6 sm:pt-8 sm:pb-14"
      >
        <LinkTo
          @route="index"
          class="flex min-w-0 items-center gap-3 text-stone-900 no-underline sm:flex-1 dark:text-white"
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

        <div class="flex items-center gap-2 self-end sm:self-auto">
          <Button
            @color="primary"
            @size="sm"
            @onPress={{this.openSubscribe}}
            data-test-subscribe
          >
            <span aria-hidden="true">📅</span>
            {{t "subscribe.button"}}
          </Button>
          <Button @isRenderless={{true}} @size="sm" @variant="outline" as |b|>
            <LinkTo
              @route="help"
              class={{b.classNames}}
              aria-label={{t "help.link"}}
              data-test-help-link
            >?<span class="hidden sm:inline">{{t "help.link"}}</span></LinkTo>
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
