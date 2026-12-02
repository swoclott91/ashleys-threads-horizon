/**
 * Shared display rules for the bulk quantity grids, so both read the same way:
 *   - assets/at-bulk-grid.js            (one product, "Add multiple colors & sizes")
 *   - assets/at-multi-style-quantities.js (several styles, bulk order page)
 *
 * Weighting the grids follow:
 *   - Price: the usual price per size column sits in the header; a cell repeats a price only
 *     when that colour costs something different.
 *   - Stock: deep stock (1000+) is reassurance for resellers who reorder, so it stays visible
 *     but quiet (a green dot, explained once by a legend). Low and out keep words and colour so
 *     they read as warnings.
 *
 * Pure functions only; callers pass plain values and escape their own surrounding markup.
 */

export const DEEP_STOCK_THRESHOLD = 1000;
export const DEEP_STOCK_LABEL = '1000+ in stock';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * @typedef {{ kind: 'deep' | 'untracked' | 'low' | 'out', count?: number }} StockState
 */

/**
 * @param {{ available: boolean, quantity?: number | null, policy?: string | null }} variant
 * @returns {StockState}
 */
export function stockState({ available, quantity, policy }) {
  if (!available) return { kind: 'out' };
  if (policy !== 'deny' || quantity === null || quantity === undefined) return { kind: 'untracked' };
  if (quantity <= 0) return { kind: 'out' };
  if (quantity < DEEP_STOCK_THRESHOLD) return { kind: 'low', count: quantity };
  return { kind: 'deep' };
}

/** Short text: "1000+", "In stock", "Out", "757 left". */
export function stockShort(state) {
  if (state.kind === 'deep') return '1000+';
  if (state.kind === 'untracked') return 'In stock';
  if (state.kind === 'out') return 'Out';
  return `${state.count} left`;
}

/** Wording for a quantity input's accessible label. */
export function stockAriaLabel(state) {
  if (state.kind === 'deep') return DEEP_STOCK_LABEL;
  if (state.kind === 'untracked') return 'in stock';
  if (state.kind === 'out') return 'out of stock';
  return `${state.count} left`;
}

/**
 * Stock note markup.
 * @param {StockState} state
 * @param {'cell' | 'row'} [layout] cell: desktop table (deep stock is a dot, no height);
 *   row: phone size row (deep stock is short green text).
 */
export function stockNoteHtml(state, layout = 'cell') {
  if (state.kind === 'deep' || state.kind === 'untracked') {
    if (layout === 'row') {
      return `<span class="at-bulk-grid__availability at-bulk-grid__availability--in-stock">${escapeHtml(stockShort(state))}</span>`;
    }
    const title = state.kind === 'deep' ? DEEP_STOCK_LABEL : 'In stock';
    return `<span class="at-bulk-grid__stock-dot" title="${escapeHtml(title)}" aria-hidden="true"></span>`;
  }
  const modifier = state.kind === 'out' ? 'out' : 'low';
  return `<span class="at-bulk-grid__availability at-bulk-grid__availability--${modifier}">${escapeHtml(stockShort(state))}</span>`;
}

/** Legend that explains the deep-stock dot, once per grid. */
export function stockLegendHtml() {
  return `<p class="at-bulk-grid__legend"><span class="at-bulk-grid__stock-dot" aria-hidden="true"></span>${escapeHtml(DEEP_STOCK_LABEL)}</p>`;
}

/**
 * The usual price for a size column: the most common price + compare-at pair among its cells.
 * @param {Array<{ price: number, compareAt?: number | null }>} prices
 * @returns {{ price: number, compareAt: number } | null}
 */
export function usualPrice(prices) {
  const counts = new Map();
  for (const { price, compareAt } of prices) {
    const key = `${price}:${compareAt || 0}`;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  let best = null;
  let bestCount = 0;
  counts.forEach((count, key) => {
    if (count > bestCount) {
      best = key;
      bestCount = count;
    }
  });
  if (!best) return null;
  const [price, compareAt] = best.split(':').map(Number);
  return { price, compareAt };
}

/**
 * One line of stock for a colour: "1000+ in every size", or runs such as
 * "1000+ S–2XL · 757 left 3XL · Out 5XL". Consecutive sizes with the same state merge.
 * @param {Array<{ size: string, state: StockState } | null>} entries one per size column, null when not offered
 * @returns {{ text: string, allDeep: boolean }}
 */
export function stockSummary(entries) {
  const runs = [];
  let missingSize = false;
  for (const entry of entries) {
    if (!entry) {
      missingSize = true;
      continue;
    }
    const label = stockShort(entry.state);
    const deep = entry.state.kind === 'deep' || entry.state.kind === 'untracked';
    const last = runs[runs.length - 1];
    if (last && last.label === label) last.to = entry.size;
    else runs.push({ label, from: entry.size, to: entry.size, deep });
  }
  if (!runs.length) return { text: '', allDeep: false };
  // "Every size" only when the colour comes in every size; otherwise name the range it has.
  if (runs.length === 1 && !missingSize) {
    const only = runs[0];
    return { text: only.label === 'Out' ? 'Out of stock' : `${only.label} in every size`, allDeep: only.deep };
  }
  return {
    text: runs.map(({ label, from, to }) => `${label} ${from === to ? from : `${from}–${to}`}`).join(' · '),
    allDeep: runs.every(({ deep }) => deep),
  };
}

/**
 * Split a catalog title into style number and short name, the same rule as the product cards'
 * Style info block: titles lead with the style number ("5000 Heavy Cotton T-Shirt"), so the first
 * word is the style number when it contains a digit. A leading vendor name is removed first.
 * @returns {{ style: string, name: string }}
 */
export function splitStyleTitle(title, vendor = '') {
  let rest = String(title ?? '').trim();
  if (vendor && rest.toLowerCase().startsWith(String(vendor).toLowerCase() + ' ')) {
    rest = rest.slice(String(vendor).length).trim();
  }
  const [first = '', ...others] = rest.split(/\s+/);
  if (/\d/.test(first) && others.length) return { style: first, name: others.join(' ') };
  return { style: '', name: rest };
}
