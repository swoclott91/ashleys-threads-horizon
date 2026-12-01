/**
 * Phones: pin "Bulk add to cart" to the bottom of the screen while the real trigger is out of
 * view (blocks/at-bulk-add-to-cart.liquid, [data-at-bulk-dock]). The pinned copy opens the same
 * dialog (it sits inside the same <dialog-component>). It hides once the real button scrolls
 * into view, and on wider screens, where the buttons are already near the top.
 */
const PHONE = window.matchMedia('(max-width: 749px)');

document.querySelectorAll('[data-at-bulk-dock]').forEach((dock) => {
  if (!(dock instanceof HTMLElement) || dock.dataset.atBulkDockReady) return;
  dock.dataset.atBulkDockReady = '';
  const trigger = dock.parentElement?.querySelector('[data-at-bulk-grid-trigger]');
  if (!trigger) return;

  let triggerVisible = true;
  const update = () => {
    const show = PHONE.matches && !triggerVisible;
    dock.hidden = !show;
    document.documentElement.classList.toggle('at-bulk-dock-shown', show);
  };

  new IntersectionObserver(([entry]) => {
    triggerVisible = entry.isIntersecting;
    update();
  }).observe(trigger);
  PHONE.addEventListener('change', update);
});
