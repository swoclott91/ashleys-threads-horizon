const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');

const read = (file) => readFileSync(path.join(__dirname, '..', file), 'utf8');
const headerStyles = read('sections/header.liquid').match(/{% stylesheet %}([\s\S]*?){% endstylesheet %}/)[1];
const imports = Object.fromEntries(
  [...read('snippets/scripts.liquid').matchAll(/"(@theme\/[^"\s]+)": "{{ '([^']+)' \| asset_url }}"/g)].map(
    ([, name, file]) => [name, `/assets/${file}`]
  )
);
imports['@shopify/events'] = '/fixture-events.js';

const collectionUrl = 'https://theme.test/collections/all';
const collectionSection = (pageNumber) => `
  <div id="shopify-section-collection">
    <results-list section-id="collection">
      <div ref="grid" data-last-page="3">
        <article ref="cards[]" data-page="${pageNumber}" style="height: 3000px">
          <div ref="cardGallery">Collection page ${pageNumber}</div>
        </article>
      </div>
      <div ref="viewMoreNext" style="height: 16px">Loading</div>
    </results-list>
  </div>`;

const storefront = (stickyMode) => `
  <!doctype html>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    ${read('assets/base.css')}
    ${headerStyles}
    :root { --animation-speed: 0ms; --layer-menu-drawer: 10; }
    header-component { display: block; height: 100px; background: white; }
  </style>
  <script type="importmap">${JSON.stringify({ imports })}</script>
  <script>window.Shopify = { designMode: false };</script>
  <script type="module" src="/assets/header.js"></script>
  <script type="module" src="/assets/results-list.js"></script>
  <div class="page-wrapper">
    <div id="header-group">
      <div style="height: 40px">Announcement</div>
      <div class="header-section">
        <header-component id="header-component" class="header" sticky="${stickyMode}" data-menu-style="drawer">
          <div ref="headerRowTop"><button ref="headerDrawerContainer">Menu</button></div>
          <nav ref="headerMenu"></nav>
        </header-component>
      </div>
    </div>
    <main>${collectionSection(1)}</main>
  </div>`;

async function scrollTo(page, top) {
  await page.evaluate(async (top) => {
    const { scrollTo } = await import('@theme/scroll-container');
    scrollTo({ top, behavior: 'instant' });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }, top);
}

async function assertMenuAtTop(page) {
  const header = page.locator('header-component');
  assert.equal(await header.getAttribute('data-sticky-state'), 'active');
  assert.equal(await header.evaluate((element) => getComputedStyle(element).opacity), '1');
  const menu = page.getByRole('button', { name: 'Menu' });
  assert(await menu.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    return element.contains(document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2));
  }), 'the sticky menu can be reached at the top of the viewport');
}

async function main() {
  const executablePath = process.env.BROWSER_EXECUTABLE;
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  try {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.route('https://theme.test/**', async (route) => {
        const url = new URL(route.request().url());
        if (url.pathname.startsWith('/assets/')) {
          return route.fulfill({ contentType: 'text/javascript', body: read(url.pathname.slice(1)) });
        }
        if (url.pathname === '/fixture-events.js') {
          return route.fulfill({
            contentType: 'text/javascript',
            body: 'export const StandardEvents = { searchUpdate: "search:update", collectionUpdate: "collection:update" };',
          });
        }
        const body = url.searchParams.has('section_id')
          ? collectionSection(Number(url.searchParams.get('page')))
          : storefront(url.searchParams.get('sticky') || 'scroll-up');
        await route.fulfill({ contentType: 'text/html', body });
      });
      await page.goto(collectionUrl);
      await page.locator('results-list[initialized]').waitFor();

      // A single long scroll can leave the viewport before the next scroll event.
      await scrollTo(page, 1000);
      await scrollTo(page, 980);
      await assertMenuAtTop(page);

      await scrollTo(page, 2600);
      await page.waitForURL((url) => url.searchParams.get('page') === '2');
      await scrollTo(page, 5700);
      await page.waitForURL((url) => url.searchParams.get('page') === '3');
      await scrollTo(page, 6500);
      const header = page.locator('header-component');
      assert.equal(await header.getAttribute('data-sticky-state'), 'idle');
      assert(await header.evaluate((element) => element.getBoundingClientRect().bottom <= 0));
      await scrollTo(page, 6480);
      await assertMenuAtTop(page);

      await scrollTo(page, 6530);
      await scrollTo(page, 0);
      assert.equal(await header.getAttribute('data-sticky-state'), 'inactive');

      await page.goto(`${collectionUrl}?sticky=always`);
      await scrollTo(page, 1000);
      await page.waitForFunction(() => document.querySelector('header-component').dataset.stickyState === 'active');
      await assertMenuAtTop(page);

      assert.deepEqual(errors, []);
      await page.close();
      console.log(`PASS: ${width}px collection header reveals on the first upward scroll, including after page 3 loads.`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
