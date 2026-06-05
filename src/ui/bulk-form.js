import { saveAs } from 'file-saver';
import { MAX_BULK, parseBulkLines, generateSequentialLines } from '../generation/options.js';
import { generateBatch, getOptionsFromForm } from '../generation/batch.js';
import { buildZip } from '../export/zip.js';
import { debounce, bindRange } from '../utils/debounce.js';
import { initSubTabs } from './tabs.js';
import { setBulkItems, getBulkItems, clearBulkGrid } from './bulk-grid.js';
import { parseCsvFile, parseJsonFile, extractColumn } from '../bulk/parse-upload.js';
import { toDataUrl } from '../generation/batch.js';

const bulkLines = document.getElementById('bulk-lines');
const bulkLineCount = document.getElementById('bulk-line-count');
const formBulk = document.getElementById('form-bulk');
const bulkProgress = document.getElementById('bulk-progress');
const bulkProgressFill = document.getElementById('bulk-progress-fill');
const bulkProgressText = document.getElementById('bulk-progress-text');
const bulkResults = document.getElementById('bulk-results');
const bulkDownloadZip = document.getElementById('bulk-download-zip');
const bulkGenerateBtn = document.getElementById('bulk-generate-btn');
const bulkLivePreview = document.getElementById('bulk-live-preview');
const bulkLiveFrame = document.getElementById('bulk-live-frame');
const bulkColumnSelect = document.getElementById('bulk-column');
const uploadStatus = document.getElementById('bulk-upload-status');

/** @type {Record<string, string>[]} */
let uploadedRows = [];
/** @type {string[]} */
let uploadedHeaders = [];

function getBulkOptions() {
  const size = Number(document.getElementById('bulk-size').value);
  const fg = document.getElementById('bulk-fg').value;
  const bg = document.getElementById('bulk-bg').value;
  const ecc = document.getElementById('bulk-ecc').value;
  return getOptionsFromForm(size, fg, bg, ecc);
}

function getActiveLines() {
  const activeSubtab = document.querySelector('.bulk-input [data-subtab].subtabs__btn--active');
  const mode = activeSubtab?.dataset.subtab ?? 'paste';

  if (mode === 'sequential') {
    const prefix = document.getElementById('seq-prefix').value;
    const suffix = document.getElementById('seq-suffix').value;
    const start = Number(document.getElementById('seq-start').value) || 1;
    const count = Number(document.getElementById('seq-count').value) || 0;
    const template = document.getElementById('seq-template').value.trim();
    return generateSequentialLines(prefix, start, count, suffix, template || null);
  }

  if (mode === 'upload' && uploadedRows.length > 0) {
    const col = bulkColumnSelect?.value ?? uploadedHeaders[0];
    return extractColumn(uploadedRows, col);
  }

  return parseBulkLines(bulkLines.value);
}

async function renderBulkFirstLinePreview() {
  const lines = getActiveLines();
  if (lines.length === 0) {
    bulkLivePreview.hidden = true;
    bulkLiveFrame.innerHTML = '';
    return;
  }

  bulkLivePreview.hidden = false;
  bulkLiveFrame.innerHTML = '<span class="preview-card__placeholder">…</span>';

  try {
    const dataUrl = await toDataUrl(lines[0], getBulkOptions());
    bulkLiveFrame.innerHTML = `<img src="${dataUrl}" alt="Preview of first line" width="96" height="96" />`;
  } catch {
    bulkLiveFrame.innerHTML =
      '<span class="preview-card__placeholder">First line too long</span>';
  }
}

const scheduleBulkFirstPreview = debounce(renderBulkFirstLinePreview, 300);

function updateLineCount() {
  const lines = getActiveLines();
  const count = lines.length;
  bulkLineCount.textContent =
    count === 0
      ? '0 lines'
      : count > MAX_BULK
        ? `${count} lines (max ${MAX_BULK} client-side — server jobs coming soon)`
        : `${count} line${count === 1 ? '' : 's'}`;
  bulkLineCount.style.color = count > MAX_BULK ? '#dc2626' : '';
  scheduleBulkFirstPreview();
}

