import QRCode from 'qrcode';
import { qrOptions, sanitizeFilename } from './options.js';

/**
 * @param {string} text
 * @param {object} options
 */
export async function toDataUrl(text, options) {
  return QRCode.toDataURL(text, options);
}

/**
 * @param {string[]} lines
 * @param {object} genOptions qrcode options
 * @param {string} prefix filename prefix
 * @param {(done: number, total: number) => void} [onProgress]
 */
export async function generateBatch(lines, genOptions, prefix, onProgress) {
  /** @type {{ dataUrl: string, label: string, filename: string, payload: string }[]} */
  const artifacts = [];
  const total = lines.length;
  const batchSize = 25;

  for (let i = 0; i < total; i += batchSize) {
    const end = Math.min(i + batchSize, total);
    for (let j = i; j < end; j++) {
      const text = lines[j];
      try {
        const dataUrl = await toDataUrl(text, genOptions);
        const slug = sanitizeFilename(text, j);
        const filename = `${prefix}_${String(j + 1).padStart(4, '0')}_${slug}.png`;
        artifacts.push({ dataUrl, label: text, filename, payload: text });
      } catch (err) {
        console.warn(`Skipped line ${j + 1}:`, err);
      }
    }
    onProgress?.(end, total);
    await new Promise((r) => setTimeout(r, 0));
  }

  return artifacts;
}

/**
 * @param {number} size
 * @param {string} fg
 * @param {string} bg
 * @param {string} ecc
 */
export function getOptionsFromForm(size, fg, bg, ecc) {
  return qrOptions(size, fg, bg, ecc);
}
