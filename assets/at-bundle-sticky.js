/**
 * Ashley's Threads bundles: the purchase bar (the theme's <sticky-add-to-cart>, bundle mode set in
 * sections/product-information.liquid) and the chat button on bundle product pages.
 *
 * - The bar shows whenever the wardrobe configurator (variant picker) and the buy buttons are both
 *   off screen, including before the shopper reaches them, and hides at the footer. "Phones" mode
 *   does this below 750px only.
 * - Until the shopper has picked each size (clicked or changed every bundle size option), it offers
 *   "Choose your sizes", which scrolls to the first size not picked yet; then Add to cart (the
 *   theme's own button, which clicks the main add to cart). Picks are kept for the session. A
 *   ?variant= in the address (a shared or reloaded selection) counts as picked.
 * - The chat button (Shopify Inbox) becomes a round icon on phones, rises above the bar while it
 *   shows, and steps aside while the size cards or buy buttons are on screen.
 *
 * Presentation only: the native variant picker, add to cart and accelerated checkout are untouched.
 */

const host = /** @type {HTMLElement | null} */ (document.querySelector('sticky-add-to-cart[data-at-bundle-sticky]'));

if (host) init(host);

/** @param {HTMLElement} host */
function init(host) {
  const bar = /** @type {HTMLElement | null} */ (host.querySelector('[ref="stickyBar"]'));
  const head = document.getElementById('at-bundle-config');
  const picker = head?.closest('variant-picker');
  if (!bar || !head || !picker) return;

  const details = picker.closest('.product-details') ?? document;
  const buyButtons = details.querySelector('.buy-buttons-block');
  const footer = document.querySelector('footer') ?? document.querySelector('[class*="footer-group"]');
  const media = window.matchMedia(host.dataset.atBundleSticky === 'all' ? 'all' : '(max-width: 749px)');
  const root = document.documentElement;

  /* ---------------------------------------------------------------- sizes picked */

  const storageKey = `at-bundle-sizes:${host.dataset.productId}`;
  /** @type {Set<string>} */
  const picked = new Set(readPicked());

  /** @returns {string[]} */
  function readPicked() {
    try {
      return JSON.parse(sessionStorage.getItem(storageKey) || '[]');
    } catch {
      return [];
    }
  }

  /** The bundle's size options, in display order. */
  function optionNames() {
    const names = Array.from(picker.querySelectorAll('.variant-option--at-bundle [data-option-name]')).map(
      (input) => /** @type {HTMLElement} */ (input).dataset.optionName || ''
    );
    return [...new Set(names.filter(Boolean))];
  }

  function allPicked() {
    const names = optionNames();
    return names.length > 0 && names.every((name) => picked.has(name));
  }

  function syncPicked() {
    host.dataset.atSizesChosen = String(allPicked());
    syncSizes();
  }

  /** The bar's sizes line in the cards' order ("M · 34 × 32 · L"), not the product's option order. */
  function syncSizes() {
    const line = bar.querySelector('.sticky-add-to-cart__variant');
    if (!line) return;
    const text = optionNames()
      .map((name) => {
        const checked = /** @type {HTMLInputElement | null} */ (
          picker.querySelector(`input[data-option-name="${CSS.escape(name)}"]:checked`)
        );
        return checked?.value ?? '';
      })
      .filter(Boolean)
      .join(' · ');
    if (text && line.textContent?.trim() !== text) line.textContent = text;
  }

  /** @param {string} name */
  function pick(name) {
    if (!name || picked.has(name)) return;
    picked.add(name);
    try {
      sessionStorage.setItem(storageKey, JSON.stringify([...picked]));
    } catch {
      /* private mode: keep it for this page */
    }
    syncPicked();
  }

  if (new URL(window.location.href).searchParams.has('variant')) {
    optionNames().forEach((name) => picked.add(name));
  }
  syncPicked();

  /** @param {Event} event */
  function onPick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target?.closest('.variant-option--at-bundle')) return;
    if (target instanceof HTMLInputElement && target.dataset.optionName) pick(target.dataset.optionName);
    if (target instanceof HTMLSelectElement) {
      const match = target.name.match(/^options\[(.+)\]$/);
      if (match?.[1]) pick(match[1]);
    }
  }
  picker.addEventListener('click', onPick);
  picker.addEventListener('change', onPick);

  /* ---------------------------------------------------------------- choose your sizes */

  bar.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('[data-at-bundle-choose]') : null;
    if (!link) return;
    event.preventDefault();
    const next = optionNames().find((name) => !picked.has(name));
    const input = next ? picker.querySelector(`[data-option-name="${CSS.escape(next)}"]`) : null;
    const target = input?.closest('.at-bundle-option') ?? head;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    const focusTarget = /** @type {HTMLElement | null} */ (
      target.querySelector('input:checked') ?? target.querySelector('input, select')
    );
    focusTarget?.focus({ preventScroll: true });
  });

  /* ---------------------------------------------------------------- when the bar shows */

  /** @type {Set<Element>} */
  const onScreen = new Set();
  const watched = [picker, buyButtons, footer].filter(Boolean);

  function update() {
    const controlsInView = onScreen.has(picker) || (buyButtons ? onScreen.has(buyButtons) : false);
    const footerInView = footer ? onScreen.has(footer) : false;
    const show = media.matches && !controlsInView && !footerInView;
    bar.dataset.stuck = String(show);
    root.toggleAttribute('data-at-purchase-bar', show);
    root.toggleAttribute('data-at-purchase-in-view', controlsInView);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
      update();
    },
    { rootMargin: '0px 0px -8% 0px' }
  );
  watched.forEach((element) => observer.observe(/** @type {Element} */ (element)));
  media.addEventListener('change', update);

  // The theme morphs the bar after a size change and restores its own visibility state; put ours
  // back, and re-check the picks (the options are re-rendered too).
  const morphWatch = new MutationObserver(() => {
    const expected = String(root.hasAttribute('data-at-purchase-bar'));
    if (bar.dataset.stuck !== expected) bar.dataset.stuck = expected;
    syncPicked();
  });
  morphWatch.observe(bar, {
    attributes: true,
    attributeFilter: ['data-stuck'],
    childList: true,
    subtree: true,
    characterData: true,
  });
}
