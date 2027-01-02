/**
 * Reads a pasted team roster into players and sizes (no DOM; scripts/test-at-team-roster.cjs).
 *
 * The rule everywhere: never guess. A size this can't read for certain comes back as
 * `size: null` with the text it saw, and the coach picks one.
 */
const WORD_SIZES = {
  EXTRASMALL: 'XS', XSMALL: 'XS', XSM: 'XS',
  SMALL: 'S', SM: 'S', SML: 'S',
  MEDIUM: 'M', MED: 'M', MD: 'M',
  LARGE: 'L', LG: 'L', LRG: 'L',
  EXTRALARGE: 'XL', XLARGE: 'XL', XLG: 'XL',
};
const OTHER_FIT = /\b(youth|yth|kids?|child|children|toddler|women'?s?|ladies|lady)\b/i;
const HEADER_WORD = /^(#|no\.?|num(ber)?|jersey( ?(#|no\.?|number))?|((full|first|last|player|athlete|student)('s)? )?names?|first|last|players?|athletes?|students?|golfers?|members?|grade|team|gender|email|phone|position|qty|quantity|count|total|how many|notes?)$/i;
const SIZE_ONLY_HEADER = /^((shirt|polo|top|jacket|adult|youth|men'?s|women'?s|player) )?sizes?$/i;
const QTY_HEADER = /^(qty|quantity|count|total|how many)$/i;
const SIZE_HEADER = /\bsizes?\b/i;
const WHOLE_NUMBER = /^(?:x\s*)?(\d{1,3})(?:\s*x)?$/i;
const MAX_LINES = 500;

/** "XXL", "2x", "Mens Large" → "2XL", "2XL", "L". Anything else → null. */
export function readSize(text) {
  let key = String(text ?? '').toUpperCase().replace(/\b(ADULT|MENS|MEN'S|MEN|UNISEX|SIZE)\b/g, '');
  key = key.replace(/[\s.\-_()]/g, '');
  if (/^(XS|S|M|L|XL)$/.test(key)) return key;
  if (Object.hasOwn(WORD_SIZES, key)) return WORD_SIZES[key];
  const repeated = key.match(/^(X{2,6})(L|LARGE)$/);
  if (repeated) return `${repeated[1].length}XL`;
  const counted = key.match(/^([2-6])(X|XL|XLARGE)$/);
  return counted ? `${counted[1]}XL` : null;
}

function splitLine(line, separator) {
  if (!separator) return [line.trim()];
  const cells = [];
  let cell = '';
  let quoted = false;
  for (const char of line) {
    if (char === '"') quoted = !quoted;
    else if (char === separator && !quoted) {
      cells.push(cell.trim());
      cell = '';
    } else cell += char;
  }
  cells.push(cell.trim());
  return cells;
}

/** "Jordan Lee M" → name + size. "Lee 2 XL" could be number 2 in XL, so it stays unread. */
function readTypedLine(text) {
  if (readSize(text) && !/^\d\s/.test(text)) return { name: '', size: readSize(text), raw: text };
  const tokens = text.split(/[\s:,]+/).filter((token) => !/^[-–—]+$/.test(token));
  const last = tokens.at(-1) ?? '';
  const size = readSize(last);
  if (!size) return { name: text, size: null, raw: '' };
  const before = tokens.at(-2) ?? '';
  const pair = tokens.length > 1 ? readSize(`${before} ${last}`) : null;
  if (pair && pair !== size) {
    if (/^\d$/.test(before)) return { name: tokens.slice(0, -2).join(' '), size: null, raw: `${before} ${last}` };
    return { name: tokens.slice(0, -2).join(' '), size: pair, raw: `${before} ${last}` };
  }
  return { name: tokens.slice(0, -1).join(' '), size, raw: last };
}

/**
 * Dropping a header is the one time a line disappears, so it takes known column names. "Jo Lee,
 * not sure of size" stays a player the coach has to settle.
 */
function looksLikeHeader(cells) {
  const filled = cells.filter(Boolean);
  if (filled.length === 1) {
    const words = filled[0].split(/\s+/);
    return SIZE_ONLY_HEADER.test(filled[0]) || HEADER_WORD.test(filled[0])
      || (SIZE_HEADER.test(filled[0]) && words.every((word) => HEADER_WORD.test(word) || SIZE_HEADER.test(word)));
  }
  return filled.some((cell) => HEADER_WORD.test(cell))
    && (filled.some((cell) => SIZE_HEADER.test(cell)) || filled.every((cell) => HEADER_WORD.test(cell)));
}

/** "M 4", "4 x L" → a size and how many. */
function readTally(cells) {
  const parts = cells.filter(Boolean);
  const pair = parts.length === 1 ? parts[0].split(/[\s:]+/).filter((part) => !/^[x=\-–]$/i.test(part)) : parts;
  if (pair.length !== 2) return null;
  for (const [sizeText, countText] of [pair, [pair[1], pair[0]]]) {
    const size = readSize(sizeText);
    const count = countText.match(WHOLE_NUMBER);
    if (size && count) return { size, quantity: Number(count[1]) };
  }
  return null;
}

/**
 * @param {string} text - Pasted rows: spreadsheet columns (tabs), CSV, or "Name M" lines
 * @param {string[]} offered - Sizes the set comes in, e.g. ["S", "M", "L"]
 * @returns {{ kind: 'players' | 'totals', rows: Array<{ key: string, name: string, raw: string,
 *   size: string | null, quantity: number }> }}
 */
export function parseRoster(text, offered) {
  const lines = String(text ?? '').split(/\r\n?|\n/).filter((line) => line.replace(/["\s,;]/g, '')).slice(0, MAX_LINES);
  const separator = ['\t', ',', ';'].find((mark) => lines.some((line) => line.includes(mark))) ?? null;
  let table = lines.map((line) => splitLine(line, separator));

  let sizeColumn = -1;
  let quantityColumn = -1;
  const first = table[0] ?? [];
  const isHeader = first.length > 0 && !first.some(readSize) && looksLikeHeader(first);
  let otherFitHeader = false;
  if (isHeader) {
    const sizeColumns = first.flatMap((cell, index) => (SIZE_HEADER.test(cell) ? [index] : []));
    if (separator && sizeColumns.length === 1) {
      [sizeColumn] = sizeColumns;
      otherFitHeader = OTHER_FIT.test(first[sizeColumn]);
    }
    quantityColumn = first.findIndex((cell) => QTY_HEADER.test(cell));
    table = table.slice(1);
  }

  const offer = (size) => (size && offered.includes(size) ? size : null);
  const seen = new Map();
  const row = (cells, { name, raw, size, quantity = 1 }) => {
    const base = cells.join('|');
    const nth = (seen.get(base) ?? 0) + 1;
    seen.set(base, nth);
    return { key: `${base}#${nth}`, name: name.trim(), raw: raw.trim(), size: offer(size), quantity };
  };

  // "M 4 / L 6": totals per size, not players. Each size appears once and every line is a pair;
  // with repeated sizes the numbers are jersey numbers.
  const numberHeader = isHeader && quantityColumn < 0 && first.some((cell) => /#|\b(no|num|number|jersey)\b/i.test(cell));
  const tallies = table.map(readTally);
  if (table.length > 1 && !numberHeader && tallies.every(Boolean)
    && new Set(tallies.map(({ size }) => size)).size === tallies.length) {
    return {
      kind: 'totals',
      rows: tallies.map((tally, index) => row(table[index], { name: '', raw: tally.size, ...tally })),
    };
  }

  const rows = table.map((cells, index) => {
    const fallback = `Player ${index + 1}`;
    if (!separator) {
      const typed = readTypedLine(cells[0]);
      const flagged = OTHER_FIT.test(cells[0]);
      const number = /^\d+$/.test(typed.name) ? `Number ${typed.name}` : typed.name;
      return row(cells, flagged
        ? { name: cells[0], raw: '', size: null }
        : { ...typed, name: number || fallback });
    }

    const sizes = sizeColumn >= 0
      ? [{ cell: cells[sizeColumn] ?? '', size: readSize(cells[sizeColumn]) }]
      : cells.flatMap((cell, at) => (readSize(cell) ? [{ cell, size: readSize(cell), at }] : []));
    const distinct = new Set(sizes.map(({ size }) => size));
    const otherFit = otherFitHeader || cells.some((cell) => OTHER_FIT.test(cell));
    const nameCells = cells.filter((cell, at) => cell && at !== sizeColumn && at !== quantityColumn
      && !/^#?\d+$/.test(cell) && !readSize(cell));
    const number = cells.find((cell, at) => at !== sizeColumn && at !== quantityColumn && /^#?\d+$/.test(cell));
    let name = nameCells.slice(0, 2).join(' ');
    let raw = sizes.map(({ cell }) => cell).filter(Boolean).join(' / ');
    if (!raw && nameCells.length > 1) {
      // No readable size: show the last text cell as what we saw ("YL", "Youth L").
      raw = nameCells.at(-1);
      name = nameCells.slice(0, -1).slice(0, 2).join(' ');
    }
    const quantityText = quantityColumn >= 0 ? cells[quantityColumn] ?? '' : '';
    const quantity = /^\d{1,3}$/.test(quantityText) ? Number(quantityText) : 1;
    return row(cells, {
      name: name || (number ? `Number ${number.replace('#', '')}` : fallback),
      raw,
      size: distinct.size === 1 && !otherFit ? [...distinct][0] : null,
      quantity,
    });
  });
  return { kind: 'players', rows };
}

/** Add up sets per size. `picks` holds the sizes chosen by hand, by row key. */
export function countSizes(rows, picks, spares, offered) {
  const counts = Object.fromEntries(offered.map((size) => [size, 0]));
  let unresolved = 0;
  for (const { key, size, quantity } of rows) {
    const chosen = picks.get(key) || size;
    if (chosen && Object.hasOwn(counts, chosen)) counts[chosen] += quantity;
    else unresolved += 1;
  }
  for (const size of offered) counts[size] += spares[size] ?? 0;
  return { counts, unresolved };
}
