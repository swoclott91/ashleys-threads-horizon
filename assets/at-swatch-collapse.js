/**
 * Phones: open and close the product page's folded colour list, and keep the two folded rows
 * steady while the shopper picks colours.
 *
 * The fold itself is CSS (assets/at-pdp.css, fieldset[data-at-fold]): each colour carries a
 * rank (data-at-rank) and the fewest swatches per row at which it still fits in two rows
 * (data-at-mc), so the page loads folded and nothing moves when this script arrives.
 * "All 75 colors" sets data-at-open on the fieldset; "Fewer colors" removes it.
 *
 * The server ranks the selected colour first. The variant picker re-renders (morphs) on every
 * selection, so without this script a pick would re-rank and swap a swatch under the finger.
 * The ranking from page load is kept instead and put back after each re-render; it changes only
 * when the list is folded again, when the selected colour moves to the front (as the server
 * would rank it) and the layout is changing anyway. Writes are skipped when the value is already
 * right, so re-applying doesn't trigger itself again.
 */
const FIELDSETS = '.variant-option--swatches[data-at-fold]';
const LABELS = ':scope > .variant-option__button-label';

/** Fieldsets the shopper opened (by data-option-id), kept across re-renders. */
const opened = new Set();
/** Per fieldset: the colour values in rank order (only ranked colours). */
const rankings = new Map();

const keyOf = (fieldset) => fieldset.dataset.optionId || fieldset.dataset.fieldsetIndex || 'color';
const valueOf = (label) => label.querySelector('input')?.value ?? '';

function setAttr(el, name, value) {
  if (value === null) {
    if (el.hasAttribute(name)) el.removeAttribute(name);
  } else if (el.getAttribute(name) !== value) {
    el.setAttribute(name, value);
  }
}

/** The ranking the server rendered (used once per fieldset, at page load). */
function readRanking(fieldset) {
  return [...fieldset.querySelectorAll(LABELS)]
    .filter((label) => label.hasAttribute('data-at-rank'))
    .sort((a, b) => Number(a.dataset.atRank) - Number(b.dataset.atRank))
    .map(valueOf);
}

function apply(fieldset) {
  const key = keyOf(fieldset);
  if (!rankings.has(key)) rankings.set(key, readRanking(fieldset));
  const ranking = rankings.get(key);

  fieldset.querySelectorAll(LABELS).forEach((label) => {
    const rank = ranking.indexOf(valueOf(label));
    setAttr(label, 'data-at-rank', rank >= 0 ? String(rank) : null);
    setAttr(label, 'data-at-mc', rank >= 0 ? String(Math.floor(rank / 2) + 1) : null);
    setAttr(label, 'data-at-unranked', rank >= 0 ? null : '');
  });

  const open = opened.has(key);
  setAttr(fieldset, 'data-at-open', open ? '' : null);
  const toggle = fieldset.querySelector('[data-at-swatch-toggle]');
  if (!toggle) return;
  setAttr(toggle, 'aria-expanded', String(open));
  const label = toggle.querySelector('[data-at-swatch-toggle-label]');
  const text = open ? toggle.dataset.labelClose : toggle.dataset.labelOpen;
  if (label && text && label.textContent !== text) label.textContent = text;
}

const applyAll = () => document.querySelectorAll(FIELDSETS).forEach(apply);

document.addEventListener('click', (event) => {
  const toggle = event.target instanceof Element ? event.target.closest('[data-at-swatch-toggle]') : null;
  const fieldset = toggle?.closest(FIELDSETS);
  if (!fieldset) return;
  event.preventDefault();
  const key = keyOf(fieldset);
  if (opened.has(key)) {
    opened.delete(key);
    // Folding again: the selected colour leads, like a fresh page load.
    const checked = fieldset.querySelector(`${LABELS.replace(':scope > ', '')} input:checked`)?.value;
    const ranking = rankings.get(key) ?? readRanking(fieldset);
    if (checked) rankings.set(key, [checked, ...ranking.filter((value) => value !== checked)].slice(0, ranking.length));
  } else {
    opened.add(key);
  }
  apply(fieldset);
});

// Re-renders replace attributes synchronously; observers run before the next paint.
const watched = new WeakSet();
const observer = new MutationObserver(() => {
  watch();
  applyAll();
});

function watch() {
  document.querySelectorAll(FIELDSETS).forEach((fieldset) => {
    const root = fieldset.closest('.shopify-section') ?? fieldset.parentElement;
    if (!root || watched.has(root)) return;
    watched.add(root);
    observer.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-at-open', 'aria-expanded', 'data-at-rank', 'data-at-mc', 'data-at-unranked'],
    });
  });
}

watch();
applyAll();
