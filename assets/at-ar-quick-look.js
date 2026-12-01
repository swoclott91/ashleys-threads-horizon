/**
 * iPhone / iPad: show the native Quick Look link on 3D model slides (snippets/product-media.liquid,
 * a[data-at-ar-quick-look]) where the browser supports <a rel="ar">. Apple opens AR only from a
 * direct tap on such a link, so it replaces Shopify's XR button there (CSS hides the button once
 * the link shows). Elsewhere the link stays hidden and Shopify's button is unchanged.
 *
 * The gallery re-renders on variant change, which brings the link back hidden, so a
 * MutationObserver reveals new ones. Only hidden links are touched, so it doesn't re-trigger.
 */
const supportsQuickLook = document.createElement('a').relList?.supports?.('ar') === true;

function reveal() {
  document.querySelectorAll('a[data-at-ar-quick-look][hidden]').forEach((link) => {
    link.hidden = false;
  });
}

if (supportsQuickLook && !window.__atArQuickLook) {
  window.__atArQuickLook = true;
  reveal();
  new MutationObserver(reveal).observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['hidden'],
  });
}
