import { saveAs } from 'file-saver';
import { exportArtifact } from '../export/formats.js';

/** @type {{ dataUrl: string, label: string, filename: string, payload?: string, options?: object } | null} */
let lightboxItem = null;

const previewModal = document.getElementById('preview-modal');
const lightboxImage = document.getElementById('lightbox-image');
const lightboxContent = document.getElementById('lightbox-content');
const lightboxDownload = document.getElementById('lightbox-download');
const formatSelect = document.getElementById('lightbox-format');

export function openPreview(item) {
  lightboxItem = item;
  lightboxImage.src = item.dataUrl;
  lightboxImage.width = 360;
  lightboxContent.textContent = item.label;
  lightboxDownload.disabled = false;
  if (formatSelect) formatSelect.value = 'png';
  previewModal.showModal();
}

function closePreview() {
  previewModal.close();
  lightboxItem = null;
}

export function initLightbox() {
  document.getElementById('lightbox-close').addEventListener('click', closePreview);
  document.getElementById('lightbox-close-btn').addEventListener('click', closePreview);
  previewModal.addEventListener('click', (e) => {
    if (e.target === previewModal) closePreview();
  });
  lightboxDownload.addEventListener('click', async () => {
    if (!lightboxItem) return;
    const format = /** @type {'png'|'svg'|'pdf'} */ (formatSelect?.value ?? 'png');
    const baseName = lightboxItem.filename.replace(/\.png$/i, '');
    const { blob, filename } = await exportArtifact(
      lightboxItem.dataUrl,
      baseName,
      format,
      lightboxItem.payload ?? lightboxItem.label,
      lightboxItem.options ?? { width: 320, margin: 2 },
    );
    saveAs(blob, filename);
  });
}
