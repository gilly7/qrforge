import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';

/**
 * @param {string} text
 * @param {object} options
 */
export async function toPngDataUrl(text, options) {
  return QRCode.toDataURL(text, options);
}

/**
 * @param {string} text
 * @param {object} options
 */
export async function toSvgString(text, options) {
  return QRCode.toString(text, { ...options, type: 'svg' });
}

/**
 * @param {string} text
 * @param {object} options
 * @param {string} [title]
 */
export async function toPdfBlob(text, options, title = 'QR Code') {
  const dataUrl = await toPngDataUrl(text, options);
  const size = options.width ?? 320;
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'px',
    format: [size + 40, size + 80],
  });
  pdf.setFontSize(12);
  pdf.text(title.slice(0, 60), 20, 24);
  pdf.addImage(dataUrl, 'PNG', 20, 36, size, size);
  return pdf.output('blob');
}

/**
 * @param {string} dataUrl
 * @param {string} baseName
 * @param {'png' | 'svg' | 'pdf'} format
 * @param {string} text
 * @param {object} options
 */
export async function exportArtifact(dataUrl, baseName, format, text, options) {
  const name = baseName.replace(/\.(png|svg|pdf)$/i, '');
  switch (format) {
    case 'png':
      return { blob: await (await fetch(dataUrl)).blob(), filename: `${name}.png` };
    case 'svg': {
      const svg = await toSvgString(text, options);
      return { blob: new Blob([svg], { type: 'image/svg+xml' }), filename: `${name}.svg` };
    }
    case 'pdf': {
      const blob = await toPdfBlob(text, options, text.slice(0, 60));
      return { blob, filename: `${name}.pdf` };
    }
    default:
      return { blob: await (await fetch(dataUrl)).blob(), filename: `${name}.png` };
  }
}
