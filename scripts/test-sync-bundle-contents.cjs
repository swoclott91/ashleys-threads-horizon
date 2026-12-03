const assert = require('node:assert/strict');
const { deriveBundleContents } = require('./sync-bundle-contents.cjs');

// Two-option bundle: 2 tees (Black ×1, Grey ×1) sized by "Top size", 1 pant sized by "Pant size".
const TEE = { id: 'gid://shopify/Product/1', handle: 'tee', title: 'Tee' };
const PANT = { id: 'gid://shopify/Product/2', handle: 'pant', title: 'Pant' };
const component = (product, color, size, quantity = 1) => ({
  quantity,
  productVariant: {
    id: `gid://shopify/ProductVariant/${product.handle}-${color}-${size}`,
    selectedOptions: [{ name: 'Color', value: color }, { name: 'Size', value: size }],
    product,
  },
});
const variant = (top, pant, extra = []) => ({
  selectedOptions: [{ name: 'Top size', value: top }, { name: 'Pant size', value: pant }],
  requiresComponents: true,
  components: [component(TEE, 'Black', top), component(TEE, 'Grey', top), component(PANT, 'Khaki', pant), ...extra],
});
const product = variants => ({
  id: 'gid://shopify/Product/99',
  title: 'Test bundle',
  options: [{ name: 'Top size', position: 1 }, { name: 'Pant size', position: 2 }],
  variants,
});

const contents = deriveBundleContents(product([variant('S', '30'), variant('S', '32'), variant('M', '30'), variant('M', '32')]));
assert.equal(contents.total_quantity, 3);
assert.equal(contents.variants_checked, 4);
assert.deepEqual(contents.options, [
  { name: 'Top size', product_ids: [1] },
  { name: 'Pant size', product_ids: [2] },
]);
const tee = contents.components.find(entry => entry.handle === 'tee');
assert.equal(tee.quantity, 2);
assert.deepEqual(tee.selected_by, ['Top size']);
assert.deepEqual(tee.fixed.map(group => [group.options[0].value, group.quantity]), [['Black', 1], ['Grey', 1]]);

// A parent variant whose recipe differs must stop the sync instead of writing a misleading summary.
assert.throws(
  () => deriveBundleContents(product([variant('S', '30'), variant('M', '30', [component(TEE, 'Black', 'M')])])),
  /different styles, fixed options or quantities/,
);

// A product without native components is not a bundle.
assert.throws(
  () => deriveBundleContents(product([{ ...variant('S', '30'), components: [] }])),
  /No parent variant has native bundle components/,
);

console.log('sync-bundle-contents: all tests passed');
