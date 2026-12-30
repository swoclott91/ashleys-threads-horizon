const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { Liquid } = require(process.env.LIQUIDJS_PATH || 'liquidjs');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');

const themeRoot = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(themeRoot, file), 'utf8');
const liquid = new Liquid({ root: ['snippets', 'sections', 'blocks'].map(dir => path.join(themeRoot, dir)), extname: '.liquid' });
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
const resolveColor = value => {
  const paletteKey = /settings\.color_palette\.(\w+)/.exec(value)?.[1];
  return paletteKey ? themeSettings.color_palette[paletteKey] : value;
};
const topBackground = resolveColor(settings.background_color_top);
const bottomBackground = resolveColor(settings.background_color_bottom);
const dropdownBackground = resolveColor(navSettings.background_color);
const rgb = hex => hex.slice(1).match(/../g).map(value => parseInt(value, 16));
const cssRgb = hex => 'rgb(' + rgb(hex).join(', ') + ')';
const brightness = hex => {
  const [red, green, blue] = rgb(hex);
  return red * 0.299 + green * 0.587 + blue * 0.114;
};
const darkTop = brightness(topBackground) <= 128;
const darkNav = brightness(bottomBackground) <= 128;
const topText = resolveColor(settings.text_color_top) || themeSettings.page_text_color;
const bottomText = resolveColor(settings.text_color_bottom) || themeSettings.page_text_color;
liquid.registerFilter('t', (key, category) => key.split('.').reduce((value, part) => value?.[part], messages)?.replace('{{ category }}', category?.[1] ?? '') ?? key);
liquid.registerFilter('inline_asset_content', name => read('assets/' + name));
liquid.registerFilter('asset_url', name => '/assets/' + name);
liquid.registerFilter('image_url', image => image.src);
liquid.registerFilter('image_tag', (url, ...args) => {
  const {class: className, style = ''} = Object.fromEntries(args);
  return '<img src="' + url + '" class="' + className + '" style="' + style + '">';
});
liquid.registerFilter('color_brightness', color => brightness(color.hex));

const stylesheet = filename => read(filename).match(/{% stylesheet %}([\s\S]*?){% endstylesheet %}/)[1];
const accountAction = '<shopify-account><button class="header-actions__action">Account</button></shopify-account>';
const tokens = [...read('snippets/theme-styles-variables.liquid').matchAll(/(--[\w-]+):\s*([^;{}]+);/g)]
  .filter(([, key, value]) => !value.includes('settings.') && !key.startsWith('--color-'))
  .map(([, key, value]) => key + ':' + value + ';').join('\n');
const css = ':root{' + tokens + '--color-background:#fffdf8;--color-foreground:#2c2c2c;--color-foreground-rgb:44 44 44;--color-background-rgb:255 253 248;--color-border:#d8cbbb;--color-input-background:#fff;--color-input-text:#2c2c2c;--color-input-border:#d8cbbb;--style-border-width-inputs:1px;--style-border-radius-inputs:0px;--style-border-radius-buttons-primary:8px;--font-body--family:Arial;--font-heading--family:Arial;--header-group-height:108px;--at-header-accent:#243e34;--at-header-ink:#2c2c2c;--at-header-line:#d8cbbb}' +
  read('assets/base.css') + stylesheet('sections/header.liquid') + read('assets/at-menu.css') + read('assets/at-header.css') +
  stylesheet('blocks/_header-logo.liquid') + stylesheet('snippets/dialog-styles.liquid') + stylesheet('snippets/predictive-search-styles.liquid') + stylesheet('snippets/search-modal.liquid') +
  '.fixture-actions{display:flex;align-items:center;gap:8px}.fixture-menu{background-color:var(--color-background);color:var(--color-foreground)}body{margin:0}';
