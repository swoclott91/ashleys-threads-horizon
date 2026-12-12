import { Component } from '@theme/component';
import { ThemeEvents, ZoomMediaSelectedEvent } from '@theme/events';
import { StandardEvents, ProductSelectEvent } from '@shopify/events';

/**
 * A custom element that renders a media gallery.
 *
 * @typedef {object} Refs
 * @property {import('./zoom-dialog').ZoomDialog} [zoomDialogComponent] - The zoom dialog component.
 * @property {import('./slideshow').Slideshow} [slideshow] - The slideshow component.
 * @property {HTMLElement[]} [media] - The media elements.
 *
 * @extends Component<Refs>
 */
export class MediaGallery extends Component {
  connectedCallback() {
    super.connectedCallback();

    const { signal } = this.#controller;
    const target = this.closest('.shopify-section, dialog');

    target?.addEventListener(StandardEvents.productSelect, this.#handleProductSelect, { signal });
    this.refs.zoomDialogComponent?.addEventListener(ThemeEvents.zoomMediaSelected, this.#handleZoomMediaSelected, {
      signal,
    });
  }

  #controller = new AbortController();

  disconnectedCallback() {
    super.disconnectedCallback();

    this.#controller.abort();
  }

  /**
   * Handles a product select event by replacing the current media gallery with a new one.
   *
   * @param {ProductSelectEvent} event - The product select event.
   */
  #handleProductSelect = (event) => {
    if (!(event.target instanceof Element) || event.target.closest('product-card')) return;

    // AT CUSTOM: show the ring spinner over the visible image(s) while the new variant's gallery is
    // fetched, then keep it on each visible new image until that image has loaded. The short delay
    // avoids a flash when the response comes back fast.
    const pendingTimer = setTimeout(() => markLoading(visibleMediaContainers(this)), 150);

    event.promise
      .then(({ detail }) => {
        clearTimeout(pendingTimer);
        if (!detail?.html) return clearLoading(this);

        const { html } = detail;
        const newMediaGallery = html.querySelector('media-gallery');
        if (!newMediaGallery) return clearLoading(this);

        this.replaceWith(newMediaGallery);
        // Mark right away so the spinner doesn't blink off during the swap, then again after two
        // frames in case the slideshow has since scrolled to a different slide.
        waitForVisibleImages(newMediaGallery);
        requestAnimationFrame(() => requestAnimationFrame(() => waitForVisibleImages(newMediaGallery)));
      })
      .catch((error) => {
        clearTimeout(pendingTimer);
        // An abort means a newer selection took over; it manages the spinner from here.
        if (error?.name !== 'AbortError') {
          clearLoading(this);
          console.warn('[media-gallery] Event promise rejected:', error);
        }
      });
  };

  /**
   * Handles the 'zoom-media:selected' event.
   * @param {ZoomMediaSelectedEvent} event - The zoom-media:selected event.
   */
  #handleZoomMediaSelected = async (event) => {
    this.slideshow?.select(event.detail.index, undefined, { animate: false });
  };

  /**
   * Zooms the media gallery.
   *
   * @param {number} index - The index of the media to zoom.
   * @param {PointerEvent} event - The pointer event.
   */
  zoom(index, event) {
    this.refs.zoomDialogComponent?.open(index, event);
  }

  /**
   * Preloads an image.
   * @param {number} index - The index of the media to preload.
   */
  preloadImage(index) {
    const zoomDialogMedia = this.refs.zoomDialogComponent?.refs.media[index];
    if (!zoomDialogMedia) return;

    this.refs.zoomDialogComponent?.loadHighResolutionImage(zoomDialogMedia);
  }

  get slideshow() {
    return this.refs.slideshow;
  }

  get media() {
    return this.refs.media;
  }

  get presentation() {
    return this.dataset.presentation;
  }
}

// AT CUSTOM: gallery loading spinner helpers.
const LOADING_ATTR = 'data-at-media-loading';

/**
 * The gallery's media containers that are on screen and not clipped by the carousel.
 * @param {Element} gallery
 * @returns {HTMLElement[]}
 */
function visibleMediaContainers(gallery) {
  /** @type {HTMLElement[]} */
  const containers = Array.from(gallery.querySelectorAll('.product-media-container'));
  return containers.filter((container) => {
    if (container.closest('dialog:not([open])')) return false;
    const rect = container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return false;
    const clip = (container.closest('slideshow-slides') ?? gallery).getBoundingClientRect();
    const left = Math.max(rect.left, clip.left, 0);
    const right = Math.min(rect.right, clip.right, window.innerWidth);
    const top = Math.max(rect.top, clip.top, 0);
    const bottom = Math.min(rect.bottom, clip.bottom, window.innerHeight);
    // At least a third of the image must be showing.
    return right - left > rect.width / 3 && bottom - top > 0;
  });
}

/** @param {HTMLElement[]} containers */
function markLoading(containers) {
  for (const container of containers) container.setAttribute(LOADING_ATTR, '');
}

/** @param {Element} gallery */
function clearLoading(gallery) {
  for (const el of gallery.querySelectorAll(`[${LOADING_ATTR}]`)) el.removeAttribute(LOADING_ATTR);
}

/**
 * Keeps the spinner on each visible container of a freshly inserted gallery until its image loads.
 * @param {Element} gallery
 */
function waitForVisibleImages(gallery) {
  for (const container of visibleMediaContainers(gallery)) {
    const img = container.querySelector('.product-media img, img');
    if (!(img instanceof HTMLImageElement) || img.complete || container.hasAttribute(LOADING_ATTR)) continue;

    container.setAttribute(LOADING_ATTR, '');
    const done = () => container.removeAttribute(LOADING_ATTR);
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
    setTimeout(done, 10000);
  }
}

if (!customElements.get('media-gallery')) {
  customElements.define('media-gallery', MediaGallery);
}
