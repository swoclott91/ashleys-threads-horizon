/**
 * Pro hold: Pro prices while Pro is in a signed-in Member's or guest's cart.
 *
 * Wagner (`POST /apps/wagner/pro-hold`, docs/MEMBER_CONTRACT.md §7) moves the Member's company
 * location to the Pro market while Pro is in the cart. Shopify reprices an open cart on its next
 * write, so after each change this writes the hidden cart attribute `_pro_hold` (the hold's end,
 * or blank) and re-renders the cart sections. Checkout then charges Pro prices plus the Pro fee.
 *
 * Runs on page load and after every cart lines update:
 * - Member or guest, no hold, Pro in the cart → start a hold. Wagner makes a guest a Pro account for
 *   the hold (a Member when it ends). A guest's cart doesn't reprice in place on becoming a B2B buyer
 *   (tested December 17, 2026), so after a guest's hold starts the page reloads once.
 * - Hold on, Pro no longer in the cart → release it.
 * - Cart attribute out of step with the hold (set on another device, expired, converted) → fix it.
 *
 * Wagner trusts this script only for timing: holds are limited per account, expire on their own,
 * and a paid order without Pro releases the hold. A declined start (limit, no Wagner account)
 * isn't retried for 10 minutes. When Wagner declines because the account has used its holds
 * (`status: "limit"`), the hidden cart attribute `_pro_hold_status` is set to `limit` while Pro stays
 * in the cart, so the cart card (snippets/at-pro-cart.liquid) can say why prices didn't change.
 */
import { StandardEvents } from '@shopify/events';
import { sectionRenderer } from '@theme/section-renderer';

const ATTRIBUTE = '_pro_hold';
const STATUS_ATTRIBUTE = '_pro_hold_status';
const DECLINED_KEY = 'at-pro-hold-declined';
const DECLINED_MS = 10 * 60 * 1000;
const TIMEOUT_MS = 15000;

class AtProHold extends HTMLElement {
  #busy = false;
  #again = false;

  connectedCallback() {
    this.held = this.dataset.held === 'true';
    this.expiresAt = this.dataset.expiresAt || '';
    document.addEventListener(StandardEvents.cartLinesUpdate, this.#onCartLinesUpdate);
    this.sync();
  }

  disconnectedCallback() {
    document.removeEventListener(StandardEvents.cartLinesUpdate, this.#onCartLinesUpdate);
  }

  /** @param {Event & {promise?: Promise<unknown>}} event */
  #onCartLinesUpdate = (event) => {
    const after = event.promise ?? Promise.resolve();
    after.then(() => this.sync()).catch(() => {});
  };

  get proProductId() {
    return Number(this.dataset.proProduct);
  }

  async sync() {
    if (this.#busy) {
      this.#again = true;
      return;
    }
    this.#busy = true;
    try {
      do {
        this.#again = false;
        await this.#syncOnce();
      } while (this.#again);
    } catch (error) {
      console.warn('[at-pro-hold]', error);
    } finally {
      this.#busy = false;
    }
  }

  async #syncOnce() {
    const cart = await fetch(`${window.Shopify?.routes?.root ?? '/'}cart.js`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    }).then((r) => (r.ok ? r.json() : null));
    if (!cart) return;

    const proInCart = (cart.items || []).some((item) => item.product_id === this.proProductId);
    const attribute = (cart.attributes && cart.attributes[ATTRIBUTE]) || '';
    const statusAttribute = (cart.attributes && cart.attributes[STATUS_ATTRIBUTE]) || '';
    let status = statusAttribute;
    let changed = false;
    let reload = false;

    if (!this.held && proInCart && !this.#recentlyDeclined()) {
      const answer = await this.#call('start');
      if (answer?.held) {
        this.held = true;
        this.expiresAt = answer.expires_at || '';
        changed = true;
        reload = this.dataset.tier === 'guest';
      } else if (answer) {
        this.#decline();
        status = answer.status === 'limit' ? 'limit' : '';
      }
    } else if (this.held && !proInCart) {
      const answer = await this.#call('release');
      if (answer && !answer.held) {
        this.held = false;
        this.expiresAt = '';
        changed = true;
      }
    }

    if (this.held || !proInCart) status = '';
    const wanted = this.held ? this.expiresAt || 'on' : '';
    if (wanted !== attribute || status !== statusAttribute) {
      await this.#writeAttributes({ [ATTRIBUTE]: wanted, [STATUS_ATTRIBUTE]: status });
      changed = true;
    }
    if (reload) {
      window.location.reload();
      return;
    }
    if (changed) await this.#renderCart();
  }

  /** @param {'start' | 'release'} action */
  async #call(action) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(this.dataset.endpoint || '/apps/wagner/pro-hold', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ action }),
        credentials: 'same-origin',
        signal: controller.signal,
      });
      if (!response.ok) {
        // 403/404: no Wagner account or the hold is off; don't keep asking.
        if (action === 'start' && (response.status === 403 || response.status === 404)) this.#decline();
        return null;
      }
      return await response.json();
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  /** @param {Record<string, string>} attributes */
  async #writeAttributes(attributes) {
    await fetch(`${window.Shopify?.routes?.root ?? '/'}cart/update.js`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ attributes }),
    });
  }

  async #renderCart() {
    const sections = document.querySelectorAll('cart-items-component[data-section-id]');
    await Promise.all(
      Array.from(sections, (element) =>
        sectionRenderer
          .renderSection(/** @type {HTMLElement} */ (element).dataset.sectionId, {
            cache: false,
            mode: /** @type {HTMLElement} */ (element).dataset.drawer !== undefined ? 'hydration' : 'full',
          })
          .catch(() => {})
      )
    );
  }

  #recentlyDeclined() {
    try {
      const at = Number(sessionStorage.getItem(DECLINED_KEY) || 0);
      return Date.now() - at < DECLINED_MS;
    } catch {
      return false;
    }
  }

  #decline() {
    try {
      sessionStorage.setItem(DECLINED_KEY, String(Date.now()));
    } catch {
      /* private mode: retried on the next cart change */
    }
  }
}

if (!customElements.get('at-pro-hold')) customElements.define('at-pro-hold', AtProHold);
