/**
 * Colour photo gallery shared by the bulk quantity grids:
 *   - assets/at-bulk-grid.js              (one product, "Add multiple colors & sizes")
 *   - assets/at-multi-style-quantities.js (several styles, bulk order page)
 *
 * Photos come from sections/at-bulk-color-gallery.liquid (the colour's variant gallery, 3D
 * included), fetched once per product + colour. The layer covers its positioned parent (the
 * grid or the dialog), so quantities stay put underneath; Escape closes the photos only.
 * Also used by the bundle product page (assets/at-bundle-gallery.js), which can pass several
 * colours to open() and shows them one after another.
 * Styles: .at-bulk-grid__gallery* in assets/at-bulk-gallery.css.
 */

function escapeAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let galleryCount = 0;

/** Gallery layer markup; place it inside a positioned container. */
export function colorGalleryMarkup() {
  const titleId = `at-bulk-gallery-title-${++galleryCount}`;
  return `
  <div class="at-bulk-grid__gallery" data-at-bulk-gallery role="dialog" aria-modal="true" aria-labelledby="${titleId}" hidden>
    <div class="at-bulk-grid__gallery-panel">
      <div class="at-bulk-grid__gallery-head">
        <p class="at-bulk-grid__gallery-title" id="${titleId}" data-at-bulk-gallery-title></p>
        <span class="at-bulk-grid__gallery-count" data-at-bulk-gallery-count></span>
        <button type="button" class="at-bulk-grid__gallery-close" data-at-bulk-gallery-close aria-label="Close photos">&times;</button>
      </div>
      <div class="at-bulk-grid__gallery-stage">
        <button type="button" class="at-bulk-grid__gallery-nav" data-at-bulk-gallery-prev aria-label="Previous photo">&larr;</button>
        <img class="at-bulk-grid__gallery-main" data-at-bulk-gallery-main alt="">
        <span class="at-ring-spinner at-bulk-grid__gallery-spinner" aria-hidden="true"></span>
        <button type="button" class="at-bulk-grid__gallery-nav" data-at-bulk-gallery-next aria-label="Next photo">&rarr;</button>
      </div>
      <div class="at-bulk-grid__gallery-thumbs" data-at-bulk-gallery-thumbs></div>
    </div>
  </div>`;
}

/** Per-colour gallery responses, keyed by product + colour option value id. */
const colorGalleryCache = new Map();

/**
 * Every photo for one colour, or the fallback photo when the request fails.
 * A source that carries its own photos (a set's owner-supplied colour photos) uses them as they are.
 * @param {{ productId: string, productUrl: string, colorId: string, colorName: string, fallback?: string, images?: Array<{ src: string, thumb?: string, alt?: string }> }} source
 * @returns {Promise<Array<{ src: string, thumb?: string, alt?: string, type?: 'model', model?: string }>>}
 */
export async function fetchColorGallery({ productId, productUrl, colorId, colorName, fallback = '', images: own }) {
  if (Array.isArray(own) && own.length) return own;
  const key = `${productId}:${colorId}`;
  if (colorGalleryCache.has(key)) return colorGalleryCache.get(key);
  let images = fallback ? [{ src: fallback, thumb: fallback, alt: colorName }] : [];
  try {
    const url = new URL(productUrl, window.location.origin);
    url.searchParams.set('sections', 'at-bulk-color-gallery');
    url.searchParams.set('option_values', colorId);
    const response = await fetch(url);
    if (response.ok) {
      const html = (await response.json())['at-bulk-color-gallery'] || '';
      const script = new DOMParser().parseFromString(html, 'text/html').querySelector('[data-at-bulk-color-gallery]');
      const data = script ? JSON.parse(script.textContent) : null;
      // Shopify falls back to another colour when the requested one is gone; only trust a match.
      if (data && data.color === colorName && Array.isArray(data.images) && data.images.length) images = data.images;
    }
  } catch (error) {
    console.warn('[at-bulk-gallery] colour gallery failed', error);
  }
  // Only cache real answers; a failed request can be retried by opening the colour again.
  if (images.length) colorGalleryCache.set(key, images);
  return images;
}

