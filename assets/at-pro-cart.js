/**
 * <at-pro-cart>: "Save about $X on this order with Pro" for signed-in Members (snippets/at-pro-cart.liquid).
 *
 * Asks Wagner's signed app proxy route what the cart's lines would save at Pro prices and renders what
 * comes back. The theme never computes a tier price.
 *
 *   GET /apps/wagner/pro-cart?lines=<variant id>:<quantity>:<unit cents>,…
 *   → { "currency": "USD", "tier": "member", "eligible": true, "save": "88.50", "fee": "79.00",
 *       "unpriced": 1, "lines": [{ "variant_id", "quantity", "save" }] }
 *
 * Anything else (route off, signed out, not a Member, error, timeout, saving below the minimum) leaves
 * the element empty, which CSS hides. The cart morphs this element in place (data-skip-subtree-update),
 * so it asks again only when its lines or Pro-in-cart state change.
 */

const TIMEOUT_MS = 8000;
const MONEY = /^\d{1,7}\.\d{2}$/;
/** One answer per cart, shared across the drawer and page instances and morphs. */
const answers = new Map();

class AtProCart extends HTMLElement {
  static observedAttributes = ['data-lines', 'data-pro-in-cart'];

  connectedCallback() {
    this.#update();
  }

  attributeChangedCallback(_name, oldValue, newValue) {
    if (this.isConnected && oldValue !== null && oldValue !== newValue) this.#update();
  }

  get #strings() {
    try {
      const strings = JSON.parse(this.dataset.strings || '{}');
      // Shopify escapes translations. Decode them after parsing the attribute JSON.
      const decoder = document.createElement('textarea');
      for (const [key, value] of Object.entries(strings)) {
        if (typeof value !== 'string') continue;
        decoder.innerHTML = value;
        strings[key] = decoder.value;
      }
      return strings;
    } catch {
      return {};
    }
  }

  async #update() {
    const lines = this.dataset.lines || '';
    if (!lines) return this.#clear();
    const key = lines;
    this.pending = key;
    let answer = answers.get(key);
    if (!answer) {
      answer = this.#fetch(lines);
      answers.set(key, answer);
    }
    const data = await answer;
    if (this.pending !== key) return; // the cart changed while waiting
    if (!data) {
      answers.delete(key); // try again on the next cart change
      return this.#clear();
    }
    this.#render(data);
  }

  async #fetch(lines) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const url = `${this.dataset.endpoint}?${new URLSearchParams({ lines })}`;
      const response = await fetch(url, {
        headers: { Accept: 'application/json' },
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller.signal,
      });
      const type = response.headers.get('content-type') || '';
      if (!response.ok || !type.includes('application/json')) return null;
      return await response.json();
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  #clear() {
    this.replaceChildren();
  }

  /** @param {any} data */
  #render(data) {
    const currency = this.dataset.currency;
    if (!data || data.currency !== currency || data.tier !== 'member' || data.eligible !== true) return this.#clear();
    if (typeof data.save !== 'string' || !MONEY.test(data.save)) return this.#clear();
    const saveCents = Math.round(Number(data.save) * 100);
    if (saveCents < (Number(this.dataset.minSave) || 0)) return this.#clear();

    const s = this.#strings;
    const money = new Intl.NumberFormat(this.dataset.locale || undefined, { style: 'currency', currency });
    const amount = money.format(saveCents / 100);
    const fee = Number(this.dataset.fee) || 0;
    const inCart = this.dataset.proInCart === 'true';
    const add = this.dataset.action === 'add';

    const card = document.createElement('div');
    card.className = 'at-procart__card';

    const seal = document.createElement('span');
    seal.className = 'at-procart__seal';
    seal.setAttribute('aria-hidden', 'true');
    seal.textContent = 'PRO';

    const body = document.createElement('div');
    body.className = 'at-procart__body';

    const title = document.createElement('p');
    title.className = 'at-procart__title';
    const template = (inCart ? s.inCartTitle : s.title) || 'Save about [amount] on this order with Pro';
    const [before, after = ''] = template.split('[amount]');
    const strong = document.createElement('strong');
    strong.textContent = amount;
    title.append(before, strong, after);
    body.append(title);

    if (!inCart && fee > 0 && saveCents >= fee && s.paysForItself) {
      const pays = document.createElement('p');
      pays.className = 'at-procart__pays';
      pays.textContent = s.paysForItself;
      body.append(pays);
    }

    const note = document.createElement('p');
    note.className = 'at-procart__note';
    note.textContent = (inCart ? s.inCartNote : add ? s.noteAdd : s.note) || '';
    if (note.textContent) body.append(note);

    if (!inCart) body.append(add ? this.#addForm(s) : this.#learnLink(s));

    card.append(seal, body);
    this.replaceChildren(card);
  }

  #learnLink(s) {
    const link = document.createElement('a');
    link.className = 'at-procart__link';
    link.href = this.dataset.proUrl || '/';
    link.textContent = s.learn || 'See what Pro includes';
    return link;
  }

  #addForm(s) {
    const form = document.createElement('form');
    form.className = 'at-procart__form';
    form.method = 'post';
    form.action = '/cart/add';
    for (const [name, value] of [['id', this.dataset.proVariant || ''], ['quantity', '1'], ['return_to', '/cart']]) {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = name;
      input.value = value;
      form.append(input);
    }
    const button = document.createElement('button');
    button.type = 'submit';
    button.className = 'at-procart__add';
    button.textContent = s.add || 'Add Pro to this order';
    form.append(button);
    return form;
  }
}

if (!customElements.get('at-pro-cart')) customElements.define('at-pro-cart', AtProCart);
