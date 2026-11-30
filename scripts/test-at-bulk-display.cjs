const assert = require('node:assert/strict');
const { test } = require('node:test');

const display = import('../assets/at-bulk-display.js');

test('stock state bands: out, untracked, low, deep', async () => {
  const { stockState } = await display;
  assert.deepEqual(stockState({ available: false, quantity: 50, policy: 'deny' }), { kind: 'out' });
  assert.deepEqual(stockState({ available: true, quantity: 50, policy: 'continue' }), { kind: 'untracked' });
  assert.deepEqual(stockState({ available: true, quantity: 0, policy: 'deny' }), { kind: 'out' });
  assert.deepEqual(stockState({ available: true, quantity: 757, policy: 'deny' }), { kind: 'low', count: 757 });
  assert.deepEqual(stockState({ available: true, quantity: 1000, policy: 'deny' }), { kind: 'deep' });
});

test('stock notes: dot for deep stock in cells, words for low/out', async () => {
  const { stockNoteHtml } = await display;
  assert.match(stockNoteHtml({ kind: 'deep' }), /at-bulk-grid__stock-dot/);
  assert.match(stockNoteHtml({ kind: 'deep' }, 'row'), />1000\+</);
  assert.match(stockNoteHtml({ kind: 'low', count: 757 }), /757 left/);
  assert.match(stockNoteHtml({ kind: 'out' }), /availability--out">Out</);
});

test('usual price is the most common price + compare-at pair', async () => {
  const { usualPrice } = await display;
  assert.deepEqual(
    usualPrice([
      { price: 259, compareAt: 533 },
      { price: 259, compareAt: 470 },
      { price: 259, compareAt: 533 },
      { price: 502, compareAt: 777 },
    ]),
    { price: 259, compareAt: 533 }
  );
  assert.equal(usualPrice([]), null);
});

test('stock summary merges runs and only says "every size" when every size exists', async () => {
  const { stockSummary } = await display;
  const deep = { kind: 'deep' };
  assert.deepEqual(stockSummary([{ size: 'S', state: deep }, { size: 'M', state: deep }]), {
    text: '1000+ in every size',
    allDeep: true,
  });
  assert.deepEqual(
    stockSummary([{ size: 'S', state: deep }, { size: 'M', state: { kind: 'low', count: 757 } }, { size: 'L', state: deep }]),
    { text: '1000+ S · 757 left M · 1000+ L', allDeep: false }
  );
  assert.deepEqual(stockSummary([{ size: 'S', state: deep }, { size: 'M', state: deep }, null]), {
    text: '1000+ S–M',
    allDeep: true,
  });
});

test('style title split matches the product cards', async () => {
  const { splitStyleTitle } = await display;
  assert.deepEqual(splitStyleTitle('5000 Heavy Cotton 100% Cotton T-Shirt', 'Gildan'), {
    style: '5000',
    name: 'Heavy Cotton 100% Cotton T-Shirt',
  });
  assert.deepEqual(splitStyleTitle('PC54 Core Cotton Tee', 'Port & Company'), { style: 'PC54', name: 'Core Cotton Tee' });
  assert.deepEqual(splitStyleTitle('Gildan 5000 Heavy Cotton', 'Gildan'), { style: '5000', name: 'Heavy Cotton' });
  assert.deepEqual(splitStyleTitle('Classic Tote', 'Liberty Bags'), { style: '', name: 'Classic Tote' });
});
