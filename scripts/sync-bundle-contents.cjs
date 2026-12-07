#!/usr/bin/env node
/*
 * Derive the read-only `bundle.contents` display metafield from a native Shopify bundle.
 *
 * Shopify's native bundle relationships (ProductVariant.productVariantComponents) stay the
 * only source of truth for what is purchased, priced, stocked and fulfilled. Liquid cannot
 * read those relationships on the product page (only the cart exposes item_components), so
 * this script copies a summary of them into a JSON metafield the theme renders:
 *
 *   - total garments per bundle
 *   - each component style, its fixed options (e.g. colors) and quantities
 *   - which parent option (e.g. "Top size") selects each style's size
 *
 * The metafield is display data only. The theme never adds it to the cart. Re-run this
 * script whenever a bundle's components change; it fails if the parent variants disagree
 * about what the bundle contains, instead of writing a misleading summary.
 *
 * Usage (Shopify CLI must be authenticated with `shopify store auth`):
 *   node scripts/sync-bundle-contents.cjs <product id or gid>            # print derived JSON
 *   node scripts/sync-bundle-contents.cjs <product id or gid> --write    # also write metafield
 *   node scripts/sync-bundle-contents.cjs --from-file product.json       # derive from a saved query result
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const STORE = process.env.SHOPIFY_STORE || 'ashleys-threads-3.myshopify.com';
const GENERATOR = 'scripts/sync-bundle-contents.cjs';

const VARIANTS_QUERY = `query BundleVariants($id: ID!, $after: String) {
  product(id: $id) {
    id
    title
    options { name position }
    variants(first: 50, after: $after) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id
        selectedOptions { name value }
        requiresComponents
        productVariantComponents(first: 30) {
          nodes {
            quantity
            productVariant {
              id
              selectedOptions { name value }
              product { id handle title }
            }
          }
        }
      }
    }
  }
}`;

const numericId = gid => Number(String(gid).split('/').pop());
const optionValue = (options, name) => (options.find(option => option.name === name) || {}).value;

/**
 * @param {{id: string, title: string, options: {name: string, position: number}[],
 *   variants: {selectedOptions: {name: string, value: string}[], requiresComponents: boolean,
 *   components: {quantity: number, productVariant: {id: string, selectedOptions: {name: string, value: string}[],
 *   product: {id: string, handle: string, title: string}}}[]}[]}} product
 */
function deriveBundleContents(product) {
  const variants = product.variants.filter(variant => variant.components.length > 0);
  if (!variants.length) throw new Error('No parent variant has native bundle components');
  if (variants.length !== product.variants.length) {
    throw new Error(`${product.variants.length - variants.length} parent variants have no components`);
  }

  // Per component product and option name: the set of values found inside each parent variant.
  // An option whose set is identical in every parent variant is fixed by the recipe (e.g. Color);
  // one whose set changes is selected through the parent options (e.g. Size).
  const valueSets = new Map();
  for (const variant of variants) {
    const seen = new Map();
    for (const { productVariant } of variant.components) {
      for (const { name, value } of productVariant.selectedOptions) {
        const key = `${productVariant.product.id}\u0000${name}`;
        if (!seen.has(key)) seen.set(key, new Set());
        seen.get(key).add(value);
      }
    }
    for (const [key, values] of seen) {
      if (!valueSets.has(key)) valueSets.set(key, new Set());
      valueSets.get(key).add([...values].sort().join('\u0001'));
    }
  }
  const isFixed = (productId, name) => valueSets.get(`${productId}\u0000${name}`)?.size === 1;

  // Group each variant's component lines into stable slots: product + fixed option values.
  const slotsFor = variant => {
    const slots = new Map();
    for (const { quantity, productVariant } of variant.components) {
      const { product: component } = productVariant;
      const fixed = productVariant.selectedOptions.filter(option => isFixed(component.id, option.name));
      const key = [component.id, ...fixed.map(option => `${option.name}=${option.value}`)].join('|');
      const slot = slots.get(key) || { component, fixed, quantity: 0, selected: productVariant.selectedOptions.filter(option => !isFixed(component.id, option.name)) };
      slot.quantity += quantity;
      slots.set(key, slot);
    }
    return slots;
  };

  const reference = slotsFor(variants[0]);
  const signature = slots => [...slots].map(([key, slot]) => `${key}#${slot.quantity}`).sort().join('\n');
  const referenceSignature = signature(reference);
  for (const variant of variants.slice(1)) {
    if (signature(slotsFor(variant)) !== referenceSignature) {
      const title = variant.selectedOptions.map(option => option.value).join(' / ');
      throw new Error(`Parent variant "${title}" includes different styles, fixed options or quantities than the first variant`);
    }
  }

  // Which parent option selects each component product's size: compare variants that differ
  // in exactly one parent option.
  const optionNames = [...product.options].sort((a, b) => a.position - b.position).map(option => option.name);
  const controls = new Map(optionNames.map(name => [name, new Set()]));
  const selectedKey = variant => {
    const values = new Map();
    for (const slot of slotsFor(variant).values()) {
      values.set(slot.component.id, slot.selected.map(option => `${option.name}=${option.value}`).join('|'));
    }
    return values;
  };
  for (const name of optionNames) {
    const groups = new Map();
    for (const variant of variants) {
      const key = optionNames.filter(other => other !== name).map(other => optionValue(variant.selectedOptions, other)).join('\u0001');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(variant);
    }
    for (const group of groups.values()) {
      if (group.length < 2) continue;
      const first = selectedKey(group[0]);
      for (const variant of group.slice(1)) {
        for (const [productId, value] of selectedKey(variant)) {
          if (first.get(productId) !== value) controls.get(name).add(productId);
        }
      }
    }
  }

  const components = [];
  const byProduct = new Map();
  for (const slot of reference.values()) {
    const productId = slot.component.id;
    if (!byProduct.has(productId)) {
      const entry = {
        product_id: numericId(productId),
        handle: slot.component.handle,
        title: slot.component.title,
        quantity: 0,
        selected_by: optionNames.filter(name => controls.get(name).has(productId)),
        fixed: [],
      };
      byProduct.set(productId, entry);
      components.push(entry);
    }
    const entry = byProduct.get(productId);
    entry.quantity += slot.quantity;
    entry.fixed.push({ options: slot.fixed.map(({ name, value }) => ({ name, value })), quantity: slot.quantity });
  }

  return {
    schema: 1,
    note: 'Derived display data. Shopify native bundle components are authoritative; never used for cart, price, inventory or fulfillment.',
    source: 'ProductVariant.productVariantComponents',
    generator: GENERATOR,
    generated_at: new Date().toISOString(),
    parent_product_id: numericId(product.id),
    variants_checked: variants.length,
    total_quantity: components.reduce((sum, component) => sum + component.quantity, 0),
    options: optionNames.map(name => ({
      name,
      product_ids: components.filter(component => component.selected_by.includes(name)).map(component => component.product_id),
    })),
    components,
  };
}

