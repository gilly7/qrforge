import { initTabs } from './ui/tabs.js';
import { initLightbox } from './ui/lightbox.js';
import { initSingleForm } from './ui/single-form.js';
import { initBulkForm } from './ui/bulk-form.js';
import { initBulkGrid } from './ui/bulk-grid.js';
import { initDesignPanel } from './design/styling.js';
import { initLibraryPanel } from './ui/library-panel.js';
import { initScannerPanel } from './ui/scanner-panel.js';
import { getSinglePayload } from './ui/single-form.js';

initTabs('.tabs__btn', {
  single: document.getElementById('panel-single'),
  bulk: document.getElementById('panel-bulk'),
  design: document.getElementById('panel-design'),
  library: document.getElementById('panel-library'),
  scanner: document.getElementById('panel-scanner'),
});

initLightbox();
initSingleForm();
initBulkForm();
initBulkGrid();
initDesignPanel();
initLibraryPanel();
initScannerPanel();

document.getElementById('library-save-current')?.addEventListener('click', () => {
  const payloadEl = document.getElementById('save-payload');
  if (payloadEl && !payloadEl.value) {
    payloadEl.value = getSinglePayload();
  }
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}
