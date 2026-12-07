/**
 * Bundle product page: garment photos.
 *
 * Any `.at-bundle-photos` button carries `data-at-bundle-photos` (JSON from
 * snippets/at-bundle-photo-data.liquid, one entry per included colour) and
 * `data-at-bundle-photos-title`.
 *   - Hover or keyboard focus (desktop with a pointer that hovers): a small preview of each
 *     included colour, from image URLs already in the page (no request). Buttons with
 *     `data-at-bundle-photos-no-preview` skip it.
 *   - Click or tap: the shared colour gallery (assets/at-bulk-gallery.js) in a modal <dialog>,
 *     showing every photo of every listed colour, one colour after another.
 *
 * Also: the picker heading's "Size guide" link (`data-at-bundle-size-guide`) opens the fit
 * guide block's "Fit notes & measurements" and scrolls to it.
 *
 * Context only: nothing here touches the variant picker's inputs, the selected variant or the
 * cart. Listeners are delegated from the document, so they keep working after the variant
 * picker re-renders. Styles: assets/at-bundle-pdp.css and assets/at-bulk-gallery.css.
 */
import { colorGalleryMarkup, createColorGallery } from '@theme/at-bulk-gallery';

const TRIGGER = '.at-bundle-photos';
const HOVER_QUERY = '(min-width: 750px) and (any-hover: hover)';
const MAX_PREVIEW = 4;

/** @param {Element | null} element */
function readPhotos(element) {
  try {
    const colors = JSON.parse(element?.getAttribute('data-at-bundle-photos') || '[]');
    return Array.isArray(colors) ? colors.filter((color) => color && color.colorId) : [];
  } catch {
    return [];
  }
}

/* ---------------------------------------------------------------- gallery */

/** @type {{ dialog: HTMLDialogElement, gallery: ReturnType<typeof createColorGallery> } | null} */
let galleryHost = null;

function getGallery() {
  if (galleryHost) return galleryHost;
  const dialog = document.createElement('dialog');
  dialog.className = 'at-bundle-gallery-dialog';
  dialog.setAttribute('aria-label', 'Garment photos');
  dialog.innerHTML = colorGalleryMarkup();
  document.body.append(dialog);
  const layer = /** @type {HTMLElement} */ (dialog.querySelector('[data-at-bulk-gallery]'));
  const gallery = createColorGallery(layer);

  // The gallery hides its layer to close (close button, backdrop, Escape); close the dialog with it.
  new MutationObserver(() => {
    if (layer.hidden && dialog.open) dialog.close();
  }).observe(layer, { attributes: true, attributeFilter: ['hidden'] });
  // Escape reaching the dialog itself (focus outside the layer) closes through the gallery.
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    gallery.close();
  });

  galleryHost = { dialog, gallery };
  return galleryHost;
}

/** @param {HTMLElement} trigger */
function openGallery(trigger) {
  const colors = readPhotos(trigger);
  if (!colors.length) return;
  hidePreview();
  const { dialog, gallery } = getGallery();
  if (!dialog.open) dialog.showModal();
  const title = trigger.getAttribute('data-at-bundle-photos-title') || '';
  gallery.open(colors.length === 1 ? { ...colors[0], title: `${title} · ${colors[0].colorName}` } : { title, colors }, trigger);
}

document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  const trigger = target?.closest(TRIGGER);
  if (!(trigger instanceof HTMLElement)) return;
  event.preventDefault();
  openGallery(trigger);
});

/* ---------------------------------------------------------------- preview */

/** @type {HTMLElement | null} */
let preview = null;
/** @type {HTMLElement | null} */
let previewTrigger = null;

function getPreview() {
  if (preview) return preview;
  preview = document.createElement('div');
  preview.className = 'at-bundle-preview';
  preview.setAttribute('popover', 'manual');
  preview.setAttribute('aria-hidden', 'true');
  document.body.append(preview);
  return preview;
}

function hidePreview() {
  if (preview?.matches(':popover-open')) preview.hidePopover();
  previewTrigger = null;
  window.removeEventListener('scroll', hidePreview, true);
  window.removeEventListener('resize', hidePreview);
}

