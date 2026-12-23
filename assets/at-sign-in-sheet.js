// Guests only (see snippets/at-sign-in-sheet.liquid). Turns every "Sign in" /
// "Create account" link into the native Shopify account sheet so returning
// customers get one-tap "Continue with Shop" and new ones a single email field,
// without leaving the page. Falls back to the link when the sheet can't open.

const loginUrl = JSON.parse(document.getElementById('at-sign-in-sheet-settings')?.textContent || 'null');
const trigger = 'a[href^="/account/login"], a[href^="/account/register"], [data-at-sign-in]';
let opening = false;

// Signed out, Shopify still adds its own Orders / Profile "Quick links" row with no
// attribute to turn it off. Those only make sense once signed in, so hide them.
const guestSheet = new CSSStyleSheet();
guestSheet.replaceSync('.account__menu-items { display: none !important; }');

function hideAccountLinks(account) {
  const root = account.shadowRoot;
  if (root && !root.adoptedStyleSheets.includes(guestSheet)) {
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, guestSheet];
  }
}

customElements.whenDefined('shopify-account').then(() => {
  document.querySelectorAll('shopify-account').forEach(hideAccountLinks);
  // The favorites heart and this sheet mount fresh components on demand.
  const watcher = new MutationObserver((records) => {
    for (const { addedNodes } of records) {
      addedNodes.forEach((node) => node instanceof Element && node.matches('shopify-account') && hideAccountLinks(node));
    }
  });
  for (const id of ['at-sign-in-account', 'at-favorites-account']) {
    const mount = document.getElementById(id);
    if (mount) watcher.observe(mount, { childList: true });
  }
});

async function openSheet(fallbackHref) {
  const mount = document.getElementById('at-sign-in-account');
  const template = document.getElementById('at-sign-in-account-template');
  if (!mount || !(template instanceof HTMLTemplateElement)) return false;

  const login = new URL(loginUrl || fallbackHref, window.location.href);
  login.searchParams.set('return_to', window.location.pathname + window.location.search);

  await customElements.whenDefined('shopify-account');
  // The native form reads sign-in-url when it initializes, so build a fresh one each time.
  const account = document.importNode(template.content.firstElementChild, true);
  account.setAttribute('sign-in-url', login.href);
  customElements.upgrade(account);
  if (typeof account.showModal !== 'function') return false;

  let opened = false;
  const onOpen = () => (opened = true);
  account.addEventListener('open', onOpen);
  try {
    mount.replaceChildren(account);
    hideAccountLinks(account);
    await account.showModal();
  } catch (error) {
    console.warn('Could not open the Shopify account sheet', error);
  } finally {
    account.removeEventListener('open', onOpen);
  }
  if (!opened) account.remove();
  return opened;
}

// Prefer the header's own component: it has been on the page since load, so Shop has
// already recognized a returning shopper ("Continue with Shop" + their email). A fresh
// component only shows the generic "Sign in with Shop". Move its popup next to the link.
const GAP = 8;
const EDGE = 16;

function visibleHeaderAccount() {
  const account = document.querySelector('header-actions shopify-account');
  return account?.getClientRects().length && typeof account.showModal === 'function' ? account : null;
}

async function openHeaderSheet(account, anchor) {
  const dialog = account.shadowRoot?.querySelector('dialog');
  if (!dialog) return false;
  // The cart drawer uses the profile popup's regular position. Phones use Shopify's bottom sheet.
  if (!anchor || !window.matchMedia('(min-width: 750px)').matches) return showHeaderAccount(account, dialog);
  const rect = anchor.getBoundingClientRect();
  const width = Math.min(360, window.innerWidth - EDGE * 2);
  const left = Math.min(Math.max(rect.left + rect.width / 2 - width / 2, EDGE), window.innerWidth - width - EDGE);
  // Below the link when it fits, else above it.
  const below = rect.bottom + GAP + (dialog.offsetHeight || 320) <= window.innerHeight - EDGE;
  account.style.setProperty('--at-anchor-left', `${left}px`);
  account.style.setProperty('--at-anchor-width', `${width}px`);
  account.style.setProperty('--at-anchor-top', below ? `${rect.bottom + GAP}px` : 'auto');
  account.style.setProperty('--at-anchor-bottom', below ? 'auto' : `${window.innerHeight - rect.top + GAP}px`);
  account.classList.add('at-anchored');
  // Clicking the profile icon afterwards should show the popup in its usual spot.
  account.addEventListener('close', () => account.classList.remove('at-anchored'), { once: true });

  const opened = await showHeaderAccount(account, dialog);
  if (!opened) account.classList.remove('at-anchored');
  return opened;
}

async function showHeaderAccount(account, dialog) {
  let opened = false;
  const onOpen = () => (opened = true);
  account.addEventListener('open', onOpen, { once: true });
  try {
    await account.showModal();
  } catch (error) {
    console.warn('Could not open the Shopify account popup', error);
  }
  return opened || dialog.open;
}

document.addEventListener('click', async (event) => {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest(trigger) : null;
  if (!link || link.closest('#at-sign-in-account')) return;

  event.preventDefault();
  if (opening) return;
  const href = link.getAttribute('href') || loginUrl || '/account/login';
  opening = true;
  try {
    const cartDrawer = /** @type {import('@theme/theme-drawer').ThemeDrawer | null} */ (
      link.closest('theme-drawer#cart-drawer')
    );
    // Release the drawer's focus trap before the account dialog takes focus.
    if (cartDrawer) await cartDrawer.close?.();

    const header = visibleHeaderAccount();
    const opened = (header && (await openHeaderSheet(header, cartDrawer ? null : link))) || (await openSheet(href));
    if (!opened) window.location.assign(href);
  } finally {
    opening = false;
  }
});
