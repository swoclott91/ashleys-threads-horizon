import { formatMoney } from '@theme/money-formatting';

const UPLOAD_URL = '/apps/wagner/artwork';
const UPLOAD_TYPES = ['png', 'jpg', 'jpeg', 'pdf', 'svg', 'ai', 'eps', 'dst'];
const UPLOAD_MAX = 10 * 1024 * 1024;

/**
 * Logo section under the team order form (sections/at-team-logo.liquid).
 * Reads the sizes from <at-team-order> on the same page to say how many transfers to order, and to
 * put the order and an estimate in the embroidery request. Roster names are never read or sent.
 *
 * Logo upload: Wagner gives a signed link, the browser sends the file straight to private storage,
 * and the request message carries a link only staff can open. A failed upload never blocks the request.
 */
class TeamLogo extends HTMLElement {
  #controller;
  #uploading = null;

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
    this.querySelector('[data-upload] input[type="file"]')?.addEventListener('change', (event) => {
      this.#upload(event.target.files[0]);
    }, { signal });
    this.querySelector('[data-upload-remove]')?.addEventListener('click', () => {
      const input = this.querySelector('[data-upload] input[type="file"]');
      input.value = '';
      this.#upload();
      input.focus();
    }, { signal });
    // Captured first, so nothing else sends the form while the logo is still on its way.
    this.addEventListener('submit', (event) => this.#submit(event), { signal, capture: true });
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

  async #submit(event) {
    if (!this.#uploading) return;
    event.preventDefault();
    event.stopPropagation();
    const button = this.querySelector('button[type="submit"]');
    if (button.getAttribute('aria-busy') === 'true') return;
    button.setAttribute('aria-busy', 'true');
    while (this.#uploading) await this.#uploading;
    button.removeAttribute('aria-busy');
    event.target.requestSubmit(button);
  }

  /* Starts as soon as a file is picked. A newer pick replaces an older one still on its way. */
  #upload(file) {
    const field = this.querySelector('[data-upload-field]');
    const remove = this.querySelector('[data-upload-remove]');
    const say = (text) => { this.querySelector('[data-upload-status]').textContent = text; };
    this.#uploading = null;
    field.value = '';
    remove.hidden = !file;
    say('');
    if (!file) return;

    const type = file.name.split('.').pop().toLowerCase();
    if (!UPLOAD_TYPES.includes(type) || !file.size) {
      say("We can't take that file. Try PNG, JPG, PDF, SVG, AI, EPS or DST.");
      return;
    }
    if (file.size > UPLOAD_MAX) {
      say('That file is over 10 MB. Paste a link to it in the notes instead.');
      return;
    }
    say('Uploading…');
    const upload = this.#send(file).then(({ name, link }) => {
      if (this.#uploading !== upload) return;
      field.value = `${name} ${link}`;
      say('Attached.');
    }, () => {
      if (this.#uploading !== upload) return;
      field.value = `${file.name} did not upload. Ask for it.`;
      say("That didn't upload. Try again, or send your request and we'll ask for the file.");
    }).finally(() => {
      if (this.#uploading === upload) this.#uploading = null;
    });
    this.#uploading = upload;
  }

  async #send(file) {
    const answer = await fetch(UPLOAD_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: file.name, size: file.size }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!answer.ok) throw new Error(`Upload link: ${answer.status}`);
    const { upload_url: url, headers, name, link } = await answer.json();
    // A plain blob, so the browser doesn't add the file's own type to the signed one.
    const sent = await fetch(url, { method: 'PUT', headers, body: file.slice(), signal: AbortSignal.timeout(120_000) });
    if (!sent.ok) throw new Error(`Upload: ${sent.status}`);
    return { name, link };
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
