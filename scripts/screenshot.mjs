// Screenshots with the installed Chrome (no browser download needed).
//
//   pnpm screenshot
//     The README picture: builds the app, serves it, and puts three phone
//     views side by side in phone frames, in docs/screenshots.jpg: the list,
//     the calendar, an open tour.
//
//   pnpm screenshot <url> <out.png> [width] [height]
//     One page of a running app as a PNG, with the console's errors.
import { chromium } from 'playwright';
import { build, preview } from 'vite';

async function one(url, out, width = '1440', height = '1000') {
  const page = await browser.newPage({
    viewport: { width: Number(width), height: Number(height) },
  });
  const errors = watch(page);

  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: out, fullPage: true });
  console.log(errors.join('\n') || 'no errors');
}

// What each phone shows: the page's query, and where to scroll to
const SHOTS = [
  { query: 'lang=de', scrollTo: null },
  { query: 'lang=de&view=calendar&month=2027-02', scrollTo: null },
  { query: 'lang=de&event=1014', scrollTo: null },
];

// A phone, and the status bar at its top that the notch sits in
const PHONE = { width: 390, height: 844 };
const STATUS_BAR = 48;

const OUT = 'docs/screenshots.jpg';

async function showcase() {
  await build({ logLevel: 'warn', mode: 'production' });
  const server = await preview({ preview: { port: 0 }, logLevel: 'warn' });
  const base = server.resolvedUrls.local[0];
  const shots = [];

  try {
    for (const { query, scrollTo, above = 0 } of SHOTS) {
      const page = await browser.newPage({
        viewport: { width: PHONE.width, height: PHONE.height - STATUS_BAR },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
      });
      const errors = watch(page);

      await page.goto(`${base}?${query}`, {
        waitUntil: 'networkidle',
      });
      if (scrollTo) {
        await page
          .locator(scrollTo)
          .first()
          .evaluate((el, above) => {
            el.scrollIntoView({ block: 'start', behavior: 'instant' });
            el.ownerDocument.defaultView.scrollBy(0, -above);
          }, above);
      }
      await page.waitForTimeout(800);

      // Anything wider than the phone widens the whole page and cuts off
      // the drawer: fail loudly rather than take a pretty picture of it
      const wide = await page.evaluate(
        () => globalThis.document.documentElement.scrollWidth,
      );
      if (wide > PHONE.width) {
        throw new Error(
          `${query}: the page is ${wide}px wide on a ${PHONE.width}px phone`,
        );
      }

      shots.push((await page.screenshot()).toString('base64'));
      if (errors.length) console.log(`${query}:`, errors.join('\n'));
      await page.close();
    }
  } finally {
    server.httpServer.close();
  }

  const page = await browser.newPage({
    viewport: { width: 1400, height: 900 },
    deviceScaleFactor: 2,
  });

  await page.setContent(frames(shots));
  await page
    .locator('main')
    .screenshot({ path: OUT, type: 'jpeg', quality: 88 });
  console.log(OUT);
}

// Three phones in front of a blue sky and a snowy ridge
function frames(shots) {
  const phones = shots
    .map(
      (png) => `
        <div class="phone">
          <div class="screen">
            <div class="status"><div class="notch"></div></div>
            <img src="data:image/png;base64,${png}" alt="" />
          </div>
        </div>`,
    )
    .join('');

  return `<!doctype html>
    <style>
      body { margin: 0; }
      main {
        display: flex; gap: 48px; justify-content: center; align-items: center;
        padding: 64px 72px; width: fit-content; position: relative;
        overflow: hidden;
        background: linear-gradient(#7cc4ee, #d8eefa 65%, #fafaf9);
      }
      main::after {
        content: ''; position: absolute; inset: 52% 0 0;
        background: #fff;
        clip-path: polygon(0 40%, 12% 15%, 22% 32%, 34% 0, 46% 28%, 58% 8%, 70% 30%, 82% 6%, 92% 24%, 100% 12%, 100% 100%, 0 100%);
      }
      .phone {
        position: relative; z-index: 1;
        width: ${PHONE.width}px; height: ${PHONE.height}px;
        padding: 14px; border-radius: 58px; background: #111;
        box-shadow:
          0 0 0 2px #3a3a3a, 0 0 0 4px #000,
          0 20px 60px #0f172a55;
      }
      .screen {
        display: flex; flex-direction: column; height: 100%;
        border-radius: 44px; overflow: hidden; background: #e0f2fe;
      }
      .status {
        flex: none; height: ${STATUS_BAR}px;
        display: grid; place-items: center;
      }
      .notch { width: 110px; height: 30px; border-radius: 20px; background: #000; }
      .screen img { display: block; width: 100%; flex: 1; min-height: 0; }
      .phone:nth-child(2) { translate: 0 -24px; }
    </style>
    <main>${phones}</main>`;
}

function watch(page) {
  const errors = [];

  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') {
      errors.push(`${m.type()}: ${m.text()}`);
    }
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

  return errors;
}

// Last, so every constant above is set
const browser = await chromium.launch({ channel: 'chrome' });

try {
  if (process.argv.length > 2) {
    await one(...process.argv.slice(2));
  } else {
    await showcase();
  }
} finally {
  await browser.close();
}
