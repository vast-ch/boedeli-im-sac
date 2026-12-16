import { pageTitle } from 'ember-page-title';
import { t } from 'ember-intl';

import AppHeader from '../components/app-header.gts';

<template>
  {{pageTitle (t "app.title")}}

  <div
    class="isolate flex min-h-full flex-col bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100"
  >
    <AppHeader />
    {{outlet}}
  </div>
</template>