/**
 * Shopify's 3D controls stylesheet. The product page links it from the media gallery
 * (same id); other pages, such as the bulk order page, need it added here.
 */
function ensureModelViewerStyles() {
  if (document.getElementById('ModelViewerStyle')) return;
  const link = document.createElement('link');
  link.id = 'ModelViewerStyle';
  link.rel = 'stylesheet';
  link.href = 'https://cdn.shopify.com/shopifycloud/model-viewer-ui/assets/v1.0/model-viewer-ui.css';
  document.head.append(link);
}

/**
 * Wire a gallery layer made from colorGalleryMarkup().
 * @param {HTMLElement} gallery
 * A source with `colors` (each { productId, productUrl, colorId, colorName, fallback }) shows
 * every listed colour in turn, titled "<title> · <colour>"; otherwise it is one colour.
 * @returns {{ open: (source: { title: string, productId?: string, productUrl?: string, colorId?: string, colorName?: string, fallback?: string, colors?: Array<object> }, trigger?: HTMLElement | null) => Promise<void>, close: () => void }}
 */
/**
 * Garment-only photos (flat lays, then ghost-mannequin shots) before model photos, keeping each
 * group's order. Alt text holds the supplier file name or a label: "flat_front" or "_f_fl" is a
 * front flat, "flat" or "_b_fl" another flat, "form_front" a ghost mannequin.
 * @param {Array<{ alt?: string, type?: string }>} images
 */
export function garmentFirst(images) {
  const rank = (image) => {
    if (image.type === 'model') return 3;
    const alt = (image.alt || '').toLowerCase();
    if (alt.includes('flat_front') || alt.includes('_f_fl')) return 0;
    if (alt.includes('flat') || alt.includes('_b_fl')) return 1;
    if (alt.includes('form_front')) return 2;
    return 3;
  };
  return images.map((image, i) => ({ image, i, r: rank(image) })).sort((a, b) => a.r - b.r || a.i - b.i).map((entry) => entry.image);
}

