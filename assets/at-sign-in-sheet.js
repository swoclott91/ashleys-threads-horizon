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

async function openSheet(fallbackHref, anchor, drawer, returnTo) {
  const mount = document.getElementById('at-sign-in-account');
  const template = document.getElementById('at-sign-in-account-template');
  if (!mount || !(template instanceof HTMLTemplateElement)) return false;

  const login = new URL(loginUrl || fallbackHref, window.location.href);
  login.searchParams.set('return_to', returnTo);

  await customElements.whenDefined('shopify-account');
  // The native form reads sign-in-url when it initializes, so build a fresh one each time.
  const account = document.importNode(template.content.firstElementChild, true);
  account.setAttribute('sign-in-url', login.href);
  customElements.upgrade(account);
  if (typeof account.showModal !== 'function') return false;

  mount.replaceChildren(account);
  hideAccountLinks(account);
  const opened = await showAccount(account, anchor, drawer);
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

function positionAccountDialog(account, anchor, dialog) {
  const canAnchor = window.matchMedia('(min-width: 750px)').matches;
  account.classList.toggle('at-anchored', canAnchor);
  if (!canAnchor) return;

  const rect = anchor.getBoundingClientRect();
  const width = Math.min(360, window.innerWidth - EDGE * 2);
  const left = Math.min(Math.max(rect.left + rect.width / 2 - width / 2, EDGE), window.innerWidth - width - EDGE);
  const spaceBelow = window.innerHeight - rect.bottom - GAP - EDGE;
  const spaceAbove = rect.top - GAP - EDGE;
  const below = spaceBelow >= (dialog.scrollHeight || 320) || spaceBelow >= spaceAbove;
  account.style.setProperty('--at-anchor-left', `${left}px`);
  account.style.setProperty('--at-anchor-width', `${width}px`);
  account.style.setProperty('--at-anchor-top', below ? `${rect.bottom + GAP}px` : 'auto');
  account.style.setProperty('--at-anchor-bottom', below ? 'auto' : `${window.innerHeight - rect.top + GAP}px`);
  account.style.setProperty('--at-anchor-max-height', `${Math.max(0, below ? spaceBelow : spaceAbove)}px`);
}

async function showAccount(account, anchor, drawer) {
  const dialog = account.shadowRoot?.querySelector('dialog');
  const listeners = new AbortController();
  const { signal } = listeners;
  const resumeDrawer = drawer?.suspendForModal?.();
  let opened = false;

  const finish = () => {
    if (signal.aborted) return;
    listeners.abort();
    account.classList.remove('at-anchored');
    resumeDrawer?.();
    if (opened && drawer?.isOpen) {
      const trigger = anchor?.isConnected ? anchor : drawer.querySelector('[data-at-sign-in]');
      trigger?.focus({ preventScroll: true });
    }
  };

  if (anchor && dialog) {
    const position = () => positionAccountDialog(account, anchor, dialog);
    position();
    window.addEventListener('resize', position, { signal });
  }

  account.addEventListener('open', () => (opened = true), { once: true, signal });
  account.addEventListener('close', finish, { once: true, signal });
  dialog?.addEventListener('close', finish, { once: true, signal });
  try {
    await account.showModal();
  } catch (error) {
    console.warn('Could not open the Shopify account popup', error);
  }

  opened ||= dialog?.open === true;
  if (!opened) finish();
  return opened;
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
    const joinParam = link.getAttribute('data-at-member-join-sign-in');
    const destination = new URL(window.location.href);
    if (joinParam) destination.searchParams.set(joinParam, '1');
    const returnTo = destination.pathname + destination.search;

    // A fresh account component gives the join flow its own return URL.
    const header = joinParam ? null : visibleHeaderAccount();
    const opened =
      (header && (await showAccount(header, link, cartDrawer))) ||
      (await openSheet(href, cartDrawer ? link : null, cartDrawer, returnTo));
    if (!opened) {
      if (joinParam) {
        const fallback = new URL(href, window.location.href);
        fallback.searchParams.set('return_to', returnTo);
        window.location.assign(fallback.href);
      } else {
        window.location.assign(href);
      }
    }
  } finally {
    opening = false;
  }
});