async function handleFileUpload(file) {
  const ext = file.name.split('.').pop()?.toLowerCase();
  let parsed;
  if (ext === 'csv') parsed = await parseCsvFile(file);
  else if (ext === 'json') parsed = await parseJsonFile(file);
  else throw new Error('Upload CSV or JSON files');

  uploadedRows = parsed.rows;
  uploadedHeaders = parsed.headers;
  if (bulkColumnSelect) {
    bulkColumnSelect.innerHTML = uploadedHeaders
      .map((h) => `<option value="${h}">${h}</option>`)
      .join('');
  }
  if (uploadStatus) {
    uploadStatus.textContent = `Loaded ${uploadedRows.length} rows from ${file.name}`;
  }
  updateLineCount();
}

export function initBulkForm() {
  bindRange('bulk-size', 'bulk-size-value');
  bindRange('bulk-zoom', 'bulk-zoom-value');

  const bulkInput = document.querySelector('.bulk-input');
  if (bulkInput) initSubTabs(bulkInput, updateLineCount);

  bulkLines.addEventListener('input', updateLineCount);
  ['bulk-size', 'bulk-fg', 'bulk-bg', 'bulk-ecc'].forEach((id) => {
    document.getElementById(id).addEventListener('input', scheduleBulkFirstPreview);
    document.getElementById(id).addEventListener('change', scheduleBulkFirstPreview);
  });

  ['seq-prefix', 'seq-suffix', 'seq-start', 'seq-count', 'seq-template'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', updateLineCount);
  });

  bulkColumnSelect?.addEventListener('change', updateLineCount);

  document.getElementById('bulk-file')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await handleFileUpload(file);
    } catch (err) {
      alert(err.message);
    }
  });

  document.getElementById('bulk-sample').addEventListener('click', () => {
    bulkLines.value = Array.from({ length: 10 }, (_, i) => `https://example.com/product/${i + 1}`).join('\n');
    updateLineCount();
  });

  document.getElementById('bulk-clear').addEventListener('click', () => {
    bulkLines.value = '';
    uploadedRows = [];
    uploadedHeaders = [];
    if (uploadStatus) uploadStatus.textContent = '';
    clearBulkGrid();
    bulkResults.hidden = true;
    bulkProgress.hidden = true;
    bulkLivePreview.hidden = true;
    bulkDownloadZip.disabled = true;
    updateLineCount();
  });

  formBulk.addEventListener('submit', async (e) => {
    e.preventDefault();

    const lines = getActiveLines();
    if (lines.length === 0) {
      alert('Add at least one line of content.');
      return;
    }
    if (lines.length > MAX_BULK) {
      alert(`Maximum ${MAX_BULK} codes per client-side batch. You have ${lines.length} lines.`);
      return;
    }

    const prefix = document.getElementById('bulk-prefix').value.trim() || 'qr';
    const options = getBulkOptions();

    bulkGenerateBtn.disabled = true;
    bulkDownloadZip.disabled = true;
    bulkProgress.hidden = false;
    bulkResults.hidden = false;
    clearBulkGrid();

    const artifacts = await generateBatch(lines, options, prefix, (done, total) => {
      bulkProgressFill.style.width = `${Math.round((done / total) * 100)}%`;
      bulkProgressText.textContent = `Previewing ${done} of ${total}…`;
    });

    setBulkItems(
      artifacts.map((a) => ({ ...a, options })),
    );

    bulkProgress.hidden = true;
    bulkGenerateBtn.disabled = false;
    bulkDownloadZip.disabled = artifacts.length === 0;
    bulkResults.hidden = artifacts.length === 0;

    if (artifacts.length < lines.length) {
      bulkProgressText.textContent = `Done — ${artifacts.length} of ${lines.length} previewed.`;
      bulkProgress.hidden = false;
    }
  });

  bulkDownloadZip.addEventListener('click', async () => {
    const artifacts = getBulkItems();
    if (artifacts.length === 0) return;

    bulkDownloadZip.disabled = true;
    bulkDownloadZip.textContent = 'Building ZIP…';

    const blob = await buildZip(artifacts);
    const prefix = document.getElementById('bulk-prefix').value.trim() || 'qr';
    saveAs(blob, `${prefix}-codes-${artifacts.length}.zip`);

    bulkDownloadZip.disabled = false;
    bulkDownloadZip.textContent = 'Download ZIP';
  });

  updateLineCount();
}
