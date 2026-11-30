const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { Liquid } = require(process.env.LIQUIDJS_PATH || 'liquidjs');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');

const themeRoot = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(themeRoot, file), 'utf8');
const liquid = new Liquid({ root: ['snippets', 'sections'].map(dir => path.join(themeRoot, dir)), extname: '.liquid' });
for (const name of ['doc', 'schema', 'stylesheet']) {
  liquid.registerTag(name, {
    parse(token, tokens) { while (tokens.shift()?.name !== 'end' + name && tokens.length) {} },
    render() { return ''; }
  });
}
const parse = content => JSON.parse(content.slice(content.indexOf('\n{') + 1).replace(/^\s*\/\/.*$/gm, ''));
const messages = parse(read('locales/en.default.json'));
const themeSettings = parse(read('config/settings_data.json')).current;
const headerGroup = parse(read('sections/header-group.json'));
const settings = headerGroup.sections.header_section.settings;
const navSettings = headerGroup.sections.header_section.blocks['at-menu'].settings;
liquid.registerFilter('t', (key, category) => key.split('.').reduce((value, part) => value?.[part], messages)?.replace('{{ category }}', category?.[1] ?? '') ?? key);
liquid.registerFilter('inline_asset_content', name => read('assets/' + name));

const sectionCss = read('sections/header.liquid').match(/{% stylesheet %}([\s\S]*?){% endstylesheet %}/)[1];
const tokens = [...read('snippets/theme-styles-variables.liquid').matchAll(/(--[\w-]+):\s*([^;{}]+);/g)]
  .filter(([, key, value]) => !value.includes('settings.') && !key.startsWith('--color-'))
  .map(([, key, value]) => key + ':' + value + ';').join('\n');
const css = ':root{' + tokens + '--color-background:#fffdf8;--color-foreground:#2c2c2c;--color-foreground-rgb:44 44 44;--color-background-rgb:255 253 248;--color-border:#d8cbbb;--color-input-background:#fff;--color-input-text:#2c2c2c;--color-input-border:#d8cbbb;--style-border-width-inputs:1px;--style-border-radius-inputs:0px;--style-border-radius-buttons-primary:8px;--font-body--family:Arial;--font-heading--family:Arial;--header-group-height:108px;--at-header-accent:#243e34;--at-header-ink:#2c2c2c;--at-header-line:#d8cbbb}' +
  read('assets/base.css') + sectionCss + read('assets/at-menu.css') + read('assets/at-header.css') +
  '.fixture-actions{display:flex;align-items:center;gap:8px}.fixture-logo{width:40px;height:' + themeSettings.logo_height + 'px}body{margin:0}@media (max-width:749px){.fixture-logo{height:' + themeSettings.logo_height_mobile + 'px}}';
