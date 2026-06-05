import QRCodeStyling from 'qr-code-styling';
import { DESIGN_TEMPLATES } from './templates.js';

const PRESETS_KEY = 'qrforge-design-presets';

/** @type {object} */
let designState = {
  enabled: false,
  dotsType: 'square',
  cornersSquareType: 'square',
  cornersDotType: 'square',
  fg: '#0f172a',
  bg: '#ffffff',
  logoUrl: null,
  frameText: '',
  highContrast: false,
};

export function getDesignOptions() {
  return { ...designState };
}

export function setDesignOptions(partial) {
  designState = { ...designState, ...partial };
  document.dispatchEvent(new CustomEvent('qrforge:design-changed'));
}

export function loadPresets() {
  try {
    return JSON.parse(localStorage.getItem(PRESETS_KEY) ?? '[]');
  } catch {
    return [];
  }
}

export function savePreset(name) {
  const presets = loadPresets();
  presets.push({ name, design: { ...designState }, savedAt: Date.now() });
  localStorage.setItem(PRESETS_KEY, JSON.stringify(presets.slice(-20)));
}

function buildStylingInstance(payload, options, design) {
  const ecc = design.logoUrl ? 'H' : options.errorCorrectionLevel;
  const fg = design.highContrast ? '#000000' : design.fg;
  const bg = design.highContrast ? '#ffffff' : design.bg;

  const instance = new QRCodeStyling({
    width: options.width,
    height: options.width,
    type: 'canvas',
    data: payload,
    margin: options.margin ?? 2,
    qrOptions: { errorCorrectionLevel: ecc },
    dotsOptions: { type: design.dotsType, color: fg },
    cornersSquareOptions: { type: design.cornersSquareType, color: fg },
    cornersDotOptions: { type: design.cornersDotType, color: fg },
    backgroundOptions: { color: bg },
    imageOptions: { crossOrigin: 'anonymous', margin: 8, imageSize: 0.35 },
    image: design.logoUrl || undefined,
  });
  return instance;
}

/**
 * @param {string} payload
 * @param {object} options
 * @param {object} design
 */
export async function applyDesignToDataUrl(payload, options, design) {
  const instance = buildStylingInstance(payload, options, design);
  const blob = await instance.getRawData('png');
  if (!blob) throw new Error('Design render failed');
  return blobToDataUrl(blob);
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(/** @type {string} */ (reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export function initDesignPanel() {
  const enableToggle = document.getElementById('design-enabled');
  const templateSelect = document.getElementById('design-template');
  const logoInput = document.getElementById('design-logo');
  const frameInput = document.getElementById('design-frame');
  const highContrast = document.getElementById('design-high-contrast');
  const saveBtn = document.getElementById('design-save-preset');

  if (templateSelect) {
    templateSelect.innerHTML = DESIGN_TEMPLATES.map(
      (t) => `<option value="${t.id}">${t.category} — ${t.name}</option>`,
    ).join('');
    templateSelect.addEventListener('change', () => {
      const tpl = DESIGN_TEMPLATES.find((t) => t.id === templateSelect.value);
      if (tpl) {
        setDesignOptions({ ...tpl.design, enabled: enableToggle?.checked ?? false });
        syncDesignForm();
      }
    });
  }

  function syncDesignForm() {
    if (enableToggle) enableToggle.checked = designState.enabled;
    document.getElementById('design-fg').value = designState.fg;
    document.getElementById('design-bg').value = designState.bg;
    document.getElementById('design-dots').value = designState.dotsType;
    if (frameInput) frameInput.value = designState.frameText ?? '';
    if (highContrast) highContrast.checked = designState.highContrast;
  }

  enableToggle?.addEventListener('change', () => {
    setDesignOptions({ enabled: enableToggle.checked });
  });

  ['design-fg', 'design-bg', 'design-dots', 'design-corners', 'design-corners-dot'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', () => {
      setDesignOptions({
        enabled: enableToggle?.checked ?? false,
        fg: document.getElementById('design-fg').value,
        bg: document.getElementById('design-bg').value,
        dotsType: document.getElementById('design-dots').value,
        cornersSquareType: document.getElementById('design-corners').value,
        cornersDotType: document.getElementById('design-corners-dot').value,
        frameText: frameInput?.value ?? '',
        highContrast: highContrast?.checked ?? false,
      });
    });
  });

  logoInput?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setDesignOptions({ logoUrl: null, enabled: enableToggle?.checked ?? false });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDesignOptions({ logoUrl: reader.result, enabled: true });
      if (enableToggle) enableToggle.checked = true;
    };
    reader.readAsDataURL(file);
  });

  saveBtn?.addEventListener('click', () => {
    const name = prompt('Preset name');
    if (name) savePreset(name);
  });

  syncDesignForm();
}

/**
 * @param {string} payload
 * @param {object} options
 */
export function altTextForPayload(payload) {
  if (payload.startsWith('http')) return `QR code linking to ${payload.slice(0, 60)}`;
  if (payload.startsWith('WIFI:')) return 'QR code for WiFi network credentials';
  if (payload.startsWith('BEGIN:VCARD')) return 'QR code with contact information';
  if (payload.startsWith('geo:')) return 'QR code with geographic location';
  return `QR code: ${payload.slice(0, 60)}`;
}
