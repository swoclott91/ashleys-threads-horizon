/**
 * Field and button shapes for the Shopify Forms join form inside snippets/at-join-panel.liquid.
 *
 * Shopify Forms draws its fields inside an open shadow root, which theme CSS can't reach. Its
 * colors come from the app block's own settings (text, button background and label, links), so
 * this only adds shape: cream fields, rounded corners and a taller submit button. It appends one
 * <style> to each shadow root found under [data-at-join-form] (the form may render after this
 * runs, so new nodes are watched for 30 s). The rules use element selectors, not the app's
 * generated class names, and read --at-join-field-bg / --at-join-field-ink, which inherit into
 * the shadow root from .at-join-panel. If the app changes its markup, the form keeps the app's
 * own look.
 */
const STYLE_ID = 'at-join-form-style';
const WATCH_MS = 30000;
const watched = new WeakSet();
const CSS = `
  input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]) {
    background: var(--at-join-field-bg, #efe6da) !important;
    color: var(--at-join-field-ink, #174532) !important;
    border: 1px solid transparent !important;
    border-radius: 8px !important;
    min-height: 52px !important;
    box-shadow: none !important;
  }
  input:not([type="checkbox"]):not([type="radio"])::placeholder {
    color: color-mix(in srgb, var(--at-join-field-ink, #174532) 65%, transparent) !important;
    opacity: 1 !important;
  }
  input:not([type="checkbox"]):not([type="radio"]):focus-visible {
    outline: 2px solid var(--at-join-field-bg, #efe6da) !important;
    outline-offset: 2px !important;
  }
  button[type="submit"] {
    min-height: 56px !important;
    border-radius: 10px !important;
    font-size: 1.125rem !important;
    font-weight: 600 !important;
  }
`;

document.querySelectorAll('[data-at-join-form]').forEach((container) => {
  if (!(container instanceof HTMLElement) || container.dataset.atJoinFormStyled) return;
  container.dataset.atJoinFormStyled = '1';
  styleWithin(container);
  const observer = new MutationObserver((records) => {
    for (const record of records) record.addedNodes.forEach((node) => styleWithin(node));
  });
  observer.observe(container, { childList: true, subtree: true });
  window.setTimeout(() => observer.disconnect(), WATCH_MS);
});

/** @param {Node} node */
function styleWithin(node) {
  if (!(node instanceof Element)) return;
  const hosts = node.shadowRoot ? [node] : [];
  node.querySelectorAll('*').forEach((el) => {
    if (el.shadowRoot) hosts.push(el);
  });
  for (const host of hosts) {
    const root = host.shadowRoot;
    if (!root) continue;
    if (!root.getElementById(STYLE_ID)) {
      const style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = CSS;
      root.appendChild(style);
    }
    // Forms can render its fields into the shadow root after it's attached: style nested hosts too.
    root.querySelectorAll('*').forEach((el) => {
      if (el.shadowRoot) styleWithin(el);
    });
    watchRoot(root);
  }
}

/** @param {ShadowRoot} root */
function watchRoot(root) {
  if (watched.has(root)) return;
  watched.add(root);
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      record.addedNodes.forEach((node) => {
        if (node instanceof Element && (node.shadowRoot || node.querySelector('*'))) styleWithin(node);
      });
    }
  });
  observer.observe(root, { childList: true, subtree: true });
  window.setTimeout(() => observer.disconnect(), WATCH_MS);
}
