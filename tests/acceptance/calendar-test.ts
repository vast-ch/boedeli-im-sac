import {
  click,
  currentURL,
  fillIn,
  find,
  findAll,
  visit,
  waitUntil,
} from '@ember/test-helpers';
import { module, test } from 'qunit';

import { setupApplicationTest } from 'boedeli-im-sac/tests/helpers';

const shown = () =>
  findAll('[data-test-event]').map((e) => e.getAttribute('data-test-event'));

const search = () => new URLSearchParams(window.location.search);

module('Acceptance | the calendar', function (hooks) {
  setupApplicationTest(hooks);

  test('it lists the year, month by month', async function (assert) {
    await visit('/');

    assert.deepEqual(shown(), [
      '900',
      '1014',
      '2027-01-14-chuemattentrail',
      '1222',
      '2027-07-30-galenstock',
    ]);
    assert.dom('[data-test-month="2027-01"]').includesText('Januar 2027');
    assert.dom('[data-test-count]').includesText('5 Anlässe');
    assert
      .dom('[data-test-event="1222"] [data-test-status]')
      .hasText('Ausgebucht');
    assert
      .dom('[data-test-event="2027-07-30-galenstock"] [data-test-status]')
      .hasText('Noch nicht ausgeschrieben');
  });

  test('past ones above a line at today', async function (assert) {
    await visit('/');

    assert.strictEqual(shown()[0], '900');
    assert.dom('[data-test-today]').exists({ count: 1 });

    // The line sits right above the first one still to come
    const line = find('[data-test-today]')!;
    const next = line.nextElementSibling?.querySelector('[data-test-event]');

    assert.strictEqual(next?.getAttribute('data-test-event'), '1014');
  });

  test('filters narrow it down and live in the URL', async function (assert) {
    await visit('/');
    await click('[data-test-activity="ski"]');

    assert.deepEqual(shown(), ['1222']);
    assert.strictEqual(search().get('act'), 'ski');

    await click('[data-test-activity="alpine"]');
    assert.deepEqual(shown(), ['1222', '2027-07-30-galenstock']);
    assert.strictEqual(search().get('act'), 'ski,alpine');

    await click('[data-test-reset]');
    assert.strictEqual(shown().length, 5);
    assert.strictEqual(search().get('act'), null);
  });

  test('sign-up open hides the booked-out and the unannounced', async function (assert) {
    await visit('/');
    await click('[data-test-quick="open"]');

    assert.deepEqual(shown(), ['1014', '2027-01-14-chuemattentrail']);
  });

  test('search finds words anywhere', async function (assert) {
    await visit('/');
    await fillIn('[data-test-search]', 'balmer');

    assert.deepEqual(shown(), ['1014']);

    await fillIn('[data-test-search]', 'nothing like this');
    assert.dom('[data-test-empty]').exists();
  });

  test('an event opens with everything, and the way to sign up', async function (assert) {
    await visit('/');
    await click('[data-test-event="1014"] [data-test-open]');

    assert.strictEqual(search().get('event'), '1014');
    assert
      .dom('[data-test-detail-title]', document.body)
      .hasText("Schneeschuhtour wo's am Schönsten ist");
    assert
      .dom('[data-test-when]', document.body)
      .includesText('Sonntag, 10. Januar 2027');
    assert
      .dom('[data-test-sign-up]', document.body)
      .includesText('Beim SAC anmelden');

    const form = document
      .querySelector('[data-test-sign-up]')!
      .closest('form')!;

    assert.strictEqual(
      form.getAttribute('action'),
      'https://sac-interlaken.ch/index.php/termine/ausschreibungen',
    );
    assert.strictEqual(form.getAttribute('method'), 'post');
    assert.strictEqual(
      (form.querySelector('input[name="selektiert"]') as HTMLInputElement)
        .value,
      '1014',
    );
    assert
      .dom('[data-test-description]', document.body)
      .hasText('Abendberg im Diemtigtal');
    assert
      .dom('[data-test-mail]', document.body)
      .hasAttribute('href', /^mailto:monika@example\.ch\?subject=Anmeldung/);
  });

  test('a link opens the event straight away', async function (assert) {
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}?event=2027-07-30-galenstock&lang=de`,
    );
    await visit('/');

    assert.dom('[data-test-detail-title]', document.body).hasText('Galenstock');
    assert.dom('[data-test-not-published]', document.body).exists();
    assert.dom('[data-test-club-page]', document.body).exists();
  });

  test('starring, and only the starred', async function (assert) {
    await visit('/');
    await click('[data-test-event="1222"] [data-test-star]');

    assert
      .dom('[data-test-event="1222"] [data-test-star]')
      .hasAttribute('data-test-star', 'on');

    await click('[data-test-quick="starred"]');
    assert.deepEqual(shown(), ['1222']);
  });

  test('interested: checked off, green everywhere, and a filter', async function (assert) {
    await visit('/');
    await click('[data-test-event="1014"] [data-test-interest]');

    assert
      .dom('[data-test-event="1014"]')
      .hasAttribute('data-test-interested', 'yes');
    assert
      .dom('[data-test-event="1222"]')
      .doesNotHaveAttribute('data-test-interested');
    assert.strictEqual(
      window.localStorage.getItem('boedeli-im-sac:interested'),
      '["1014"]',
    );

    await click('[data-test-quick="interested"]');
    assert.deepEqual(shown(), ['1014']);
    assert.strictEqual(search().get('interested'), '1');

    await click('[data-test-view="calendar"]');
    await click('[data-test-next]');
    assert
      .dom('[data-test-day="2027-01-10"] [data-test-pill="1014"]')
      .hasAttribute('data-test-interested', 'yes');

    await click('[data-test-day="2027-01-10"] [data-test-pill="1014"]');
    assert
      .dom('[data-test-detail] [data-test-interest]', document.body)
      .hasAttribute('data-test-interest', 'on');
  });

  test('by leader: picked from the list, or from an event', async function (assert) {
    await visit('/');
    await click('[data-test-leaders] input');
    await click(
      document.body.querySelector('[data-test-leader-option="Balmer Monika"]')!,
    );

    assert.deepEqual(shown(), ['1014']);
    assert.strictEqual(search().get('lead'), 'Balmer Monika');

    await click('[data-test-reset]');
    await click('[data-test-event="2027-07-30-galenstock"] a');
    await click(document.body.querySelector('[data-test-leader-events]')!);

    assert.strictEqual(search().get('event'), null);
    assert.strictEqual(search().get('lead'), 'Muster Hans');
    assert.deepEqual(shown(), ['2027-07-30-galenstock']);
  });

  // A click outside an open dialog or drawer is cancelled by its focus trap,
  // so a download's link has to be clicked inside it
  const catchDownloads = () => {
    const clicked: boolean[] = [];
    // eslint-disable-next-line @typescript-eslint/unbound-method -- put back by the returned function
    const original = HTMLAnchorElement.prototype.click;

    HTMLAnchorElement.prototype.click = function (this: HTMLAnchorElement) {
      if (this.download) {
        clicked.push(Boolean(this.closest('[role="dialog"], dialog')));
      } else {
        original.call(this);
      }
    };

    return {
      clicked,
      restore: () => (HTMLAnchorElement.prototype.click = original),
    };
  };

  test('a download from the subscribe dialog starts inside it', async function (assert) {
    const downloads = catchDownloads();

    try {
      await visit('/');
      await click('[data-test-subscribe]');
      await click(document.body.querySelector('[data-test-download-visible]')!);
    } finally {
      downloads.restore();
    }

    assert.deepEqual(downloads.clicked, [true]);
  });

  test("an event's .ics download starts inside its drawer", async function (assert) {
    const downloads = catchDownloads();

    try {
      await visit('/');
      await click('[data-test-event="1014"] [data-test-open]');
      await click(document.body.querySelector('[data-test-ics]')!);
    } finally {
      downloads.restore();
    }

    assert.deepEqual(downloads.clicked, [true]);
  });

  test('the calendar view', async function (assert) {
    await visit('/');
    await click('[data-test-view="calendar"]');

    assert.dom('[data-test-month-title]').hasText('Dezember 2026');

    await click('[data-test-next]');
    assert.dom('[data-test-month-title]').hasText('Januar 2027');
    assert.dom('[data-test-day="2027-01-10"] [data-test-pill="1014"]').exists();
    assert.strictEqual(search().get('month'), '2027-01');
  });

  test('English', async function (assert) {
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}?lang=en`,
    );
    await visit('/');
    await waitUntil(() => find('[data-test-count]'));

    assert.dom('[data-test-count]').includesText('5 events');
    assert
      .dom('[data-test-event="1222"] [data-test-status]')
      .hasText('Booked out');
    assert.true(currentURL().length > 0);
  });

  test('help: the small print on its own page, and back', async function (assert) {
    await visit('/');
    assert.dom('footer').doesNotExist();

    await click('[data-test-help-link]');
    assert.strictEqual(currentURL(), '/help');
    assert.dom('[data-test-help-section]').exists({ count: 8 });
    assert
      .dom('[data-test-help-section]')
      .hasAttribute('data-test-help-section', 'disclaimer');
    assert.dom('[data-test-vast]').hasAttribute('href', 'https://vast.ch');
    assert.dom('[data-test-scraped-at]').exists();

    await click('[data-test-back]');
    assert.dom('[data-test-event]').exists();
  });

  test('language: the flag opens a menu of languages', async function (assert) {
    await visit('/');
    assert
      .dom('[data-test-subscribe]')
      .hasAttribute('aria-label', 'Abonnieren');

    await click('[data-test-language]');
    // The menu is a popover, rendered outside the app's root
    await click(document.body.querySelector('[role="menu"] [data-key="en"]')!);
    assert.dom('[data-test-subscribe]').hasAttribute('aria-label', 'Subscribe');
    assert.strictEqual(search().get('lang'), 'en');
  });

  test('share a list: ★ on, share, and the link shows just those', async function (assert) {
    await visit('/');
    await click('[data-test-event="1014"] [data-test-star]');
    await click('[data-test-event="1222"] [data-test-star]');
    assert.dom('[data-test-share-list]').doesNotExist();

    await click('[data-test-quick="starred"]');
    assert.dom('[data-test-share-list]').exists();

    // No share sheet here: it copies the link. Own properties hide the
    // prototype's, and deleting them brings those back
    let copied = '';
    const clipboard = navigator.clipboard;

    Object.defineProperty(navigator, 'share', {
      value: undefined,
      configurable: true,
    });
    Object.defineProperty(clipboard, 'writeText', {
      value: (text: string) => {
        copied = text;

        return Promise.resolve();
      },
      configurable: true,
    });
    try {
      await click('[data-test-share-list]');
    } finally {
      Reflect.deleteProperty(navigator, 'share');
      Reflect.deleteProperty(clipboard, 'writeText');
    }

    const link = new URL(copied);

    assert.strictEqual(link.searchParams.get('ids'), '1014,1222');
    assert.strictEqual(link.searchParams.get('star'), null);
  });

  test('a shared list: banner, keep them all, or show everything', async function (assert) {
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}?ids=1222,1014`,
    );
    await visit('/');
    assert.deepEqual(shown(), ['1014', '1222']);
    assert.dom('[data-test-shared-list]').exists();

    await click('[data-test-shared-interested]');
    assert.deepEqual(
      JSON.parse(window.localStorage.getItem('boedeli-im-sac:interested')!),
      ['1222', '1014'],
    );

    await click('[data-test-shared-all]');
    assert.dom('[data-test-shared-list]').doesNotExist();
    assert.strictEqual(search().get('ids'), null);
    assert.true(shown().length > 2);
  });

  test('every filter chip counts what it would show', async function (assert) {
    await visit('/');
    await click('[data-test-event="1014"] [data-test-star]');

    assert.dom('[data-test-quick="open"]').includesText('2');
    assert.dom('[data-test-quick="multi"]').includesText('2');
    assert.dom('[data-test-quick="starred"]').includesText('1');
    assert.dom('[data-test-quick="interested"]').includesText('0');
    assert.dom('[data-test-group="sektion"]').hasText(/\d/);
  });

  test('the leaders are listed A to Z', async function (assert) {
    await visit('/');
    await click('[data-test-leaders] input');

    const names = [
      ...document.body.querySelectorAll('[data-test-leader-option]'),
    ].map((item) => item.getAttribute('data-test-leader-option') ?? '');

    assert.true(names.length > 1);
    assert.deepEqual(
      names,
      [...names].sort((a, b) => a.localeCompare(b, 'de')),
    );
  });

  test('phones: every filter in a sheet, what is on in the bar', async function (assert) {
    await visit('/');
    await click('[data-test-open-filters]');

    const sheet = () => document.body.querySelector('[data-test-filter-sheet]');

    assert.ok(sheet(), 'the sheet opens');
    await click(sheet()!.querySelector('[data-test-activity="ski"]')!);
    assert.strictEqual(search().get('act'), 'ski');
    assert.dom('[data-test-open-filters]').includesText('1');

    await click(sheet()!.querySelector('[data-test-sheet-done]')!);
    assert.deepEqual(shown(), ['1222']);

    // What's on shows in the bar, and a tap switches it off
    assert.dom('[data-test-active-filter="act-ski"]').exists();
    await click('[data-test-active-filter="act-ski"]');
    assert.strictEqual(search().get('act'), null);
    assert.dom('[data-test-active-filter]').doesNotExist();
  });

  test('no line at today when nothing in the list is over', async function (assert) {
    await visit('/');
    await click('[data-test-activity="ski"]');

    assert.deepEqual(shown(), ['1222']);
    assert.dom('[data-test-today]').doesNotExist();
  });
});
