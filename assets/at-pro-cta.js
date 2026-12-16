// Pro purchase button (snippets/at-pro-cta.liquid). Pro needs a signed-in account, so a guest's
// "Sign in to purchase" opens the Shopify account sheet (assets/at-sign-in-sheet.js) in place.
// Before the sheet opens, the page URL is marked `?at_pro_add=1`, so whichever way sign-in returns
// here (the sheet reloads the page, or the sign-in page's return_to), the shopper lands back on this
// page signed in and this script adds Pro to the cart for them (the add form opens the cart).
const MARK = 'at_pro_add';

function setMark(on) {
  const url = new URL(window.location.href);
  if (on === url.searchParams.has(MARK)) return;
  if (on) url.searchParams.set(MARK, '1');
  else url.searchParams.delete(MARK);
  history.replaceState(history.state, '', url);
}

// Capture phase, so the URL is marked before the sign-in sheet reads it.
document.addEventListener(
  'click',
  (event) => {
    const link = event.target instanceof Element ? event.target.closest('[data-at-pro-sign-in]') : null;
    if (link) setMark(true);
  },
  true
);

if (new URLSearchParams(window.location.search).has(MARK)) {
  // Signed in now: the add form is on the page (not shown to guests, Pro members, or with Pro
  // already in the cart). Otherwise just drop the mark so a reload doesn't repeat anything.
  setMark(false);
  const form = document.querySelector('form.at-pro-cta-form');
  if (form instanceof HTMLFormElement) {
    if (typeof form.requestSubmit === 'function') form.requestSubmit();
    else form.submit();
  }
}