function shopify(query, variables, allowMutations = false) {
  // Pass the query and variables as files: multi-line arguments do not survive the Windows shell.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bundle-contents-'));
  const queryFile = path.join(dir, 'query.graphql');
  const variableFile = path.join(dir, 'variables.json');
  fs.writeFileSync(queryFile, query);
  fs.writeFileSync(variableFile, JSON.stringify(variables));
  const args = ['store', 'execute', '--store', STORE, '--json', '--no-input', '--query-file', `"${queryFile}"`, '--variable-file', `"${variableFile}"`];
  if (allowMutations) args.push('--allow-mutations');
  try {
    const output = execFileSync('shopify', args, { encoding: 'utf8', shell: true, maxBuffer: 64 * 1024 * 1024 });
    const parsed = JSON.parse(output);
    return parsed.data || parsed;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function normalize(product) {
  return {
    ...product,
    variants: (product.variants.nodes || product.variants).map(variant => ({
      ...variant,
      components: variant.components || variant.productVariantComponents.nodes,
    })),
  };
}

function fetchProduct(id) {
  const gid = String(id).startsWith('gid://') ? id : `gid://shopify/Product/${id}`;
  let after = null;
  let product = null;
  const variants = [];
  do {
    const data = shopify(VARIANTS_QUERY, { id: gid, after });
    if (!data.product) throw new Error(`Product ${gid} not found`);
    product = data.product;
    variants.push(...product.variants.nodes);
    after = product.variants.pageInfo.hasNextPage ? product.variants.pageInfo.endCursor : null;
  } while (after);
  return normalize({ ...product, variants });
}

function main(argv) {
  const fileIndex = argv.indexOf('--from-file');
  const product = fileIndex >= 0
    ? normalize(JSON.parse(fs.readFileSync(argv[fileIndex + 1], 'utf8')).product)
    : fetchProduct(argv.find(arg => !arg.startsWith('--')));
  const contents = deriveBundleContents(product);
  process.stdout.write(`${JSON.stringify(contents, null, 2)}\n`);
  if (argv.includes('--write')) {
    const result = shopify(
      'mutation($m: [MetafieldsSetInput!]!) { metafieldsSet(metafields: $m) { userErrors { field message } } }',
      { m: [{ ownerId: product.id, namespace: 'bundle', key: 'contents', type: 'json', value: JSON.stringify(contents) }] },
      true,
    );
    const errors = result.metafieldsSet?.userErrors || [];
    if (errors.length) throw new Error(JSON.stringify(errors));
    process.stderr.write(`Wrote bundle.contents for ${product.title}\n`);
  }
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  }
}

module.exports = { deriveBundleContents };
