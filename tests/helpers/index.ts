import {
  setupApplicationTest as upstreamSetupApplicationTest,
  setupRenderingTest as upstreamSetupRenderingTest,
  setupTest as upstreamSetupTest,
  type SetupTestOptions,
} from 'ember-qunit';

import { DATA, TODAY } from '../fixtures/events.ts';

/** A clean start: no filters, event or language left in the URL or storage. */
function forget() {
  const url = new URL(window.location.href);

  for (const key of [
    'q',
    'act',
    'grp',
    'open',
    'multi',
    'lead',
    'star',
    'interested',
    'ids',
    'past',
    'view',
    'month',
    'event',
    'lang',
  ]) {
    url.searchParams.delete(key);
  }
  window.history.replaceState(null, '', url);
  try {
    window.localStorage.removeItem('boedeli-im-sac:locale');
    window.localStorage.removeItem('boedeli-im-sac:starred');
    window.localStorage.removeItem('boedeli-im-sac:interested');
  } catch {
    // No storage, nothing to forget
  }
}

/** The app with the fixture's events, on the fixture's today, in German. */
function setupApplicationTest(hooks: NestedHooks, options?: SetupTestOptions) {
  hooks.beforeEach(forget);
  upstreamSetupApplicationTest(hooks, options);
  hooks.beforeEach(function () {
    const events = this.owner.lookup('service:events');

    events.use(DATA);
    events.today = TODAY;
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}?hidepassed&lang=de`,
    );
  });
  hooks.afterEach(forget);
}

function setupRenderingTest(hooks: NestedHooks, options?: SetupTestOptions) {
  upstreamSetupRenderingTest(hooks, options);
}

function setupTest(hooks: NestedHooks, options?: SetupTestOptions) {
  upstreamSetupTest(hooks, options);
}

export { setupApplicationTest, setupRenderingTest, setupTest };