const imports = Object.fromEntries([...read('snippets/scripts.liquid').matchAll(/"(@theme\/[^"]+)": "{{ '([^']+)' \| asset_url }}"/g)].map(([, key, file]) => [key, '/assets/' + file]));
imports['@shopify/events'] = '/fixture-events.js';
const link = (title, url, links = []) => ({title, url, handle: title.toLowerCase().replace(/\W+/g, '-'), links});

async function main() {
  const ts = link('T-Shirts', '/collections/t-shirts', ['Style','Fit','Collar','Material','Weight'].map(name => link(name, '#', [link('Core', '/collections/core'),link('Performance', '/collections/performance')])));
  const shirt = await liquid.renderFile('at-menu-products-category-panel', { panel_link: ts, cat_link: ts, category_cards: await liquid.renderFile('_at-menu-category', { block: {
    settings: { category_handle: 't-shirts', featured_collection: {title:'Heavyweight tees',url:'/collections/heavyweight'} }
  } }) });
  assert(shirt.includes('href="/collections/heavyweight"'), 'the chosen collection is featured');
  assert(!shirt.includes('at-card'), 'card markers stay out of the panel');
  const fallback = await liquid.renderFile('at-menu-products-category-body', {cat_link: ts});
  assert(fallback.includes('View all T-Shirts'));
  assert(!fallback.includes('featured-card'));
  const label = title => '<a class="at-menu__nav-link" href="#">' + title + '</a>';
  const sweatshirts = link('Sweatshirts', '/collections/sweatshirts', [link('Hoodies','/collections/hoodies')]);
  sweatshirts.type = 'collection_link';
  sweatshirts.object = {url: sweatshirts.url, title: sweatshirts.title, featured_image: {src:'/assets/at-monogram.svg',width:400,height:400}};
  const sweater = await liquid.renderFile('at-menu-products-category-panel', {panel_link: sweatshirts, cat_link: sweatshirts});
  const menuFonts = await liquid.renderFile('menu-font-styles', {settings: navSettings});
  const menu = '<div class="at-menu-category-blocks" hidden></div><style></style><header-menu class="header-menu fixture-menu"' + (darkNav ? ' data-at-dark-nav' : '') + ' style="--color-background:' + dropdownBackground + ';--color-foreground:' + themeSettings.page_text_color + '"><div class="header-menu__inner"><nav class="at-menu__nav" style="' + menuFonts + '">' + label('Brands') + shirt + sweater +
    ['Hats','Polos','Tank Tops','Activewear','Sweaters &amp; Cardigans','Shirts','Outerwear','Bags','Sale'].map(label).join('') + '</nav></div></header-menu>';
  const search = await liquid.renderFile('header-search-form', {id:'HeaderSearch-fixture', routes:{search_url:'/search'}});
  const legacy = await liquid.renderFile('search', { style: 'modal', display_style: 'icon' });
  assert(!legacy.includes('search-action--field'));
  const row = (name, content) => '<div class="header__row header__row--' + name + (name === 'bottom' ? ' mobile:hidden' : '') + ' section section--full-width-margin section--full-width" style="--color-foreground:' + (name === 'top' ? topText : bottomText) + '"><div class="header__columns spacing-style"><style></style>' + content + '</div></div>';
  const logoImage = {src:'/assets/at-monogram.svg',aspect_ratio:0.83};
  const inverseLogo = {...logoImage, src:'/assets/at-monogram.svg?inverse'};
  const renderLogo = logoInverse => liquid.parseAndRender(read('blocks/_header-logo.liquid'), {
    block: {settings:{}},
    section: {settings: {...settings, background_color_top: {alpha:1, hex:topBackground}}},
    settings: {...themeSettings, logo:logoImage, logo_inverse:logoInverse},
    shop:{name:'Ashley’s Threads'},
    routes:{root_url:'/'}
  });
  const logo = await renderLogo(inverseLogo);
  const fallbackLogo = await renderLogo(null);
  const top = await liquid.renderFile('header-row', {
    row:'top', order:'logo,menu,search,actions', settings, search, menu,
    first:'<div class="header__drawer desktop:hidden"><button>Menu</button></div>',
    logo,
    actions:'<header-actions class="fixture-actions">' + accountAction + '<button class="header-actions__action">Cart</button></header-actions>'
  });
  const bottom = await liquid.renderFile('header-row', { row:'bottom', order:'logo,menu,search,actions', settings, search, menu });
  const popular = '<div id="predictive-search-results" class="predictive-search-dropdown"><div id="predictive-search-products"><h3>Popular</h3><a href="/products/popular">Popular Tee</a></div></div>';
  const modalSource = read('snippets/search-modal.liquid').replace(/{% render 'predictive-search-empty-state',[\s\S]*?%}/, popular);
  const modal = await liquid.parseAndRender(modalSource, {routes:{search_url:'/search'}, settings:themeSettings});
  const html = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>' + css +
    '</style><script type="importmap">' + JSON.stringify({imports}) + '</script><script>window.Shopify={};window.Theme={routes:{search_url:"/search",predictive_search_url:"/search/suggest"}};</script>' +
    '<script src="/assets/at-menu.js" type="module"></script>' +
    '<div id="header-group"><header id="header-component" class="header page-width-wide" data-menu-style="menu" data-search-field data-logo-position="' + settings.logo_position + '" style="--color-background-top-row:' + topBackground + ';--color-background-bottom-row:' + bottomBackground + ';--top-row-height:64px;--header-height:112px">' +
    '<div class="header__underlay header__underlay-closed"></div>' +
    row('top', top) + row('bottom', bottom) + '</header></div><main style="padding-inline:var(--page-margin)">Home</main>' + modal;
  const suggestions = '<div id="shopify-section-predictive-search"><div data-search-results><ul class="predictive-search-results__wrapper-queries"><li ref="resultsItems[]"><a href="/products/gildan-64000">Gildan 64000</a></li></ul></div></div>';
  const recentlyViewed = '<div id="shopify-section-predictive-search"><div id="predictive-search-products"><div><h3>Recently viewed</h3><a href="/products/recent">Recently Viewed Tee</a></div></div></div>';

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const { pathname } = url;
    if (url.searchParams.get('section_id') === 'predictive-search-empty') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.end('<div class="predictive-search-empty-section">' + popular + '</div>');
    }
    if (pathname === '/search' && url.searchParams.get('section_id') === 'predictive-search') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.end(recentlyViewed);
    }
    if (pathname === '/search/suggest') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.end(suggestions);
    }
    if (pathname === '/fixture-events.js') {
      res.setHeader('Content-Type', 'text/javascript');
      return res.end('export class SearchUpdateEvent extends Event {constructor() {super("search:update");} static createPromise() {return {promise: Promise.resolve(), resolve() {}, reject() {}};}}');
    }
    if (!pathname.startsWith('/assets/')) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      let pageHtml = html;
      if (url.searchParams.has('drawer')) pageHtml = pageHtml.replace('data-menu-style="menu"', 'data-menu-style="drawer"');
      if (url.searchParams.has('noAccount')) pageHtml = pageHtml.replace(accountAction, '');
      if (url.searchParams.has('noInverseLogo')) pageHtml = pageHtml.replace(logo, () => fallbackLogo);
      return res.end(pageHtml);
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
    await page.addInitScript(() => localStorage.setItem('viewedProducts', '["456"]'));
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const closeEnough = (a, b) => Math.abs(a - b) < 2;
    for (const width of [1440, 1024, 800, 390, 375, 320]) {
      await page.setViewportSize({width,height:800});
      const url = new URL('http://127.0.0.1:' + server.address().port);
      if (width < 750) url.searchParams.set('drawer', '1');
      if (width === 320) url.searchParams.set('noAccount', '1');
      if (width <= 390) url.searchParams.set('noInverseLogo', '1');
      await page.goto(url.toString());
      await page.evaluate(async () => {
        await customElements.whenDefined('header-search-form');
        await customElements.whenDefined('at-brands-panel');
      });
      const searchInput = page.locator('.header-search__input');
      const searchBounds = await searchInput.boundingBox();
      const logoImage = page.locator('.header-logo__image');
      const logoBounds = await logoImage.boundingBox();
      const cartBounds = await page.getByRole('button', {name:'Cart'}).boundingBox();
      assert.equal(await logoImage.getAttribute('src'), darkTop && width > 390 ? inverseLogo.src : '/assets/at-monogram.svg');
      assert.equal(await logoImage.evaluate(el => getComputedStyle(el).filter), darkTop && width <= 390 ? 'brightness(0) invert(1)' : 'none');
      assert.equal(await page.getByRole('button', {name:'Cart'}).evaluate(el => getComputedStyle(el).color), cssRgb(topText));
      assert.equal(await searchInput.evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(255, 255, 255)');
      const underlay = await page.locator('.header__underlay-closed').evaluate(el => getComputedStyle(el).backgroundImage);
      assert(underlay.includes(cssRgb(topBackground)));
      assert(underlay.includes(cssRgb(bottomBackground)));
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
          assert.equal(await page.locator('.at-menu__nav-link').first().evaluate(el => getComputedStyle(el).color), cssRgb(darkNav ? bottomText : themeSettings.page_text_color));
          const navBackground = await page.locator('.fixture-menu').evaluate(el => getComputedStyle(el).backgroundColor);
          assert.equal(navBackground, darkNav ? 'rgba(0, 0, 0, 0)' : cssRgb(dropdownBackground));
        }
      } else {
        assert.equal(await page.locator('#header-component').getAttribute('data-menu-style'), 'drawer');
        assert.equal(await page.locator('.search-action--field').evaluate(el => getComputedStyle(el).gridArea), 'search');
        assert(closeEnough(searchBounds.x,16),width + 'px search gutter');
        assert(closeEnough(searchBounds.width, width - 32), width + 'px full-width search');
        assert(logoBounds.width >= 32, width + 'px logo width');
        assert(searchBounds.y > logoBounds.y + logoBounds.height, width + 'px search on second row');
        const placeholderFits = await searchInput.evaluate(input => {
          const style = getComputedStyle(input);
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          context.font = style.font;
          const available = input.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
          return context.measureText(input.placeholder).width <= available;
        });
        assert(placeholderFits, width + 'px full search prompt');
      }
      if (width === 1440) {
        const navBounds = await page.locator('.at-menu__nav').boundingBox();
        const panel = page.locator('#at-products-panel-t-shirts');
        await page.locator('.at-menu__nav').getByRole('link', {name:'T-Shirts', exact:true}).hover();
        await panel.waitFor({state:'visible'});
        const panelBounds = await panel.boundingBox();
        assert.equal(await panel.evaluate(el => getComputedStyle(el).backgroundColor), cssRgb(dropdownBackground));
        assert.equal(await page.locator('.at-menu__nav').getByRole('link', {name:'T-Shirts', exact:true}).evaluate(el => getComputedStyle(el).color), cssRgb(darkNav ? bottomText : themeSettings.color_palette.color5));
        assert(closeEnough(panelBounds.y,navBounds.y+navBounds.height), 'panel starts at category row seam');
        assert(panelBounds.height < 260, 'compact dropdown height was ' + panelBounds.height);
        assert(await panel.getByRole('link', {name:'Core'}).first().isVisible());
        assert.equal(await panel.locator('.at-products__featured-card').getAttribute('href'), '/collections/heavyweight');
        await page.locator('.at-menu__nav').getByRole('link', {name:'Sweatshirts', exact:true}).hover();
        await page.getByRole('link', {name:'Hoodies'}).waitFor({state:'visible'});
        assert(!await panel.isVisible(), 'only one category is open');
        const defaultCard = page.locator('#at-products-panel-sweatshirts .at-products__featured-card');
        assert.equal(await defaultCard.getAttribute('href'), sweatshirts.url);
        assert.equal(await defaultCard.locator('img').getAttribute('src'), sweatshirts.object.featured_image.src);
      }
      const popover = page.locator('#search-modal-dialog');
      const modalInput = popover.getByRole('combobox');
      await searchInput.click();
      await popover.waitFor({state:'visible'});
      await popover.getByRole('heading', {name:'Popular', exact:true}).waitFor({state:'visible'});
      await popover.getByRole('heading', {name:'Recently viewed', exact:true}).waitFor({state:'visible'});
      assert(await modalInput.evaluate(el => el === document.activeElement), 'opening places focus in editable popout input');
      if (width >= 750) {
        await popover.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)));
        const bounds = await popover.boundingBox();
        assert(closeEnough(bounds.y, searchBounds.y), width + 'px search popout top alignment');
        assert(closeEnough(bounds.x + bounds.width / 2, width / 2), width + 'px search popout center alignment');
      }
      await modalInput.press('Escape');
      await popover.waitFor({state:'hidden'});
      assert.equal(await popover.getAttribute('data-header-search-anchor'), null);
      await searchInput.focus();
      await searchInput.fill('64000');
      await popover.waitFor({state:'visible'});
      assert.equal(await modalInput.inputValue(), '64000');
      await popover.getByRole('link', {name:'Gildan 64000'}).waitFor({state:'visible'});
      await modalInput.press('Enter');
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
    console.log('PASS: category card fallback and overrides, anchored search popout, Popular and Recently viewed, query transfer, and search without JavaScript.');
  } finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
