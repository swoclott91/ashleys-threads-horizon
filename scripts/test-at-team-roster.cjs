const assert = require('node:assert/strict');
const { test } = require('node:test');

const core = import('../assets/at-team-roster-core.js');
const SIZES = ['S', 'M', 'L', 'XL', '2XL', '3XL'];
const read = async (text) => (await core).parseRoster(text, SIZES);
const brief = ({ rows }) => rows.map(({ name, size, quantity }) => [name, size, quantity]);

test('reads the ways people write sizes', async () => {
  const { readSize } = await core;
  for (const [text, size] of [['m', 'M'], ['Large', 'L'], ['X-Large', 'XL'], ['XXL', '2XL'], ['2x', '2XL'],
    ['xxx large', '3XL'], ["Men's L", 'L'], ['Adult Medium', 'M'], ['XS', 'XS'], ['4XL', '4XL'],
    ['Youth L', null], ['YL', null], ['', null], ['constructor', null], ['12', null]]) {
    assert.equal(readSize(text), size, text);
  }
});

test('spreadsheet columns, header and jersey numbers', async () => {
  assert.deepEqual(brief(await read('Name\tNumber\tSize\nJordan Lee\t12\tM\r\nSam\t7\txxl\n')),
    [['Jordan Lee', 'M', 1], ['Sam', '2XL', 1]]);
  assert.deepEqual(brief(await read('First\tLast\t#\tPolo size\nJo\tLee\t4\tL')), [['Jo Lee', 'L', 1]]);
  assert.deepEqual(brief(await read('"Lee, Jordan",M\nSam,L')), [['Lee, Jordan', 'M', 1], ['Sam', 'L', 1]]);
});

test('typed lines', async () => {
  assert.deepEqual(brief(await read('Jordan Lee M\nSam - Large\nAlex extra large\nXL')),
    [['Jordan Lee', 'M', 1], ['Sam', 'L', 1], ['Alex', 'XL', 1], ['Player 4', 'XL', 1]]);
});

test('a size column alone', async () => {
  assert.deepEqual(brief(await read('M\nL\nM')), [['Player 1', 'M', 1], ['Player 2', 'L', 1], ['Player 3', 'M', 1]]);
});

test('anything unclear is left for the coach', async () => {
  const size = async (text) => (await read(text)).rows.map((row) => row.size);
  assert.deepEqual(await size('Jo\tYouth L\nSam\tYL\nKim\t\nAli\tYouth\tL\nMax\tM/L\nRae\tXS\nLou\t4XL'),
    [null, null, null, null, null, null, null]);
  assert.deepEqual(await size('Lee\tS\tM'), [null], 'two different sizes');
  assert.deepEqual(await size('Jordan S\t\nSam\tM'), [null, 'M'], 'an initial is not a size');
  assert.deepEqual(await size('Sam 2 XL\nJo M'), [null, 'M'], 'number 2 in XL, or 2XL');
  assert.deepEqual(await size('Jo Youth L'), [null]);
  assert.deepEqual(await size("Name\tWomen's size\nJo\tL"), [null]);
  const [youth] = (await read('Jo\tYouth L')).rows;
  assert.deepEqual([youth.name, youth.raw], ['Jo', 'Youth L']);
});

test('totals per size are not players, and jersey numbers are not totals', async () => {
  const totals = await read('S 2\nM 4\n6 x L\nXL: 1');
  assert.equal(totals.kind, 'totals');
  assert.deepEqual(totals.rows.map(({ size, quantity }) => [size, quantity]), [['S', 2], ['M', 4], ['L', 6], ['XL', 1]]);
  assert.equal((await read('Size\tQty\nM\t4\nL\t2')).kind, 'totals');
  const jerseys = await read('12\tM\n7\tL\n22\tM');
  assert.deepEqual(brief(jerseys), [['Number 12', 'M', 1], ['Number 7', 'L', 1], ['Number 22', 'M', 1]]);
  assert.equal((await read('Number\tSize\n12\tM\n7\tL')).kind, 'players');
});

test('a quantity column counts', async () => {
  assert.deepEqual(brief(await read('Name\tSize\tQty\nCoach\tL\t2\nJo\tM\t1')), [['Coach', 'L', 2], ['Jo', 'M', 1]]);
});

test('hand picks and spares add up; repeated lines stay separate', async () => {
  const { countSizes } = await core;
  const { rows } = await read('TBD\t\nTBD\t\nJo\tM');
  assert.equal(new Set(rows.map(({ key }) => key)).size, 3);
  const picks = new Map([[rows[0].key, 'L']]);
  assert.deepEqual(countSizes(rows, picks, { M: 2 }, SIZES),
    { counts: { S: 0, M: 3, L: 1, XL: 0, '2XL': 0, '3XL': 0 }, unresolved: 1 });
});

test('only a real header is dropped, never a player', async () => {
  assert.deepEqual(brief(await read('Jo Lee\tSize L\nSam\tM')), [['Jo Lee', 'L', 1], ['Sam', 'M', 1]]);
  assert.deepEqual(brief(await read('Jo Lee\tnot sure of size\nSam\tM')), [['Jo Lee', null, 1], ['Sam', 'M', 1]]);
  assert.deepEqual(brief(await read('Jo needs a size\nSam M')), [['Jo needs a size', null, 1], ['Sam', 'M', 1]]);
  for (const header of ['Athlete\tPolo Size', 'PLAYER NAME\tParent contact\tSIZE', ' name \tshirt size ']) {
    assert.equal((await read(`${header}\nSam\tM\tM`)).rows.length, 1, header);
  }
  assert.equal((await read('Name Size\nSam M')).rows.length, 1);
  assert.equal((await read('Size\nM\nL')).rows.length, 2);
});

test('empty input', async () => {
  assert.deepEqual((await read(' \n\t\n')).rows, []);
});
