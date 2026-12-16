import { pageTitle } from 'ember-page-title';
import { t } from 'ember-intl';

import HelpPage from '../components/help-page.gts';

<template>
  {{pageTitle (t "help.title")}}
  <HelpPage />
</template>