/** @param {HTMLElement} trigger */
function showPreview(trigger) {
  if (previewTrigger === trigger) return;
  const colors = readPhotos(trigger).filter((color) => color.thumb).slice(0, MAX_PREVIEW);
  if (!colors.length) return;
  const panel = getPreview();
  if (!panel.showPopover) return;
  hidePreview();

  const title = trigger.getAttribute('data-at-bundle-photos-title') || '';
  panel.replaceChildren();
  panel.style.setProperty('--at-preview-count', String(colors.length));
  const strip = document.createElement('span');
  strip.className = 'at-bundle-preview__media';
  for (const color of colors) {
    const figure = document.createElement('span');
    figure.className = 'at-bundle-preview__item';
    // Theme ring spinner until the thumbnail arrives (same as the swatch hover preview).
    const frame = document.createElement('span');
    frame.className = 'at-bundle-preview__frame';
    const spinner = document.createElement('span');
    spinner.className = 'at-ring-spinner';
    const image = document.createElement('img');
    const loaded = () => frame.classList.add('is-loaded');
    image.addEventListener('load', loaded, { once: true });
    image.addEventListener('error', loaded, { once: true });
    image.alt = '';
    image.width = 160;
    image.height = 160;
    image.decoding = 'async';
    image.src = color.thumb;
    if (image.complete) loaded();
    frame.append(spinner, image);
    const name = document.createElement('span');
    name.className = 'at-bundle-preview__color';
    name.textContent = colors.length > 1 && color.quantity > 1 ? `${color.quantity} ${color.colorName}` : color.colorName;
    figure.append(frame, name);
    strip.append(figure);
  }
  const caption = document.createElement('span');
  caption.className = 'at-bundle-preview__title';
  caption.textContent = title;
  const hint = document.createElement('span');
  hint.className = 'at-bundle-preview__hint';
  hint.textContent = 'Click for all photos';
  panel.append(strip, caption, hint);

  panel.showPopover();
  previewTrigger = trigger;

  const anchor = trigger.getBoundingClientRect();
  const { width, height } = panel.getBoundingClientRect();
  const { clientWidth, clientHeight } = document.documentElement;
  const gap = 8;
  const above = anchor.top - height - gap;
  const below = anchor.bottom + gap;
  if (above < gap && below + height > clientHeight - gap) {
    hidePreview();
    return;
  }
  const left = Math.max(gap, Math.min(anchor.left + (anchor.width - width) / 2, clientWidth - width - gap));
  panel.style.left = `${left}px`;
  panel.style.top = `${above >= gap ? above : below}px`;
  window.addEventListener('scroll', hidePreview, { capture: true, passive: true });
  window.addEventListener('resize', hidePreview);
}

/** @param {Event} event */
function previewTarget(event) {
  const target = event.target instanceof Element ? event.target : null;
  const trigger = target?.closest(TRIGGER);
  if (!(trigger instanceof HTMLElement) || trigger.hasAttribute('data-at-bundle-photos-no-preview')) return null;
  return trigger;
}

document.addEventListener('pointerover', (event) => {
  if (event.pointerType === 'touch' || !window.matchMedia(HOVER_QUERY).matches) return;
  const trigger = previewTarget(event);
  if (trigger) showPreview(trigger);
});

document.addEventListener('pointerout', (event) => {
  if (!previewTrigger) return;
  const to = event.relatedTarget instanceof Node ? event.relatedTarget : null;
  if (to && previewTrigger.contains(to)) return;
  if (event.target instanceof Node && previewTrigger.contains(event.target)) hidePreview();
});

document.addEventListener('focusin', (event) => {
  if (!window.matchMedia(HOVER_QUERY).matches) return;
  const trigger = previewTarget(event);
  if (trigger && trigger.matches(':focus-visible')) showPreview(trigger);
});

document.addEventListener('focusout', (event) => {
  if (previewTrigger && event.target === previewTrigger) hidePreview();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && previewTrigger) hidePreview();
});

/* ------------------------------------------------------------- size guide */

document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  const link = target?.closest('[data-at-bundle-size-guide]');
  if (!link) return;
  const guide = document.getElementById('at-bundle-fit');
  if (!guide) return;
  event.preventDefault();
  const details = guide.querySelector('details');
  if (details) details.open = true;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  guide.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  const focusTarget = details?.querySelector('summary') || guide;
  focusTarget.focus({ preventScroll: true });
});
