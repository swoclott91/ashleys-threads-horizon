/**
 * AT member pricing and in-place Member enrollment below the product price.
 * Delegated on document so the dialog survives section re-renders and variant morphs.
 */
function openPricingDialog(opener) {
  const dialog = document.getElementById(opener.getAttribute('data-at-pricing-open') || '');
  if (!(dialog instanceof HTMLDialogElement) || dialog.open) return false;
  dialog.showModal();
  opener.setAttribute('aria-expanded', 'true');
  dialog.addEventListener('close', () => {
    opener.setAttribute('aria-expanded', 'false');
    opener.focus({ preventScroll: true });
  }, { once: true });
  return true;
}

if (!window.__atMemberPricingBound) {
  window.__atMemberPricingBound = true;

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const opener = target.closest('[data-at-pricing-open]');
    if (opener instanceof HTMLElement) {
      if (openPricingDialog(opener)) event.preventDefault();
      return;
    }

    if (target.closest('[data-at-pricing-close]')) {
      target.closest('dialog')?.close();
      return;
    }

    if (target instanceof HTMLDialogElement && target.hasAttribute('data-at-pricing-dialog')) {
      const rect = target.getBoundingClientRect();
      const { clientX: x, clientY: y } = /** @type {MouseEvent} */ (event);
      if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) target.close();
    }
  });
}

/**
 * Keep the eligible member price in the dialog in step with the selected variant.
 * The base price snippet only includes the source for variants that may show it publicly.
 */
function syncMemberPrice(productPrice) {
  const priceLead = productPrice.querySelector('[data-at-pricing-dialog] [data-at-member-price-lead]');
  const priceEl = priceLead?.querySelector('[data-at-member-price]');
  if (!(priceLead instanceof HTMLElement) || !priceEl) return;
  const value = productPrice.querySelector('[data-at-member-price-src]')?.getAttribute('data-at-member-price-src') || '';
  if (priceEl.textContent !== value) priceEl.textContent = value;
  if (priceLead.hidden !== (value === '')) priceLead.hidden = value === '';
}

function resumeMemberJoin() {
  const marker = document.querySelector('dialog[data-at-member-join-return]')?.getAttribute('data-at-member-join-return');
  if (!marker) return;
  const url = new URL(window.location.href);
  if (url.searchParams.get(marker) !== '1') return;
  url.searchParams.delete(marker);
  history.replaceState(history.state, '', url);

  // Only an authenticated guest has a join button to confirm membership.
  const dialog = document.querySelector('dialog[data-at-member-join-return]:has(button[data-at-join])');
  const opener = dialog?.closest('product-price')?.querySelector('[data-at-pricing-open]');
  if (opener instanceof HTMLElement && opener.getAttribute('data-at-pricing-open') === dialog?.id) {
    openPricingDialog(opener);
  }
}

function initializeMemberPricing() {
  document.querySelectorAll('product-price').forEach((el) => {
    if (!(el instanceof HTMLElement) || el.dataset.atMemberWatched) return;
    if (!el.querySelector('[data-at-pricing-dialog] [data-at-member-price-lead]')) return;
    el.dataset.atMemberWatched = 'true';
    new MutationObserver(() => syncMemberPrice(el)).observe(el, {
      childList: true,
      subtree: true,
      attributeFilter: ['data-at-member-price-src'],
    });
  });
  resumeMemberJoin();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeMemberPricing, { once: true });
} else {
  initializeMemberPricing();
}
