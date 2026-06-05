import { saveAs } from 'file-saver';
import { QR_TYPES, encodePayload, defaultFields, payloadSummary } from '../qr-types/index.js';
import { toDataUrl, getOptionsFromForm } from '../generation/batch.js';
import { exportArtifact } from '../export/formats.js';
import { debounce, bindRange } from '../utils/debounce.js';
import { openPreview } from './lightbox.js';
import { getDesignOptions, applyDesignToDataUrl } from '../design/styling.js';

let currentType = 'url';
/** @type {Record<string, string | boolean>} */
let fieldValues = defaultFields('url');
/** @type {string | null} */
let singleDataUrl = null;
let singlePayload = '';

const formSingle = document.getElementById('form-single');
const singlePreview = document.getElementById('single-preview');
const typeSelect = document.getElementById('single-type');
const fieldsContainer = document.getElementById('single-type-fields');

function renderTypeFields() {
  const type = QR_TYPES.find((t) => t.id === currentType);
  if (!type || !fieldsContainer) return;

  fieldsContainer.innerHTML = type.fields
    .map((f) => {
      const id = `single-field-${f.key}`;
      const val = fieldValues[f.key] ?? '';
      if (f.type === 'textarea') {
        return `<label class="field"><span class="field__label">${f.label}</span><textarea class="field__input" id="${id}" data-key="${f.key}" rows="3" placeholder="${f.placeholder ?? ''}">${escapeAttr(String(val))}</textarea></label>`;
      }
      if (f.type === 'checkbox') {
        const checked = val === true || val === 'true' ? 'checked' : '';
        return `<label class="field field--checkbox"><input type="checkbox" id="${id}" data-key="${f.key}" ${checked} /><span class="field__label">${f.label}</span></label>`;
      }
      return `<label class="field"><span class="field__label">${f.label}</span><input class="field__text" type="${f.type ?? 'text'}" id="${id}" data-key="${f.key}" value="${escapeAttr(String(val))}" placeholder="${f.placeholder ?? ''}" ${f.required ? 'required' : ''} /></label>`;
    })
    .join('');

  fieldsContainer.querySelectorAll('[data-key]').forEach((el) => {
    const key = el.dataset.key;
    el.addEventListener('input', () => {
      if (el.type === 'checkbox') fieldValues[key] = el.checked;
      else fieldValues[key] = el.value;
      scheduleSinglePreview();
    });
    el.addEventListener('change', () => {
      if (el.type === 'checkbox') fieldValues[key] = el.checked;
      else fieldValues[key] = el.value;
      scheduleSinglePreview();
    });
  });
}

function escapeAttr(str) {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function readFieldsFromDom() {
  fieldsContainer?.querySelectorAll('[data-key]').forEach((el) => {
    const key = el.dataset.key;
    if (el.type === 'checkbox') fieldValues[key] = el.checked;
    else fieldValues[key] = el.value;
  });
}

function getSingleOptions() {
  const size = Number(document.getElementById('single-size').value);
  const fg = document.getElementById('single-fg').value;
  const bg = document.getElementById('single-bg').value;
  const ecc = document.getElementById('single-ecc').value;
  return getOptionsFromForm(size, fg, bg, ecc);
}

async function renderSingle() {
  readFieldsFromDom();
  singlePayload = encodePayload(currentType, fieldValues);
  const summary = payloadSummary(currentType, fieldValues);

  if (!singlePayload) {
    singlePreview.innerHTML =
      '<p class="preview-card__placeholder">Fill in fields to see your QR code</p>';
    singleDataUrl = null;
    setDownloadDisabled(true);
    return;
  }

  const options = getSingleOptions();
  const design = getDesignOptions();

  try {
    let dataUrl = await toDataUrl(singlePayload, options);
    if (design.enabled) {
      dataUrl = await applyDesignToDataUrl(singlePayload, options, design);
    }
    singleDataUrl = dataUrl;
    const displaySize = Math.min(options.width, 280);
    const alt = summary || 'QR code preview';
    singlePreview.innerHTML = `<img src="${dataUrl}" alt="${escapeAttr(alt)}" width="${displaySize}" height="${displaySize}" />`;
    setDownloadDisabled(false);
  } catch (err) {
    singlePreview.innerHTML = `<p class="preview-card__placeholder">Could not generate: ${err.message}</p>`;
    singleDataUrl = null;
    setDownloadDisabled(true);
  }
}

function setDownloadDisabled(disabled) {
  document.getElementById('single-download-png').disabled = disabled;
  document.getElementById('single-download-svg').disabled = disabled;
  document.getElementById('single-download-pdf').disabled = disabled;
}

const scheduleSinglePreview = debounce(renderSingle, 200);

export function initSingleForm() {
  bindRange('single-size', 'single-size-value');

  if (typeSelect) {
    typeSelect.innerHTML = QR_TYPES.map((t) => `<option value="${t.id}">${t.label}</option>`).join('');
    typeSelect.addEventListener('change', () => {
      currentType = typeSelect.value;
      fieldValues = defaultFields(currentType);
      renderTypeFields();
      scheduleSinglePreview();
    });
  }

  renderTypeFields();

  formSingle.addEventListener('submit', (e) => e.preventDefault());
  ['input', 'change'].forEach((ev) => {
    formSingle.addEventListener(ev, (e) => {
      if (e.target.closest('#form-single')) scheduleSinglePreview();
    }, true);
  });

  singlePreview.addEventListener('click', () => {
    if (!singleDataUrl) return;
    openPreview({
      dataUrl: singleDataUrl,
      label: singlePayload,
      filename: 'qr-code.png',
      payload: singlePayload,
      options: getSingleOptions(),
    });
  });

  singlePreview.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      singlePreview.click();
    }
  });

  async function downloadFormat(format) {
    if (!singleDataUrl) return;
    const { blob, filename } = await exportArtifact(
      singleDataUrl,
      'qr-code',
      format,
      singlePayload,
      getSingleOptions(),
    );
    saveAs(blob, filename);
  }

  document.getElementById('single-download-png').addEventListener('click', () => downloadFormat('png'));
  document.getElementById('single-download-svg').addEventListener('click', () => downloadFormat('svg'));
  document.getElementById('single-download-pdf').addEventListener('click', () => downloadFormat('pdf'));

  document.addEventListener('qrforge:design-changed', scheduleSinglePreview);

  renderSingle();
}

export function getSinglePayload() {
  return singlePayload;
}
