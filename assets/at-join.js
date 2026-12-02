/**
 * "Become a member" for a signed-in customer who isn't a member yet
 * (snippets/at-join-cta.liquid, used by blocks/at-join-card.liquid, sections/at-join.liquid,
 * the product page price bar, the cart and the For you page).
 *
 * Membership is a choice, not a side effect of signing in (Wagner `MEMBER_JOIN_BY_CHOICE`,
 * docs/MEMBER_OPT_IN_DESIGN.md in the Wagner repo). A click posts `{"join": true}` through the
 * app proxy (`POST /apps/wagner/answers`; the customer comes from Shopify's signature, never the
 * body). Wagner answers `member: "joining" | "member" | "guest"`:
 * - joining or member: mark the join pending in sessionStorage (`at-join-pending:<customer id>`)
 *   and reload. The Member setup notice (assets/at-member-setup.js) sees the pending join,
 *   waits for the tier and reloads again once Member prices apply.
 * - guest: this account can't join by itself (suspended, closed, or linked to another company).
 * - no `member` key: Wagner hasn't turned joining by choice on for this store yet.
 * Guests who aren't signed in never reach this script: they get the join form or a link.
 */
const PENDING_PREFIX = 'at-join-pending:';
const MESSAGES = {
  working: 'Setting up your membership…',
  notOpen: "Joining online isn't open yet. Please check back soon.",
  blocked: "We couldn't add membership to this account. Contact us and we'll sort it out.",
  failed: 'Something went wrong. Please try again.',
};

if (!window.__atJoinBound) {
  window.__atJoinBound = true;
  document.addEventListener('click', onClick);
}

/** @param {MouseEvent} event */
async function onClick(event) {
  const target = event.target instanceof Element ? event.target : null;
  const button = target?.closest('[data-at-join]');
  if (!(button instanceof HTMLButtonElement) || button.getAttribute('aria-busy') === 'true') return;
  event.preventDefault();

  const root = button.closest('[data-at-join-root]');
  const status = root?.querySelector('[data-at-join-status]');
  /** @param {string} text */
  const say = (text) => {
    if (!(status instanceof HTMLElement)) return;
    status.textContent = text;
    status.hidden = !text;
  };

  button.setAttribute('aria-busy', 'true');
  button.disabled = true;
  say(MESSAGES.working);

  let message = MESSAGES.failed;
  try {
    const response = await fetch(button.dataset.atJoin || '/apps/wagner/answers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ join: true }),
    });
    /** @type {{ok?: boolean, member?: string} | null} */
    const data = await response.json().catch(() => null);
    if (response.ok && data?.ok === true && (data.member === 'joining' || data.member === 'member')) {
      try {
        window.sessionStorage.setItem(`${PENDING_PREFIX}${button.dataset.atJoinCustomer || ''}`, String(Date.now()));
      } catch {
        // Storage blocked: the setup notice still shows once Wagner writes the tier.
      }
      window.location.reload();
      return;
    }
    if (response.ok && data?.ok === true) message = data.member === 'guest' ? MESSAGES.blocked : MESSAGES.notOpen;
    // A bare join is 400 while Wagner's flag is off.
    else if (response.status === 400 || response.status === 404) message = MESSAGES.notOpen;
  } catch (error) {
    console.warn('[at-join] join failed', error);
  }

  say(message);
  button.removeAttribute('aria-busy');
  button.disabled = false;
}