const imports = Object.fromEntries([...read('snippets/scripts.liquid').matchAll(/"(@theme\/[^"]+)": "{{ '([^']+)' \| asset_url }}"/g)].map(([, key, file]) => [key, '/assets/' + file]));
imports['@shopify/events'] = '/fixture-events.js';
const link = (title, url, links = []) => ({title, url, handle: title.toLowerCase().replace(/\W+/g, '-'), links});

async function main() {
  const ts = link('T-Shirts', '/collections/t-shirts', ['Style','Fit','Collar','Material','Weight'].map(name => link(name, '#', [link('Core', '/collections/core'),link('Performance', '/collections/performance')])));
  const shirt = await liquid.renderFile('at-menu-products-category-panel', { panel_link: ts, cat_link: ts, section: { blocks: [{
    type: '_at-menu-category',
    settings: { category_handle: 't-shirts', featured_collection: {title:'Heavyweight tees',url:'/collections/heavyweight'} }
  }] } });
  const fallback = await liquid.renderFile('at-menu-products-category-body', {cat_link: ts});
  assert(fallback.includes('Shop all T-Shirts'));
  assert(!fallback.includes('featured-card'));
  const label = title => '<a class="at-menu__nav-link" href="#">' + title + '</a>';
  const sweatshirts = link('Sweatshirts', '/collections/sweatshirts', [link('Hoodies','/collections/hoodies')]);
  const sweater = await liquid.renderFile('at-menu-products-category-panel', {panel_link: sweatshirts, cat_link: sweatshirts});
  const menuFonts = await liquid.renderFile('menu-font-styles', {settings: navSettings});
  const menu = '<div class="at-menu-category-blocks" hidden></div><style></style><header-menu class="header-menu"><div class="header-menu__inner"><nav class="at-menu__nav" style="' + menuFonts + '">' + label('Brands') + shirt + sweater +
    ['Hats','Polos','Tank Tops','Activewear','Sweaters &amp; Cardigans','Shirts','Outerwear','Bags','Sale'].map(label).join('') + '</nav></div></header-menu>';
  const search = await liquid.renderFile('header-search-form', {id:'HeaderSearch-fixture', routes:{search_url:'/search'}});
  const legacy = await liquid.renderFile('search', { style: 'modal', display_style: 'icon' });
  assert(!legacy.includes('search-action--field'));
  const row = (name, content) => '<div class="header__row header__row--' + name + (name === 'bottom' ? ' mobile:hidden' : '') + ' section section--full-width-margin section--full-width"><div class="header__columns spacing-style"><style></style>' + content + '</div></div>';
  const top = await liquid.renderFile('header-row', {
    row:'top', order:'logo,menu,search,actions', settings, search, menu,
    first:'<div class="header__drawer desktop:hidden"><button>Menu</button></div>',
    logo:'<a href="/" class="header-logo"><img class="fixture-logo" src="/assets/at-monogram.svg" alt="Ashley’s Threads"></a>',
    actions:'<header-actions class="fixture-actions"><button class="header-actions__action">A</button><button class="header-actions__action">Cart</button></header-actions>'
  });
  const bottom = await liquid.renderFile('header-row', { row:'bottom', order:'logo,menu,search,actions', settings, search, menu });
  const html = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>' + css +
    '</style><script type="importmap">' + JSON.stringify({imports}) + '</script><script>window.Shopify={};window.Theme={routes:{search_url:"/search",predictive_search_url:"/search/suggest"}};</script>' +
    '<script src="/assets/predictive-search.js" type="module"></script><script src="/assets/at-menu.js" type="module"></script>' +
    '<div id="header-group"><header id="header-component" class="header page-width-wide" data-menu-style="menu" data-search-field data-logo-position="' + settings.logo_position + '">' +
    row('top', top) + row('bottom', bottom) + '</header></div><main style="padding-inline:var(--page-margin)">Home</main>';
  const suggestions = await liquid.renderFile('header-predictive-search', {predictive_search: {
    performed: true,
    resources: {products: [link('Gildan 64000', '/products/gildan-64000')]}
  }});

  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    if (pathname === '/search/suggest') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.end('<div id="shopify-section-header-predictive-search">' + suggestions + '</div>');
    }
    if (pathname === '/fixture-events.js') {
      res.setHeader('Content-Type', 'text/javascript');
      return res.end('export class SearchUpdateEvent extends Event {constructor() {super("search:update");} static createPromise() {return {promise: Promise.resolve(), resolve() {}, reject() {}};}}');
    }
    if (!pathname.startsWith('/assets/')) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.end(html);
    }
    const file = 'assets/' + path.basename(pathname);
    if (!fs.existsSync(path.join(themeRoot, file))) { res.writeHead(404); return res.end(); }
    res.setHeader('Content-Type', file.endsWith('.svg') ? 'image/svg+xml' : 'text/javascript');
    res.end(read(file));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch(process.env.BROWSER_EXECUTABLE ? {executablePath:process.env.BROWSER_EXECUTABLE,headless:true} : {headless:true});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const closeEnough = (a, b) => Math.abs(a - b) < 2;
    for (const width of [1440, 1024, 800, 390, 320]) {
      await page.setViewportSize({width,height:800});
      await page.goto('http://127.0.0.1:' + server.address().port);
      await page.evaluate(async () => {
        await customElements.whenDefined('predictive-search-component');
        await customElements.whenDefined('at-brands-panel');
      });
      const searchInput = page.getByRole('combobox');
      const searchBounds = await searchInput.boundingBox();
      const logoBounds = await page.locator('.fixture-logo').boundingBox();
      const cartBounds = await page.getByRole('button', {name:'Cart'}).boundingBox();
      assert(searchBounds.height >= 44);
      assert(closeEnough(searchBounds.x + searchBounds.width / 2, width / 2), width + 'px search centering');
      assert.equal(await searchInput.evaluate(el => getComputedStyle(el).borderTopWidth),'1px');
      assert(await page.evaluate(() => document.documentElement.scrollWidth === window.innerWidth), width + 'px overflow');
      if (width >= 750) {
        assert(closeEnough(logoBounds.x, 40), width + 'px aligned desktop logo');
        assert(closeEnough(logoBounds.y + logoBounds.height / 2, searchBounds.y + searchBounds.height / 2), width + 'px utility alignment');
        assert(closeEnough(cartBounds.x + cartBounds.width, width - 40), width + 'px aligned cart');
        if (width >= 1024) {
          const nav = await page.locator('.at-menu__nav').boundingBox();
          assert(closeEnough(nav.height, 44), width + 'px category row height was ' + nav.height);
          assert(closeEnough(nav.x, 40), width + 'px category gutter');
          assert.equal(await page.locator('.at-menu__nav-link').first().evaluate(el => getComputedStyle(el).fontSize), '14px');
        }
      } else {
        assert(closeEnough(searchBounds.x,16),width + 'px search gutter');
        assert(searchBounds.y > logoBounds.y + logoBounds.height, width + 'px search on second row');
      }
      if (width === 1440) {
        const navBounds = await page.locator('.at-menu__nav').boundingBox();
        const panel = page.locator('#at-products-panel-t-shirts');
        await page.getByRole('button', {name:'T-Shirts'}).hover();
        await panel.waitFor({state:'visible'});
        const panelBounds = await panel.boundingBox();
        assert(closeEnough(panelBounds.y,navBounds.y+navBounds.height), 'panel starts at category row seam');
        assert(panelBounds.height < 260, 'compact dropdown height was ' + panelBounds.height);
        assert(await panel.getByRole('link', {name:'Core'}).first().isVisible());
        assert.equal(await panel.locator('.at-products__featured-card').getAttribute('href'), '/collections/heavyweight');
        await page.getByRole('button', {name:'Sweatshirts'}).click();
        await page.getByRole('link', {name:'Hoodies'}).waitFor({state:'visible'});
        assert(!await panel.isVisible(), 'only one category is open');
      }
      await searchInput.fill('64000');
      const popover = page.locator('.header-search__popover');
      await popover.waitFor({state:'visible'});
      assert(await page.getByRole('option', {name:'Gildan 64000'}).isVisible());
      await searchInput.press('ArrowDown');
      assert.equal(await searchInput.getAttribute('aria-activedescendant'), 'HeaderSearch-fixture-results-option-1');
      await searchInput.press('Escape');
      assert.equal(await searchInput.inputValue(), '64000');
      assert(!await popover.isVisible());
      await searchInput.press('Enter');
      await page.waitForURL(url => url.pathname === '/search' && url.searchParams.get('q') === '64000');
      if (width === 320) {
        const noJS = await browser.newPage({javaScriptEnabled:false});
        await noJS.goto('http://127.0.0.1:' + server.address().port);
        await noJS.getByRole('searchbox').fill('Gildan');
        await noJS.getByRole('searchbox').press('Enter');
        await noJS.waitForURL(url => url.pathname === '/search' && url.searchParams.get('q') === 'Gildan');
        await noJS.close();
      }
    }
    assert.deepEqual(errors,[]);
    console.log('PASS: header layout and fonts, category hover and click, inline search suggestions, Escape, Enter, and search without JavaScript.');
  } finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
