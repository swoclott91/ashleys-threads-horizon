import { QuantitySelectorUpdateEvent, ThemeEvents } from '@theme/events';
import { StandardEvents } from '@shopify/events';
import { formatMoney } from '@theme/money-formatting';
import { isClickedOutside } from '@theme/utilities';

const TRUCK_ICON_MOUNT = '<span data-at-dp-mount="truck"></span>';

const INFO_ICON_SVG =
  '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><circle cx="9" cy="9" r="7.25" stroke="currentColor" stroke-width="1.5"/><path d="M9 8.25V13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="9" cy="5.25" r="0.75" fill="currentColor"/></svg>';

/**
 * @param {string} str
 * @param {Record<string, string>} vars
 */
function applyLiquidPlaceholders(str, vars) {
  if (!str) return '';
  let out = str;
  for (const [key, val] of Object.entries(vars)) {
    const needle = `{{ ${key} }}`;
    out = out.split(needle).join(val);
  }
  return out;
}

/** @param {string} s */
function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Decode entities so copy from `data-i18n` (Liquid `| escape` on the attribute) is not double-encoded.
 * @param {string} s
 */
function decodeHtmlEntities(s) {
  if (!s) return '';
  const el = document.createElement('textarea');
  el.innerHTML = s;
  return el.value;
}

/** Theme i18n + safe placeholders: decode then escape for innerHTML text nodes. */
function textForInnerHtml(s) {
  return escapeHtml(decodeHtmlEntities(String(s)));
}

/** Decode then escape `"` and `&` for use inside double-quoted HTML attributes (e.g. aria-label). */
function escapeAttr(s) {
  return decodeHtmlEntities(String(s || ''))
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;');
}

/**
 * @param {string} tpl
 * @param {string} amount
 * @param {string} benefit
 */
function cartCondensedStatusRich(tpl, amount, benefit) {
  if (!tpl) return '';
  const amt = escapeHtml(amount);
  const ben = escapeHtml(benefit);
  const benSpan = `<span class="at-dp__cart-status-goal">${ben}</span>`;
  const tplDecoded = decodeHtmlEntities(tpl);
  let s = applyLiquidPlaceholders(tplDecoded, { amount: '__AT_DP_AMT__', benefit: '__AT_DP_BEN__' });
  if (s.includes('__AT_DP_AMT__') || s.includes('__AT_DP_BEN__')) {
    return textForInnerHtml(applyLiquidPlaceholders(tplDecoded, { amount, benefit }));
  }
  s = s.split('__AT_DP_AMT__').join(amt);
  s = s.split('__AT_DP_BEN__').join(benSpan);
  return s;
}

/** Wrapper that contains a bulk grid + optional discount bar (quick-add, PDP bulk, popup-link). */
function findBulkDiscountHost(el) {
  return (
    el.closest('.at-bulk-grid-modal__inner') ||
    el.closest('.at-buy-buttons__bulk-dialog-inner') ||
    el.closest('.popup-link__inner')
  );
}

class AtDiscountProgressBar extends HTMLElement {
  static observedAttributes = [
    'data-subtotal',
    'data-milestones',
    'data-i18n',
    'data-money-format',
    'data-currency',
    'data-product-id',
    'data-variant-price',
    'data-non-sale-url',
    'data-context',
    'data-section-uid',
    'data-cart-drawer',
    'data-free-shipping',
    'data-pending-subtotal',
    'data-reward-rate',
    'data-ship-code',
    'data-ship-min',
    'data-ship-cap',
  ];

  /** @type {Array<{ threshold: number, name: string, benefitShort: string, benefitLabel: string, kind?: string }>} */
  #milestones = [];

  /** @type {Record<string, string>} */
  #i18n = {};

  /** @type {number} */
  #subtotal = 0;

  /** Codes on the cart (tier strip: is the free-shipping code on it?). Null until cart.js is read. */
  /** @type {string[] | null} */
  #discountCodes = null;

  /** @type {HTMLElement | null} */
  #bulkGrid = null;