export function createColorGallery(gallery) {
  const main = gallery.querySelector('[data-at-bulk-gallery-main]');
  const thumbs = gallery.querySelector('[data-at-bulk-gallery-thumbs]');
  const title = gallery.querySelector('[data-at-bulk-gallery-title]');
  const counter = gallery.querySelector('[data-at-bulk-gallery-count]');
  const stage = gallery.querySelector('.at-bulk-grid__gallery-stage');
  let images = [];
  let index = 0;
  let returnFocus = null;
  let request = 0;

  // Theme ring spinner over the stage while the photo list or the current photo is loading.
  const setPending = (pending) => stage.classList.toggle('is-pending', pending);
  main.addEventListener('load', () => setPending(false));
  main.addEventListener('error', () => setPending(false));

  /** 3D items use Shopify's model-viewer (same loader as the product page gallery). */
  const showModel = (item) => {
    ensureModelViewerStyles();
    let viewer = stage.querySelector('model-viewer');
    if (!viewer) {
      viewer = document.createElement('model-viewer');
      viewer.className = 'at-bulk-grid__gallery-model';
      viewer.setAttribute('camera-controls', '');
      viewer.setAttribute('auto-rotate', '');
      viewer.setAttribute('interaction-prompt', 'none');
      // Same feature version as Shopify's model_viewer_tag on the product gallery.
      viewer.setAttribute('data-shopify-feature', '1.12');
      main.after(viewer);
    }
    if (!customElements.get('model-viewer')) {
      window.Shopify?.loadFeatures?.([{ name: 'model-viewer', version: '1.12', onLoad: () => {} }]);
    }
    viewer.setAttribute('poster', item.src);
    viewer.setAttribute('src', item.model);
    viewer.setAttribute('alt', item.alt || title.textContent);
    // Shopify's ModelViewerUI brings in the model-viewer element itself when attached (as media.js does).
    const attach = () => {
      if (!viewer.isConnected || viewer.dataset.atUi || !window.Shopify?.ModelViewerUI) return;
      viewer.dataset.atUi = 'true';
      try {
        new window.Shopify.ModelViewerUI(viewer);
      } catch (error) {
        console.warn('[at-bulk-gallery] 3D viewer failed', error);
      }
    };
    if (window.Shopify?.ModelViewerUI) attach();
    else window.Shopify?.loadFeatures?.([{ name: 'model-viewer-ui', version: '1.0', onLoad: (errors) => !errors && attach() }]);
  };

  const show = (next) => {
    if (!images.length) return;
    index = (next + images.length) % images.length;
    const item = images[index];
    const isModel = item.type === 'model' && item.model;
    stage.classList.toggle('is-model', !!isModel);
    if (isModel) showModel(item);
    else stage.querySelector('model-viewer')?.remove();
    if (item.caption) title.textContent = item.caption;
    main.src = item.src;
    setPending(!isModel && !main.complete);
    main.alt = item.alt || title.textContent;
    counter.textContent = images.length > 1 ? `${index + 1} / ${images.length}` : '';
    thumbs.querySelectorAll('button').forEach((button, i) => button.setAttribute('aria-current', String(i === index)));
  };

  const close = () => {
    if (gallery.hidden) return;
    request++;
    gallery.hidden = true;
    setPending(false);
    stage.querySelector('model-viewer')?.remove();
    stage.classList.remove('is-model');
    if (returnFocus?.isConnected) returnFocus.focus();
  };

  const open = async (source, trigger = null) => {
    const current = ++request;
    returnFocus = trigger;
    title.textContent = source.title || source.colorName;
    images = [];
    thumbs.innerHTML = '';
    counter.textContent = '';
    main.removeAttribute('src');
    main.alt = '';
    setPending(true);
    gallery.hidden = false;
    gallery.querySelector('[data-at-bulk-gallery-close]').focus();
    gallery.classList.add('is-loading');
    const fallback = source.fallback || source.colors?.[0]?.fallback;
    if (fallback) {
      main.src = fallback;
      if (main.complete) setPending(false);
    }
    let loaded;
    // Bundle pages ask for garment-only photos first (snippets/at-bundle-photo-data).
    const order = (set, color) => (color?.garmentFirst && !color.images?.length ? garmentFirst(set) : set);
    if (Array.isArray(source.colors) && source.colors.length) {
      const sets = await Promise.all(source.colors.map((color) => fetchColorGallery(color)));
      loaded = sets.flatMap((set, i) => {
        const caption = [source.title, source.colors[i].colorName].filter(Boolean).join(' · ');
        return order(set, source.colors[i]).map((image) => ({ ...image, caption }));
      });
    } else {
      loaded = order(await fetchColorGallery(source), source);
    }
    if (current !== request) return;
    images = loaded;
    gallery.classList.remove('is-loading');
    thumbs.innerHTML = images.length > 1
      ? images
          .map(
            (image, i) =>
              `<button type="button" class="at-bulk-grid__gallery-thumb" data-at-bulk-gallery-index="${i}" aria-label="${image.type === 'model' ? '3D view' : 'Photo'} ${i + 1} of ${images.length}"><img src="${escapeAttr(image.thumb || image.src)}" alt="" loading="lazy">${image.type === 'model' ? '<span class="at-bulk-grid__gallery-3d" aria-hidden="true">3D</span>' : ''}</button>`
          )
          .join('')
      : '';
    show(0);
  };

  gallery.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    // Clicks inside the photos stay here, so the surrounding dialog does not act on them.
    event.stopPropagation();
    if (target.closest('[data-at-bulk-gallery-close]') || target === gallery) close();
    else if (target.closest('[data-at-bulk-gallery-prev]')) show(index - 1);
    else if (target.closest('[data-at-bulk-gallery-next]')) show(index + 1);
    else {
      const thumb = target.closest('[data-at-bulk-gallery-index]');
      if (thumb) show(Number(thumb.dataset.atBulkGalleryIndex));
    }
  });

  gallery.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      // Close the photos only; keep the bulk dialog (and the quantities in it) open.
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (event.key === 'ArrowLeft') show(index - 1);
    else if (event.key === 'ArrowRight') show(index + 1);
  });

  return { open, close };
}
