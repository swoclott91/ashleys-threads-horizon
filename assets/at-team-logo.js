import { formatMoney } from '@theme/money-formatting';

/**
 * Logo section under the team order form (sections/at-team-logo.liquid).
 * Reads the sizes from <at-team-order> on the same page to say how many transfers to order, and to
 * put the order and an estimate in the embroidery request. Roster names are never read or sent.
 */
class TeamLogo extends HTMLElement {
  #controller;

  connectedCallback() {
    this.config = JSON.parse(this.querySelector('[data-config]').textContent);
    this.#controller = new AbortController();
    const { signal } = this.#controller;
    document.addEventListener('at-team-order:change', () => this.#update(), { signal });
    this.querySelector('[data-to-sizes]')?.addEventListener('click', (event) => {
      event.preventDefault();
      const input = document.querySelector('at-team-order [data-cell] input:not(:disabled)');
      input?.scrollIntoView({ block: 'center' });
      input?.focus({ preventScroll: true });
    }, { signal });
    this.querySelector('[data-result]')?.focus();
    this.#update();
  }

  disconnectedCallback() {
    this.#controller?.abort();
  }

  #money(cents) {
    return formatMoney(cents, this.config.moneyFormat, this.config.currency);
  }

  /* Price for this many of one style. Tiers are [first quantity, cents], lowest first. */
  #tier(quantity) {
    return this.config.tiers.findLast(([from]) => quantity >= from);
  }

  #update() {
    const { rows = [], count = 0, total = 0 } = document.querySelector('at-team-order')?.order ?? {};
    const caps = rows.filter((row) => row.oneSize).reduce((sum, row) => sum + row.count, 0);
    const shirts = count - caps;
    const need = this.querySelector('[data-need]');
    need.hidden = !count;
    const parts = [shirts && `${shirts} for left chests`, caps && `${caps} for caps`].filter(Boolean);
    need.textContent = count ? `For your order: ${parts.join(' and ')}, plus one or two to test.` : '';

    const field = this.querySelector('[data-order-field]');
    if (!field) return;
    // Colors of one style count together toward its price break; different styles don't.
    const styles = new Map();
    for (const { productId, count: pieces } of rows) styles.set(productId, (styles.get(productId) ?? 0) + pieces);
    const reached = new Set();
    let stitching = 0;
    for (const quantity of styles.values()) {
      const [from, cents] = this.#tier(quantity);
      reached.add(from);
      stitching += quantity * cents;
    }
    for (const tier of this.querySelectorAll('[data-tier]')) tier.classList.toggle('is-reached', reached.has(Number(tier.dataset.tier)));

    const lines = rows.map(({ title, color, sizes, oneSize, count: pieces }) =>
      `${title.toLowerCase().startsWith(color.toLowerCase()) ? title : `${title}, ${color}`}: ${oneSize || sizes.length === 1 ? sizes[0] : `${sizes.join(', ')} (${pieces})`}`);
    const estimate = `About ${this.#money(total + stitching)}`;
    const breakdown = `${this.#money(total)} for ${count} ${count === 1 ? 'piece' : 'pieces'} and ${this.#money(stitching)} for stitching. Shipping, tax and logo setup are extra.`;
    this.querySelector('[data-empty]').hidden = count > 0;
    this.querySelector('[data-filled]').hidden = !count;
    this.querySelector('[data-lines]').replaceChildren(...lines.map((line) => Object.assign(document.createElement('li'), { textContent: line })));
    this.querySelector('[data-estimate]').textContent = count ? estimate : '';
    this.querySelector('[data-breakdown]').textContent = count ? breakdown : '';
    field.value = count ? [...lines, `${estimate}: ${breakdown}`].join('\n') : 'No sizes filled in.';
  }
}

if (!customElements.get('at-team-logo')) customElements.define('at-team-logo', TeamLogo);