  /** @type {MutationObserver | null} */
  #bulkMo = null;

  connectedCallback() {
    this.#parseAttributes();
    this.#bindEvents();
    this.render();
    if (this.dataset.mode === 'tier' && this.dataset.shipCode) void this.#applyCartResource(undefined);
  }

  disconnectedCallback() {
    this.#unbindEvents();
  }

  /**
   * Section re-renders (cart change, quantity updates) morph this node against SSR: empty children + fresh data-*.
   * We use data-skip-subtree-update so morph does not delete our rendered UI; when attrs copy over, re-render.
   */
  attributeChangedCallback(_name, oldVal, newVal) {
    if (oldVal === newVal) return;
    this.#parseAttributes();
    if (this.isConnected) this.render();
  }

  #parseAttributes() {
    try {
      this.#milestones = JSON.parse(this.dataset.milestones || '[]');
    } catch {
      this.#milestones = [];
    }
    try {
      this.#i18n = JSON.parse(this.dataset.i18n || '{}');
    } catch {
      this.#i18n = {};
    }
    this.#subtotal = Number(this.dataset.subtotal) || 0;
  }

  #bindEvents() {
    document.addEventListener(StandardEvents.cartLinesUpdate, this.#onCartOrDiscount);
    document.addEventListener(StandardEvents.cartDiscountUpdate, this.#onCartOrDiscount);
    document.addEventListener(StandardEvents.productSelect, this.#onVariantUpdate);
    document.addEventListener(ThemeEvents.quantitySelectorUpdate, this.#onQuantityUpdate);

    if (this.dataset.context === 'bulk-modal') {
      const inner = findBulkDiscountHost(this);
      const grid = inner?.querySelector('[data-at-bulk-grid]');
      if (grid instanceof HTMLElement) {
        this.#bulkGrid = grid;
        grid.addEventListener('input', this.#onBulkInput);
        grid.addEventListener('change', this.#onBulkInput);
        this.#bulkMo = new MutationObserver(() => this.render());
        this.#bulkMo.observe(grid, { childList: true, subtree: true });
      }
    }

    document.addEventListener('pointerdown', this.#onDocPointerDown, true);
  }

  #unbindEvents() {
    document.removeEventListener(StandardEvents.cartLinesUpdate, this.#onCartOrDiscount);
    document.removeEventListener(StandardEvents.cartDiscountUpdate, this.#onCartOrDiscount);
    document.removeEventListener(StandardEvents.productSelect, this.#onVariantUpdate);
    document.removeEventListener(ThemeEvents.quantitySelectorUpdate, this.#onQuantityUpdate);
    document.removeEventListener('pointerdown', this.#onDocPointerDown, true);
    if (this.#bulkGrid) {
      this.#bulkGrid.removeEventListener('input', this.#onBulkInput);
      this.#bulkGrid.removeEventListener('change', this.#onBulkInput);
    }
    this.#bulkMo?.disconnect();
    this.#bulkMo = null;
    this.#bulkGrid = null;
  }

  /** @param {Event} e */
  #onCartOrDiscount = (e) => {
    const promise = /** @type {{ promise?: Promise<unknown> }} */ (e).promise;
    if (promise) {
      promise
        .then(() => {
          void this.#applyCartResource(undefined);
        })
        .catch(() => {
          void this.#applyCartResource(undefined);
        });
      return;
    }
    void this.#applyCartResource(undefined);
  };

  /** @param {Record<string, unknown> | undefined} resource */
  async #applyCartResource(resource) {
    let r = resource;
    if (!r || typeof r.items_subtotal_price !== 'number') {
      try {
        const root = window.Shopify?.routes?.root || '/';
        const res = await fetch(`${root}cart.js`);
        if (res.ok) r = await res.json();
      } catch {
        return;
      }
    }
    if (Array.isArray(r?.discount_codes)) {
      this.#discountCodes = /** @type {Array<{ code?: string }>} */ (r.discount_codes)
        .map((d) => String(d?.code || '').toUpperCase())
        .filter(Boolean);
    }
    if (typeof r?.items_subtotal_price === 'number') {
      this.#subtotal = /** @type {number} */ (r.items_subtotal_price);
      this.dataset.subtotal = String(r.items_subtotal_price);
      this.render();
    }
  }

  /** @param {Event} e */
  #onVariantUpdate = (e) => {
    const promise = /** @type {{ promise?: Promise<{ detail?: { productId?: string, resource?: { price?: number } } }> }} */ (e)
      .promise;
    if (!promise) return;
    promise
      .then((result) => {
        const productId = result?.detail?.productId;
        if (productId != null && String(productId) !== String(this.dataset.productId)) return;
        const price = result?.detail?.resource?.price;
        if (typeof price === 'number') {
          this.dataset.variantPrice = String(price);
          this.render();
        }
      })
      .catch(() => {});
  };

  /** @param {Event} e */
  #onQuantityUpdate = (e) => {
    if (!(e instanceof QuantitySelectorUpdateEvent)) return;
    const target = e.target;
    if (!(target instanceof Element)) return;
    const form = target.closest('product-form-component');
    if (!form || String(form.dataset.productId) !== String(this.dataset.productId)) return;
    this.render();
  };

  #onBulkInput = () => {
    this.render();
  };

  /** @param {Event} e */
  #onDocPointerDown = (e) => {
    const panel = this.querySelector('.at-dp__panel');
    const btn = this.querySelector('.at-dp__info-ref');
    if (!(panel instanceof HTMLElement) || !(btn instanceof HTMLElement)) return;
    if (panel.hidden) return;
    const t = e.target;
    if (t instanceof Node && !panel.contains(t) && !btn.contains(t)) {
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    }
  };

  /**
   * Formatted money with no fractional part (milestone labels, “add more” amounts).
   * @param {number} amountCents
   * @returns {string}
   */
  #moneyWhole(amountCents) {
    const fmt = this.dataset.moneyFormat || '{{amount}}';
    const cur = this.dataset.currency || 'USD';
    const wholeFmt = fmt
      .replace(/\{\{\s*amount_with_comma_separator\s*\}\}/g, '{{amount_no_decimals_with_comma_separator}}')
      .replace(/\{\{\s*amount_with_space_separator\s*\}\}/g, '{{amount_no_decimals_with_space_separator}}')
      .replace(/\{\{\s*amount_with_period_and_space_separator\s*\}\}/g, '{{amount_no_decimals_with_space_separator}}')
      .replace(/\{\{\s*amount_with_apostrophe_separator\s*\}\}/g, '{{amount_no_decimals}}')
      .replace(/\{\{\s*amount\s*\}\}/g, '{{amount_no_decimals}}');
    return formatMoney(amountCents, wholeFmt, cur);
  }

  /** @returns {number} */
  #getPendingCents() {
    const ctx = this.dataset.context || 'cart';
    if (ctx === 'product') {
      const pid = String(this.dataset.productId || '');
      if (!pid) return 0;
      const form = document.querySelector(`product-form-component[data-product-id="${pid}"]`);
      const defaultQty = Number(form?.dataset.quantityDefault) || 1;
      const input = form?.querySelector('quantity-selector-component input[name="quantity"]');
      const qty = Number(input?.value) || defaultQty;
      const unit = Number(this.dataset.variantPrice) || 0;
      /* Value of this add-to-cart line (always include default qty so empty-cart preview works). */
      return Math.max(0, qty * unit);
    }
    if (ctx === 'bulk-modal') {
      const inner = findBulkDiscountHost(this);
      const grid = inner?.querySelector('[data-at-bulk-grid]');
      if (!grid) return 0;
      let sum = 0;
      grid.querySelectorAll('[data-at-bulk-qty]').forEach((inp) => {
        if (!(inp instanceof HTMLInputElement)) return;
        const q = parseInt(inp.value, 10) || 0;
        const p = parseInt(inp.getAttribute('data-at-bulk-variant-price') || '0', 10) || 0;
        sum += q * p;
      });
      return sum > 0 ? sum : 0;
    }
    return 0;
  }

  /**
   * @param {ParentNode} scope
   */
  #mountTemplateIcons(scope) {
    const uid = this.dataset.sectionUid || 'at-dp';
    scope.querySelectorAll('[data-at-dp-mount]').forEach((el) => {
      const kind = el.getAttribute('data-at-dp-mount');
      if (kind !== 'truck' && kind !== 'check' && kind !== 'lock' && kind !== 'close') return;
      const tpl = document.getElementById(`at-dp-${kind}-${uid}`);
      const node = tpl?.content?.firstElementChild;
      if (!(node instanceof HTMLElement)) return;
      el.replaceWith(node.cloneNode(true));
    });
  }

  /**
   * @param {{
   *   m: Array<{ threshold: number; name: string; benefitShort: string; benefitLabel: string; kind?: string }>;
   *   n: number;
   *   previewBasis: number;
   *   committedBasis: number;
   *   nextTierIdx: number;
   *   uid: string;
   *   nonSaleUrl: string;
   * }} p
   */
  #renderCartCondensed(p) {
    const { m, n, previewBasis, committedBasis, nextTierIdx, uid, nonSaleUrl } = p;
    const drawerShipping = this.hasAttribute('data-cart-drawer') && n === 1 && m[0].kind === 'shipping';
    const drawerShippingUnlocked = drawerShipping && nextTierIdx < 0;

    let statusInner = '';
    if (nextTierIdx < 0) {
      statusInner = textForInnerHtml(this.#i18n.max_tier_reached || '');
    } else {
      const need = m[nextTierIdx].threshold - previewBasis;
      if (need > 0) {
        const amount = this.#moneyWhole(need);
        const benefit = m[nextTierIdx].name;
        const tpl = this.#i18n.cart_condensed_status || this.#i18n.add_more_for || '';
        statusInner = cartCondensedStatusRich(tpl, amount, benefit);
      }
    }

    /**
     * Two-tone rail (matches mockups):
     * - green "active" fill = continuous progress up to the current basis (interpolated between the
     *   previous reached milestone and the next target so it grows smoothly within a tier);
     * - tan "pending" fill = the remainder of the current segment, from the green end up to the next
     *   milestone position (the tier you are working toward). All reached → full green, no pending.
     */
    const posPct = (i) => (n <= 1 ? 100 : (i / (n - 1)) * 100);
    /** Continuous fill % for an arbitrary basis (interpolated between milestone positions). */
    const basisToPct = (basis) => {
      let k = -1;
      for (let i = 0; i < n; i++) {
        if (basis < m[i].threshold) {
          k = i;
          break;
        }
      }
      if (k < 0) return 100; // basis is past the last milestone
      const prevThr = k > 0 ? m[k - 1].threshold : 0;
      const prevPos = k > 0 ? posPct(k - 1) : 0;
      const nextThr = m[k].threshold;
      const nextPos = posPct(k);
      const seg = nextThr - prevThr;
      const frac = seg > 0 ? Math.min(1, Math.max(0, (basis - prevThr) / seg)) : 0;
      return prevPos + frac * (nextPos - prevPos);
    };

    /*
     * Green = what is actually in the cart (committed subtotal).
     * Gold "pending" = the additional effect of items previewed but not yet added
     * (bulk grid selection / PDP quantity), i.e. committed → projected.
     */
    const greenPct = basisToPct(committedBasis);
    const pendingEndPct = basisToPct(previewBasis);
    const pendingWidth = Math.max(0, pendingEndPct - greenPct);

    /** Faint dashed milestone ticks on the track (interior milestones only; ends are the rail caps). */
    const ticksHtml = m
      .map((_ms, i) => {
        if (i === 0 || i === n - 1) return '';
        return `<span class="at-dp__cart-tick" style="--at-dp-node-left:${posPct(i)}%"></span>`;
      })
      .join('');

    /**
     * Milestone labels rendered UNDER the rail (matches restyled mockup):
     * shipping → tier name ("Free shipping"); discount tiers → short benefit label (e.g. "15%").
     * Reached discount tiers are indicated by green + bold styling (no "applied" text) so the
     * labels stay compact and don't overlap in tight strips.
     */
    const labelsHtml = m
      .map((ms, i) => {
        const left = n === 1 ? 50 : (i / (n - 1)) * 100;
        const reached = previewBasis >= ms.threshold;
        const current = nextTierIdx === i;
        const shipping = ms.kind === 'shipping';
        let cls = 'at-dp__cart-label';
        if (i === 0) cls += ' at-dp__cart-label--first';
        if (i === n - 1) cls += ' at-dp__cart-label--last';
        if (shipping) cls += ' at-dp__cart-label--shipping';
        if (reached) cls += ' at-dp__cart-label--reached';
        else if (current) cls += ' at-dp__cart-label--current';
        else cls += ' at-dp__cart-label--future';

        const labelText = shipping ? ms.name : ms.benefitLabel;
        return `<span class="${cls}" style="--at-dp-node-left:${left}%">${textForInnerHtml(labelText)}</span>`;
      })
      .join('');

    const modalListHtml = m
      .map((ms, i) => {
        const reached = previewBasis >= ms.threshold;
        const current = nextTierIdx === i;
        const shipping = ms.kind === 'shipping';

        const iconMount = reached
          ? shipping
            ? '<div class="at-dp__modal-iconwrap"><span data-at-dp-mount="truck"></span></div>'
            : '<div class="at-dp__modal-iconwrap"><span data-at-dp-mount="check"></span></div>'
          : current
            ? shipping
              ? '<div class="at-dp__modal-iconwrap at-dp__modal-iconwrap--current"><span data-at-dp-mount="truck"></span></div>'
              : '<div class="at-dp__modal-iconwrap at-dp__modal-iconwrap--current"><span class="at-dp__modal-target" aria-hidden="true"></span></div>'
            : '<div class="at-dp__modal-iconwrap"><span data-at-dp-mount="lock"></span></div>';

        let rightHtml = '';
        if (reached) {
          rightHtml = `<span class="at-dp__modal-badge">${textForInnerHtml(this.#i18n.unlocked_badge || '')}</span>`;
        } else if (current) {
          const need = m[i].threshold - previewBasis;
          const amountAway = this.#moneyWhole(Math.max(0, need));
          rightHtml = `<span class="at-dp__modal-away">${textForInnerHtml(applyLiquidPlaceholders(decodeHtmlEntities(this.#i18n.modal_away || ''), { amount: amountAway }))}</span>`;
        } else {
          rightHtml = `<span class="at-dp__modal-threshold">${textForInnerHtml(applyLiquidPlaceholders(decodeHtmlEntities(this.#i18n.modal_at || ''), { amount: this.#moneyWhole(ms.threshold) }))}</span>`;
        }

        const subRaw = reached
          ? applyLiquidPlaceholders(decodeHtmlEntities(this.#i18n.modal_unlocked_at || ''), {
              amount: this.#moneyWhole(ms.threshold),
            })
          : current
            ? applyLiquidPlaceholders(decodeHtmlEntities(this.#i18n.modal_spend_for || ''), {
                amount: this.#moneyWhole(ms.threshold),
                name: ms.name,
              })
            : '';
        const subHtml = subRaw ? `<p class="at-dp__modal-sub">${textForInnerHtml(subRaw)}</p>` : '';

        const rowCls = ['at-dp__modal-step'];
        if (reached) rowCls.push('at-dp__modal-step--reached');
        if (current) rowCls.push('at-dp__modal-step--current');
        if (!reached && !current) rowCls.push('at-dp__modal-step--locked');

        return `<li class="${rowCls.join(' ')}">
          <div class="at-dp__modal-gutter" aria-hidden="true">
            ${iconMount}
          </div>
          <div class="at-dp__modal-main">
            <div class="at-dp__modal-title-row">
              <span class="at-dp__modal-title">${textForInnerHtml(ms.name)}</span>
              ${rightHtml}
            </div>
            ${subHtml}
          </div>
        </li>`;
      })
      .join('');

    const qualifyingLink =
      nonSaleUrl !== ''
        ? `<p class="at-dp__dialog-qualify"><a href="${escapeHtml(nonSaleUrl)}">${textForInnerHtml(this.#i18n.browse_qualifying || '')}</a></p>`
        : '';

    const dialogId = `at-dp-sheet-${uid}`;
    const statusId = `at-dp-status-${uid}`;
    const expandLabelAttr = escapeAttr(this.#i18n.expand_savings_aria || '');
    const closeLabelAttr = escapeAttr(this.#i18n.close_dialog || '');
    const shippingClass = drawerShipping ? ' at-dp__drawer-shipping' : '';
    const unlockedClass = drawerShippingUnlocked ? ' at-dp__drawer-shipping--unlocked' : '';
    const railHtml = drawerShippingUnlocked
      ? ''
      : `<div class="at-dp__cart-railwrap" aria-hidden="true">
          <div class="at-dp__cart-line">
            <span class="at-dp__cart-line-active" style="width:${greenPct}%"></span>
            <span class="at-dp__cart-line-pending" style="left:${greenPct}%;width:${pendingWidth}%"></span>
          </div>
          <div class="at-dp__cart-ticks">${ticksHtml}</div>
        </div>`;

    this.innerHTML = `
      <div class="at-dp at-dp--cart-condensed">
        <button
          type="button"
          class="at-dp__cart-expand button-unstyled"
          aria-haspopup="dialog"
          aria-expanded="false"
          aria-controls="${dialogId}"
          aria-describedby="${statusId}"
          aria-label="${expandLabelAttr}"
        >
          <span class="at-dp__cart-status${shippingClass}${unlockedClass}" id="${statusId}" role="status" aria-live="polite">
            ${drawerShipping ? `${TRUCK_ICON_MOUNT}<span>${statusInner}</span>` : statusInner}
          </span>
          ${railHtml}
          ${drawerShipping ? '' : `<div class="at-dp__cart-labels" aria-hidden="true">${labelsHtml}</div>`}
        </button>
        <dialog id="${dialogId}" class="at-dp__dialog dialog-modal">
          <div class="at-dp__dialog-panel">
            <button
              type="button"
              class="button button-unstyled close-button at-dp__dialog-close"
              aria-label="${closeLabelAttr}"
            >
              <span data-at-dp-mount="close"></span>
            </button>
            <div class="at-dp__dialog-handle" aria-hidden="true"></div>
            <h2 class="at-dp__dialog-title">${textForInnerHtml(this.#i18n.bulk_savings_title || '')}</h2>
            <p class="at-dp__dialog-lede">${textForInnerHtml(this.#i18n.bulk_savings_subtitle || '')}</p>
            <ul class="at-dp__modal-list">${modalListHtml}</ul>
            <div class="at-dp__dialog-foot">
              <p class="at-dp__dialog-note">
                <span class="at-dp__dialog-infoic" aria-hidden="true">${INFO_ICON_SVG}</span>
                <span>${textForInnerHtml(this.#i18n.modal_footer_note || '')}</span>
              </p>
              <p class="at-dp__dialog-disclaimer">${textForInnerHtml(this.#i18n.non_sale_disclaimer || '')}</p>
              ${qualifyingLink}
            </div>
            <button type="button" class="button button-secondary at-dp__dialog-got-it">${textForInnerHtml(this.#i18n.modal_got_it || '')}</button>
          </div>
        </dialog>
      </div>
    `;

    this.#mountTemplateIcons(this);

    const expandBtn = this.querySelector('.at-dp__cart-expand');
    const dlg = /** @type {HTMLDialogElement | null} */ (document.getElementById(dialogId));
    const gotIt = this.querySelector('.at-dp__dialog-got-it');
    const dialogClose = this.querySelector('.at-dp__dialog-close');

    const setOpen = (open) => {
      if (expandBtn instanceof HTMLElement) {
        expandBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
    };

    expandBtn?.addEventListener('click', () => {
      if (dlg instanceof HTMLDialogElement) {
        dlg.showModal();
        setOpen(true);
      }
    });

    dlg?.addEventListener('click', (e) => {
      if (!(dlg instanceof HTMLDialogElement)) return;
      if (isClickedOutside(e, dlg)) dlg.close();
    });

    dialogClose?.addEventListener('click', () => {
      dlg?.close();
    });

    dlg?.addEventListener('close', () => {
      setOpen(false);
      expandBtn?.focus?.();
    });

    gotIt?.addEventListener('click', () => {
      dlg?.close();
    });
  }

  /**
   * Member / Pro cart strip (data-mode="tier"): one free-shipping progress line + Threads Cash earned.
   * Thresholds and rates come from the `wagner.tier_thresholds` shop metafield via Liquid; the theme
   * only displays them.
   */
  #renderTier() {
    const subtotal = this.#subtotal;
    const ctx = this.dataset.context || 'cart';
    const basis = ctx === 'cart' ? subtotal : subtotal + this.#getPendingCents();
    const freeShipping = Number(this.dataset.freeShipping) || 0;
    const rate = Number(this.dataset.rewardRate) || 0;
    const fmt = this.dataset.moneyFormat || '{{amount}}';
    const cur = this.dataset.currency || 'USD';

    const drawerShipping = this.hasAttribute('data-cart-drawer');
    let statusHtml = '';
    let statusClass = 'at-mstrip__status';
    let barHtml = '';
    if (freeShipping > 0) {
      const need = freeShipping - basis;
      const pct = Math.max(0, Math.min(100, (basis / freeShipping) * 100));
      statusHtml =
        need > 0
          ? textForInnerHtml(
              applyLiquidPlaceholders(decodeHtmlEntities(this.#i18n.away || ''), { amount: formatMoney(need, fmt, cur) })
            )
          : textForInnerHtml(this.#i18n.unlocked || '');
      if (drawerShipping) {
        statusClass += ' at-dp__drawer-shipping';
        if (need <= 0) statusClass += ' at-dp__drawer-shipping--unlocked';
        statusHtml = `${TRUCK_ICON_MOUNT}<span>${statusHtml}</span>`;
      }
      if (!drawerShipping || need > 0) {
        barHtml = `<div class="at-mstrip__track" aria-hidden="true"><span class="at-mstrip__fill" style="width:${pct.toFixed(1)}%"></span></div>`;
      }
    }

    let earnHtml = '';
    if (rate > 0 && basis > 0) {
      const earned = Math.round(basis * rate);
      earnHtml = `<p class="at-mstrip__earn">${textForInnerHtml(
        applyLiquidPlaceholders(decodeHtmlEntities(this.#i18n.earns || ''), { amount: formatMoney(earned, fmt, cur) })
      )}</p>`;
    }

    this.innerHTML = `
      <div class="at-mstrip__progress">
        ${statusHtml ? `<p class="${statusClass}" role="status" aria-live="polite">${statusHtml}</p>` : ''}
        ${barHtml}
        ${earnHtml}
      </div>
      ${this.#renderShipCode(subtotal, fmt, cur)}
    `;
    if (drawerShipping) this.#mountTemplateIcons(this);
  }

  #renderBulkShipping() {
    const threshold = Number(this.dataset.freeShipping);
    if (!(threshold > 0)) return;

    const committed = Math.max(0, this.#subtotal);
    const projected = committed + Math.max(0, Number(this.dataset.pendingSubtotal) || 0);
    const remaining = threshold - projected;
    const status = this.querySelector('[data-at-bulk-shipping-status]');
    const active = this.querySelector('.at-dp__cart-line-active');
    const pending = this.querySelector('.at-dp__cart-line-pending');
    if (!status || !(active instanceof HTMLElement) || !(pending instanceof HTMLElement)) return;

    let label = decodeHtmlEntities(this.#i18n.unlocked || '');
    if (remaining > 0) {
      const amount = formatMoney(remaining, this.dataset.moneyFormat || '{{amount}}', this.dataset.currency || 'USD');
      label = applyLiquidPlaceholders(decodeHtmlEntities(this.#i18n.away || ''), { amount });
    }
    if (status.textContent !== label) status.textContent = label;

    const committedPercent = Math.min(100, committed / threshold * 100);
    const projectedPercent = Math.min(100, projected / threshold * 100);
    active.style.width = `${committedPercent}%`;
    pending.style.left = `${committedPercent}%`;
    pending.style.width = `${projectedPercent - committedPercent}%`;
  }

  /**
   * Free-shipping code card (welcome / Pro monthly). Uses the committed cart subtotal: the code only
   * counts once the items are in the cart. Below the minimum: "Add $X to use code ...". At or above:
   * on the cart (assets/at-ship-code.js added it) or "applies at checkout" if the customer removed it.
   * @param {number} subtotal
   * @param {string} fmt
   * @param {string} cur
   */
  #renderShipCode(subtotal, fmt, cur) {
    const code = this.dataset.shipCode || '';
    if (!code) return '';
    const min = Number(this.dataset.shipMin) || 0;
    const cap = Number(this.dataset.shipCap) || 0;
    const codeHtml = `<code>${escapeHtml(code)}</code>`;
    /** @param {string | undefined} key @param {Record<string, string>} vars */
    const line = (key, vars) => {
      const parts = escapeHtml(decodeHtmlEntities(this.#i18n[key || ''] || '')).split('{{ code }}');
      return parts.map((p) => applyLiquidPlaceholders(p, vars)).join(codeHtml);
    };
    let text;
    if (min > 0 && subtotal < min) {
      text = line('shipAdd', { amount: escapeHtml(formatMoney(min - subtotal, fmt, cur)) });
    } else if (this.#discountCodes && this.#discountCodes.includes(code.toUpperCase())) {
      text = line('shipOn', {});
    } else {
      text = line('shipUse', {});
    }
    const capHtml = cap > 0 ? ` ${line('shipCap', { amount: escapeHtml(formatMoney(cap, fmt, cur)) })}` : '';
    return `
      <div class="at-mstrip__card" data-testid="at-ship-code-card">
        <p class="at-mstrip__card-title">${textForInnerHtml(this.#i18n.shipTitle || '')}</p>
        <p class="at-mstrip__card-text" role="status" aria-live="polite">${text}${capHtml}</p>
      </div>
    `;
  }

  render() {
    if (this.dataset.mode === 'bulk-shipping') {
      this.#renderBulkShipping();
      return;
    }
    if (this.dataset.mode === 'tier') {
      this.#renderTier();
      return;
    }
    const m = this.#milestones;
    const n = m.length;
    if (n === 0) {
      this.innerHTML = '';
      return;
    }

    const subtotal = this.#subtotal;
    const pending = this.#getPendingCents();
    const projected = subtotal + pending;
    const ctx = this.dataset.context || 'cart';
    /** Cart: cart subtotal only. PDP / bulk: include pending line so preview matches “after add”. */
    const previewBasis = ctx === 'cart' ? subtotal : projected;

    const uid = this.dataset.sectionUid || 'at-dp';
    const nonSaleUrl = (this.dataset.nonSaleUrl || '').trim();

    let nextTierIdx = -1;
    for (let i = 0; i < n; i++) {
      if (previewBasis < m[i].threshold) {
        nextTierIdx = i;
        break;
      }
    }

    /** Cart, drawer, bulk modals, and PDP all use the same condensed strip + “Bulk savings” sheet. */
    if (ctx === 'cart' || ctx === 'bulk-modal' || ctx === 'product') {
      this.#renderCartCondensed({
        m,
        n,
        previewBasis,
        committedBasis: subtotal,
        nextTierIdx,
        uid,
        nonSaleUrl,
      });
      return;
    }

    this.innerHTML = '';
  }
}

if (!customElements.get('at-discount-progress-bar')) {
  customElements.define('at-discount-progress-bar', AtDiscountProgressBar);
}
