// Unit test for garmentFirst() in assets/at-bulk-gallery.js: garment-only photos lead on bundle pages.
// Run: node scripts/test-at-bundle-garment-first.cjs
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const source = fs.readFileSync(path.join(__dirname, '..', 'assets', 'at-bulk-gallery.js'), 'utf8');
const match = source.match(/export function garmentFirst\(images\) \{[\s\S]*?\n\}/);
assert(match, 'garmentFirst not found');
const garmentFirst = new Function(`${match[0].replace('export ', '')}; return garmentFirst;`)();

const alts = (list) => garmentFirst(list).map((image) => image.alt);

// Supplier feed file names: model shots first in the feed, flats after.
assert.deepStrictEqual(
  alts([{ alt: '114086_omf_fl.jpg' }, { alt: '114086_omb_fl.jpg' }, { alt: '114086_f_fl.jpg' }, { alt: '114086_b_fl.jpg' }]),
  ['114086_f_fl.jpg', '114086_b_fl.jpg', '114086_omf_fl.jpg', '114086_omb_fl.jpg']
);
// Labelled alts, ghost mannequin, 3D last, and stable order within a group.
assert.deepStrictEqual(
  alts([{ alt: '3d', type: 'model' }, { alt: 'Black model' }, { alt: 'form_front' }, { alt: 'flat_back' }, { alt: 'flat_front' }]),
  ['flat_front', 'flat_back', 'form_front', '3d', 'Black model']
);
// Nothing garment-only: order unchanged.
assert.deepStrictEqual(alts([{ alt: 'a' }, { alt: 'b' }]), ['a', 'b']);

console.log('garmentFirst: 3 checks passed');
