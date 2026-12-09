// Curated Sets: set-page breadcrumbs (snippets/at-set-breadcrumbs) and the linked eyebrow
// (snippets/at-set-eyebrow, links: true). Run: LIQUIDJS_PATH=... node scripts/test-at-set-breadcrumbs.cjs
const assert = require('node:assert/strict');
const path = require('node:path');
const { Liquid } = require(process.env.LIQUIDJS_PATH || '../.shopify-verify/breadcrumbs/node_modules/liquidjs');

const root = path.resolve(__dirname, '..');
const engine = new Liquid({ root: path.join(root, 'snippets'), extname: '.liquid' });
for (const name of ['doc', 'schema', 'stylesheet']) {
  engine.registerTag(name, {
    parse(token, tokens) {
      while (tokens.length) if (tokens.shift().name === `end${name}`) return;
      throw new Error(`Missing end${name}`);
    },
    render() { return ''; }
  });
}
// Shopify's handleize: lowercase, non-alphanumerics to single hyphens, trimmed.
engine.registerFilter('handleize', v => String(v ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''));

const links = html => [...html.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
const col = (id, handle, title, extra = {}) => ({ id, handle, title, url: `/collections/${handle}`, published_at: '2026-12-09', ...extra });
const mensSets = col(1, 'mens-curated-sets', 'Men’s Sets');
const womensSets = col(2, 'womens-curated-sets', 'Women’s Sets');
const mensWorkwear = col(3, 'mens-workwear', 'Men’s Workwear');
const landing = { title: 'Curated Sets', url: '/pages/curated-sets' };
const set = (gender, department, members) => ({
  title: `${gender} Set`, collections: members,
  metafields: { bundle: { display_name: { value: 'The Edit' }, gender: { value: gender }, primary_department: { value: department } } }
});
const all = { 'mens-curated-sets': mensSets, 'womens-curated-sets': womensSets, 'mens-workwear': mensWorkwear };
const crumbs = async (product, opts = {}) => (await engine.renderFile('at-set-breadcrumbs', {
  product, page_type: opts.page_type || 'product', collection: opts.collection,
  pages: { 'curated-sets': opts.landing === undefined ? landing : opts.landing },
  collections: opts.collections || all
})).trim();
const eyebrow = async (product, collections = all) => (await engine.renderFile('at-set-eyebrow', { product, links: true, collections })).trim();

async function main() {
  // Set page: Curated Sets › Men's Sets
  const workhorse = set("Men's", 'Workwear', [mensSets]);
  let html = await crumbs(workhorse);
  assert.deepEqual(links(html), ['/pages/curated-sets', '/collections/mens-curated-sets']);
  assert.ok(html.includes('Men’s Sets</span>') && html.includes('Curated Sets</span>'));
  assert.equal((html.match(/at-breadcrumbs__back/g) || []).length, 1, 'one mobile back link, on the immediate parent');

  // Women's set and curly apostrophe in the gender field
  assert.deepEqual(links(await crumbs(set('Women’s', 'Weekendwear', [womensSets]))), ['/pages/curated-sets', '/collections/womens-curated-sets']);

  // Not a member, or unpublished: the gender step drops and the landing page becomes the parent
  html = await crumbs(set("Men's", 'Workwear', []));
  assert.deepEqual(links(html), ['/pages/curated-sets']);
  assert.ok(html.includes('at-breadcrumbs__back'));
  const hidden = { ...mensSets, published_at: null };
  assert.deepEqual(links(await crumbs(set("Men's", 'Workwear', [hidden]), { collections: { 'mens-curated-sets': hidden } })), ['/pages/curated-sets']);

  // No landing page and no gender home: no row at all
  assert.equal(await crumbs(set('Unisex', 'Workwear', []), { landing: null }), '');

  // Sets collection page: Curated Sets only
  assert.deepEqual(links(await crumbs(null, { page_type: 'collection', collection: mensSets })), ['/pages/curated-sets']);

  // Eyebrow: both halves link when their homes are published
  html = await eyebrow(workhorse);
  assert.deepEqual(links(html), ['/collections/mens-curated-sets', '/collections/mens-workwear']);
  assert.ok(html.includes('>Men’s</a> · <a'));
  // Department with no collection stays plain text, escaped
  html = await eyebrow(set("Men's", 'Everyday Essentials', [mensSets]));
  assert.deepEqual(links(html), ['/collections/mens-curated-sets']);
  assert.ok(html.endsWith(' · Everyday Essentials'));
  // Without links the eyebrow is unchanged plain text
  const plain = (await engine.renderFile('at-set-eyebrow', { product: workhorse, collections: all })).trim();
  assert.equal(plain, 'Men’s · Workwear');

  console.log('at-set-breadcrumbs: all checks pass');
}

main().catch(error => { console.error(error); process.exit(1); });
