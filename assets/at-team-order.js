/**
 * Team order page (sections/at-team-order.liquid): one color, a few pieces, every size in a grid.
 * The grid is the order. The optional roster only fills it in. Names stay in the page: only
 * variant IDs and quantities are sent, and only the numbers are kept for the visit.
 */
import { formatMoney } from '@theme/money-formatting';
import { CartLinesUpdateEvent } from '@shopify/events';
import { postBulkCartItems } from '@theme/at-bulk-transport';
import { stockState, stockNoteHtml, stockSummary, stockLegendHtml, DEEP_STOCK_LABEL } from '@theme/at-bulk-display';
import { favoritesReady } from '@theme/at-favorite-colors';
import { parseRoster, countSizes } from '@theme/at-team-roster-core';

const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
const whole = (input) => Math.min(999, Math.max(0, Math.floor(Number(input.value)) || 0));

class AtTeamOrder extends HTMLElement {
  #controller = null;
  #adding = false;
  #roster = { kind: 'players', rows: [] };
  #picks = new Map();
  #cells = [];
  #order = { items: [], pieces: 0, problems: [] };

  connectedCallback() {
    this.#controller?.abort();
    this.#controller = new AbortController();
    const { signal } = this.#controller;
    const on = (target, type, handler) => target.addEventListener(type, handler, { signal });
    this.config = JSON.parse(this.querySelector('[data-config]').textContent);
    this.#cells = [...this.querySelectorAll('[data-cell]')].map((cell) => ({
      size: cell.dataset.cell,
      piece: cell.closest('[data-piece]').dataset.piece,
      input: cell.querySelector('input'),
      note: cell.querySelector('[data-note]'),
      cell,
    }));
    for (const { input } of this.#cells) on(input, 'input', () => this.#changed());
    for (const radio of this.#radios) on(radio, 'change', () => this.#recolor());
    on(this.#part('copy'), 'click', () => this.#copySizes());
    on(this.#part('add'), 'click', () => this.#submit());
    on(this.#part('roster-toggle'), 'click', () => this.#openRoster(this.#part('roster').hidden));
    on(this.#part('roster-cancel'), 'click', () => this.#openRoster(false));
    on(this.#part('roster-input'), 'input', () => this.#readRoster());
    on(this.#part('roster-fill'), 'click', () => this.#fill());
    on(this.#part('roster-unclear'), 'change', ({ target }) => {
      if (target.value) this.#picks.set(target.dataset.rowKey, target.value);
      else this.#picks.delete(target.dataset.rowKey);
      this.#rosterStatus();
    });
    this.#part('legend').innerHTML = stockLegendHtml();
    this.#restore();
    this.#update();
  }

  disconnectedCallback() {
    this.#controller?.abort();
  }

  get #radios() {
    return [...this.querySelectorAll('.at-team-order__swatch input')];
  }

  get #color() {
    return this.#radios.find((radio) => radio.checked)?.value ?? this.#radios[0]?.value;
  }

  #part(name) {
    return this.querySelector(`[data-${name}]`);
  }

  #money(cents) {
    return formatMoney(cents, this.config.moneyFormat, this.config.currency);
  }

  /* The color this piece comes in: its fixed one, the team color, or the backup if it isn't made in that. */
  #pieceColor(piece) {
    const { fixedColor, backupColor, variants } = this.config.pieces[piece];
    const color = fixedColor ?? this.#color;
    return backupColor && !variants.some((variant) => variant.color === color) ? backupColor : color;
  }

  #variant(piece, size) {
    const { variants } = this.config.pieces[piece];
    const color = this.#pieceColor(piece);
    return variants.find((variant) => variant.color === color && variant.size === size);
  }

  #changed() {
    this.#say('');
    this.#update();
    this.#save();
  }

  #recolor() {
    this.#changed();
    // Numbers already typed for a piece that just switched to its backup color: say so.
    const swapped = Object.entries(this.config.pieces).filter(([id, { fixedColor }]) => !fixedColor
      && this.#pieceColor(id) !== this.#color && this.#cells.some(({ piece, input }) => piece === id && whole(input)));
    this.#say(swapped.map(([id, { title }]) => `${title} isn't made in ${this.#color}, so yours will be ${this.#pieceColor(id).toLowerCase()}.`).join(' '));
  }

  #update() {
    const color = this.#color;
    this.#part('color-name').textContent = color;
    for (const photo of this.querySelectorAll('[data-photo]')) photo.hidden = photo.dataset.photo !== color;

    const items = new Map();
    const problems = [];
    const filled = new Set();
    let count = 0;
    let total = 0;
    let regular = 0;
    const rows = [];
    for (const element of this.querySelectorAll('[data-piece]')) {
      const id = element.dataset.piece;
      const piece = this.config.pieces[id];
      const cells = this.#cells.filter((cell) => cell.piece === id);
      const pieceColor = this.#pieceColor(id);
      const swapped = !piece.fixedColor && pieceColor !== color;
      const prices = cells.map(({ size }) => this.#variant(id, size)?.price).filter(Number.isFinite);
      const base = Math.min(...prices);
      let pieceCount = 0;
      let pieceTotal = 0;
      const stockBySize = [];
      const sizes = [];
      for (const { size, input, note, cell } of cells) {
        const variant = this.#variant(id, size);
        const quantity = whole(input);
        const stock = variant?.stock ?? Infinity;
        const sellable = Boolean(variant?.available);
        const wrong = quantity > (sellable ? stock : 0);
        const state = stockState({ available: sellable, quantity: variant?.stock, policy: stock === Infinity ? null : 'deny' });
        stockBySize.push(variant ? { size, state } : null);
        if (wrong) {
          const name = piece.fixedColor ? piece.title : `${pieceColor} ${piece.title.toLowerCase()}`;
          const inSize = piece.oneSize ? '' : ` in ${size}`;
          problems.push({
            input,
            text: !variant ? `${name} isn't made${inSize}`
              : sellable ? `${name} has only ${stock} left${inSize}` : `${name} is sold out${inSize}`,
          });
        }
        // A box with a number in it stays open, so the coach can clear it.
        input.disabled = !sellable && quantity === 0;
        input.setAttribute('aria-invalid', String(wrong));
        cell.classList.toggle('at-team-order__cell--wrong', wrong);
        cell.classList.toggle('at-team-order__cell--filled', quantity > 0);
        note.replaceChildren();
        if (sellable && variant.price !== base) note.append(this.#money(variant.price));
        if (sellable) note.insertAdjacentHTML('beforeend', stockNoteHtml(state));
        else note.insertAdjacentHTML('beforeend', `<span class="at-bulk-grid__availability at-bulk-grid__availability--out">${variant ? 'Sold out' : 'Not made'}</span>`);
        if (state.kind === 'deep') note.insertAdjacentHTML('beforeend', `<span class="visually-hidden">${DEEP_STOCK_LABEL}</span>`);
        if (!quantity) continue;
        filled.add(id);
        if (!sellable) continue;
        pieceCount += quantity;
        sizes.push(piece.oneSize ? String(quantity) : `${size} ${quantity}`);
        pieceTotal += quantity * variant.price;
        regular += quantity * Math.max(variant.price, variant.compareAt);
        items.set(variant.id, (items.get(variant.id) ?? 0) + quantity);
      }
      element.querySelector('[data-piece-color]').textContent = swapped ? `${pieceColor} (no ${color})` : pieceColor;
      element.querySelector('[data-piece-price]').textContent = Number.isFinite(base) ? `${this.#money(base)} each` : 'not available';
      const compareAt = cells.map(({ size }) => this.#variant(id, size)).find((variant) => variant?.price === base)?.compareAt ?? 0;
      const compare = element.querySelector('[data-piece-compare]');
      compare.hidden = !(compareAt > base);
      compare.textContent = compare.hidden ? '' : this.#money(compareAt);
      const { text: stockText, allDeep } = stockSummary(stockBySize);
      element.querySelector('[data-piece-stock]').textContent = !allDeep ? '' : piece.oneSize ? DEEP_STOCK_LABEL : stockText;
      this.#follow(element, piece, pieceColor);
      element.querySelector('[data-piece-total]').textContent = pieceCount ? `${pieceCount} for ${this.#money(pieceTotal)}` : '';
      // Product page links open on the team color.
      const first = cells.map(({ size }) => this.#variant(id, size)).find(Boolean);
      if (first && !piece.fixedColor) {
        for (const link of this.querySelectorAll(`[data-product-link="${element.dataset.product}"]`)) {
          link.search = `?variant=${first.id}`;
        }
      }
      if (pieceCount) rows.push({ title: piece.title, color: pieceColor, productId: piece.productId, oneSize: piece.oneSize, sizes, count: pieceCount, total: pieceTotal });
      count += pieceCount;
      total += pieceTotal;
    }
    this.#order = { items: [...items].map(([id, quantity]) => ({ id, quantity })), count, problems };
    this.#part('count').textContent = plural(count, 'piece');
    this.#part('total').textContent = this.#money(total);
    const savings = regular - total;
    this.#part('regular').hidden = savings <= 0;
    this.#part('regular').textContent = savings > 0 ? this.#money(regular) : '';
    this.#part('savings').hidden = savings <= 0;
    this.#part('savings').textContent = savings > 0 ? this.config.savings.replace('[amount]', () => this.#money(savings)) : '';
    const shipping = this.querySelector('[data-at-bulk-shipping]');
    if (shipping) shipping.dataset.pendingSubtotal = String(total);
    this.#label();

    // One piece filled in: offer its sizes for the others.
    const copy = this.#part('copy');
    const sized = Object.keys(this.config.pieces).filter((id) => !this.config.pieces[id].oneSize);
    const [only, another] = sized.filter((id) => filled.has(id));
    copy.hidden = !only || Boolean(another) || sized.length < 2;
    if (!copy.hidden) {
      copy.dataset.from = only;
      copy.textContent = 'Use the same sizes for the other pieces';
    }

    // For the logo section below the form (at-team-logo.js). Never holds names.
    this.order = { rows, count, total };
    this.dispatchEvent(new CustomEvent('at-team-order:change', { bubbles: true }));
  }

  /* The heart and the photos always mean the color on show. */
  #follow(element, { productId, productUrl, colors }, colorName) {
    const colorId = colors[colorName];
    const favorite = element.querySelector('[data-favorite]');
    if (favoritesReady && favorite.dataset.colorId !== colorId) {
      Object.assign(favorite.dataset, { colorId, colorName });
      favorite.refresh();
    }
    const photos = element.querySelector('[data-photos]');
    const shown = photos.querySelector('[data-photo]:not([hidden]) img') ?? photos.querySelector('img');
    photos.dataset.atBundlePhotos = JSON.stringify([{ productId, productUrl, colorId, colorName, fallback: shown?.src ?? '' }]);
  }

  #label() {
    this.#part('add-label').textContent = this.#adding ? 'Adding to cart'
      : this.#order.count ? `Add ${plural(this.#order.count, 'piece')} to cart` : 'Add to cart';
  }

  #say(text, isError = false) {
    const message = this.#part('message');
    message.textContent = text;
    message.classList.toggle('at-team-order__error', isError);
  }

  #copySizes() {
    const { from } = this.#part('copy').dataset;
    const source = this.#cells.filter(({ piece }) => piece === from);
    const others = this.#cells.filter(({ piece }) => piece !== from && !this.config.pieces[piece].oneSize);
    for (const { size, input } of others) input.value = source.find((cell) => cell.size === size).input.value;
    const last = others[0].input;
    this.#changed();
    const oneSize = Object.values(this.config.pieces).filter((piece) => piece.oneSize).map(({ title }) => title);
    this.#say(`Sizes copied.${oneSize.length ? ` ${oneSize.join(' and ')}: one size, so enter that number too.` : ''}`);
    last.focus();
  }

  /* The numbers and color last for the visit, so looking at a product doesn't lose them. */
  get #key() {
    return `at-team-order:${window.location.pathname}`;
  }

  #save() {
    const quantities = Object.fromEntries(this.#cells.filter(({ input }) => whole(input))
      .map(({ piece, size, input }) => [`${piece}|${size}`, whole(input)]));
    try {
      sessionStorage.setItem(this.#key, JSON.stringify({ color: this.#color, quantities }));
    } catch { /* Storage is off: the page still works. */ }
  }

  #restore() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(this.#key));
      if (!saved) return;
      const radio = this.#radios.find(({ value }) => value === saved.color);
      if (radio) radio.checked = true;
      for (const { piece, size, input } of this.#cells) input.value = saved.quantities[`${piece}|${size}`] ?? '';
    } catch { /* Nothing usable was saved. */ }
  }

  #openRoster(open) {
    this.#part('roster').hidden = !open;
    this.#part('roster-toggle').setAttribute('aria-expanded', String(open));
    this.#part('roster-error').textContent = '';
    (open ? this.#part('roster-input') : this.#part('roster-toggle')).focus();
  }

  #readRoster() {
    this.#roster = parseRoster(this.#part('roster-input').value, this.config.sizes);
    const unclear = this.#roster.rows.filter(({ size }) => !size);
    const keys = new Set(unclear.map(({ key }) => key));
    for (const key of this.#picks.keys()) if (!keys.has(key)) this.#picks.delete(key);
    const list = this.#part('roster-unclear');
    list.hidden = !unclear.length;
    list.replaceChildren(...unclear.map((row, index) => {
      const item = document.createElement('li');
      const label = document.createElement('label');
      const note = document.createElement('small');
      const select = document.createElement('select');
      select.id = `${this.id}-pick-${index}`;
      select.dataset.rowKey = row.key;
      for (const size of ['', ...this.config.sizes]) select.add(new Option(size || 'Pick a size', size));
      select.value = this.#picks.get(row.key) ?? '';
      label.htmlFor = select.id;
      label.textContent = row.name;
      note.textContent = row.raw ? `Your list says "${row.raw}"` : 'No size found';
      label.append(note);
      item.append(label, select);
      return item;
    }));
    this.#rosterStatus();
  }

  #rosterStatus() {
    const { kind, rows } = this.#roster;
    const { unresolved } = countSizes(rows, this.#picks, {}, this.config.sizes);
    this.#part('roster-error').textContent = '';
    this.#part('roster-status').textContent = !rows.length ? ''
      : kind === 'totals' ? 'We read your list as totals for each size.'
      : unresolved ? `${rows.length - unresolved} of ${plural(rows.length, 'player')} matched. Pick a size for the rest.`
      : `${plural(rows.length, 'player')} found, all with a size.`;
  }

  #fill() {
    const error = this.#part('roster-error');
    const { kind, rows } = this.#roster;
    const { counts, unresolved } = countSizes(rows, this.#picks, {}, this.config.sizes);
    const each = new Map([...this.querySelectorAll('[data-each]')]
      .map((input) => [input.dataset.each, Math.min(9, whole(input))]));
    if (!rows.length) {
      error.textContent = 'Paste your list first.';
      this.#part('roster-input').focus();
      return;
    }
    if (unresolved) {
      error.textContent = `Pick a size for ${plural(unresolved, 'player')} first.`;
      [...this.#part('roster-unclear').querySelectorAll('select')].find(({ value }) => !value)?.focus();
      return;
    }
    if (![...each.values()].some(Boolean)) {
      error.textContent = 'Choose at least one piece for each player.';
      this.querySelector('[data-each]').focus();
      return;
    }
    const everyone = Object.values(counts).reduce((sum, count) => sum + count, 0);
    for (const { piece, size, input } of this.#cells) {
      const needed = this.config.pieces[piece].oneSize ? everyone : counts[size];
      input.value = needed * (each.get(piece) ?? 0) || '';
    }
    this.#openRoster(false);
    this.#changed();
    const players = rows.reduce((sum, { quantity }) => sum + quantity, 0);
    const done = kind === 'totals' ? 'Sizes filled in.' : `Sizes filled in for ${plural(players, 'player')}.`;
    if (this.#order.problems.length) this.#say(`${done} ${this.#problemText()}`, true);
    else this.#say(`${done} Change any box you like.`);
  }

  #problemText() {
    return `${this.#order.problems.map(({ text }) => `${text}.`).join(' ')} Change or clear ${this.#order.problems.length === 1 ? 'that box' : 'those boxes'}.`;
  }

  async #submit() {
    if (this.#adding) return;
    const { items, count, problems } = this.#order;
    if (problems.length) {
      this.#say(this.#problemText(), true);
      problems[0].input.focus();
      return;
    }
    if (!count) {
      this.#say('Enter how many you need in at least one size.', true);
      this.#cells.find(({ input }) => !input.disabled)?.input.focus();
      return;
    }

    const button = this.#part('add');
    this.#adding = true;
    this.#say('');
    this.#label();
    button.setAttribute('aria-busy', 'true');
    for (const { input } of this.#cells) input.readOnly = true;
    const cartEvent = CartLinesUpdateEvent.createPromise();
    cartEvent.promise.catch(() => {});
    button.dispatchEvent(new CartLinesUpdateEvent({
      action: 'add',
      context: 'product',
      lines: items.map(({ id, quantity }) => ({ merchandiseId: id, quantity })),
      promise: cartEvent.promise,
    }));
    let failure = null;
    try {
      const sectionIds = [...document.querySelectorAll('cart-items-component')]
        .map((element) => element.dataset.sectionId).filter(Boolean);
      const result = await postBulkCartItems(items, { sectionIds });
      if (!result.ok) throw result.error;
      const cartCount = (Number(document.querySelector('cart-icon')?.currentCartCount) || 0) + count;
      cartEvent.resolve({
        cart: CartLinesUpdateEvent.createCartFromAjaxResponse({
          token: '',
          item_count: cartCount,
          total_price: 0,
          currency: window.Shopify?.currency?.active || this.config.currency,
          items: result.items,
          discount_codes: [],
        }),
        detail: { source: 'at-team-order', sourceId: this.id, itemCount: cartCount, sections: result.sections },
      });
    } catch (error) {
      cartEvent.reject(error);
      failure = typeof error?.description === 'string'
        ? error.description : 'We couldn\'t add your order. Please try again.';
    }
    this.#adding = false;
    button.removeAttribute('aria-busy');
    for (const { input } of this.#cells) {
      input.readOnly = false;
      if (!failure) input.value = '';
    }
    this.#changed();
    this.#say(failure ?? `${plural(count, 'piece')} added to your cart.`, Boolean(failure));
  }
}

if (!customElements.get('at-team-order')) customElements.define('at-team-order', AtTeamOrder);
