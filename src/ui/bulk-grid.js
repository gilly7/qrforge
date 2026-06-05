import { openPreview } from './lightbox.js';

/** @type {{ dataUrl: string, label: string, filename: string, payload?: string, options?: object }[]} */
let allItems = [];
let filteredItems = [];
let thumbSize = 72;
let virtualObserver = null;

const bulkGrid = document.getElementById('bulk-grid');
const bulkGridViewport = document.getElementById('bulk-grid-viewport');
const bulkCountEl = document.getElementById('bulk-count');
const bulkFilterEl = document.getElementById('bulk-filter');
const bulkZoomEl = document.getElementById('bulk-zoom');

function renderVisibleItems() {
  if (!bulkGrid || !bulkGridViewport) return;
  const filter = bulkFilterEl?.value?.toLowerCase() ?? '';
  filteredItems = filter
    ? allItems.filter((item) => item.label.toLowerCase().includes(filter))
    : allItems;

  bulkCountEl.textContent = String(filteredItems.length);
  bulkGrid.innerHTML = '';
  bulkGrid.style.setProperty('--thumb-size', `${thumbSize}px`);

  const fragment = document.createDocumentFragment();
  const maxRender = Math.min(filteredItems.length, 500);
  for (let i = 0; i < maxRender; i++) {
    fragment.appendChild(createBulkGridItem(filteredItems[i]));
  }
  if (filteredItems.length > maxRender) {
    const more = document.createElement('p');
    more.className = 'bulk-grid__more';
    more.textContent = `Showing ${maxRender} of ${filteredItems.length} — refine search to narrow results`;
    fragment.appendChild(more);
  }
  bulkGrid.appendChild(fragment);
}

function createBulkGridItem(item) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'bulk-item';
  el.title = `Preview: ${item.label}`;
  el.style.setProperty('--item-thumb', `${thumbSize}px`);
  el.innerHTML = `<img src="${item.dataUrl}" alt="" width="${thumbSize}" height="${thumbSize}" /><span>${escapeHtml(item.label)}</span>`;
  el.addEventListener('click', () => openPreview(item));
  return el;
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function setBulkItems(items) {
  allItems = items;
  renderVisibleItems();
}

export function getBulkItems() {
  return allItems;
}

export function clearBulkGrid() {
  allItems = [];
  filteredItems = [];
  if (bulkGrid) bulkGrid.innerHTML = '';
  if (bulkCountEl) bulkCountEl.textContent = '0';
}

export function initBulkGrid() {
  bulkFilterEl?.addEventListener('input', renderVisibleItems);
  bulkZoomEl?.addEventListener('input', () => {
    thumbSize = Number(bulkZoomEl.value);
    const zoomLabel = document.getElementById('bulk-zoom-value');
    if (zoomLabel) zoomLabel.textContent = `${thumbSize}px`;
    renderVisibleItems();
  });

  if (bulkGridViewport && 'IntersectionObserver' in window) {
    virtualObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle('bulk-item--visible', entry.isIntersecting);
        }
      },
      { root: bulkGridViewport, rootMargin: '100px' },
    );
  }
}
