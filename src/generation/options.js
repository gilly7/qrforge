/**
 * @param {number} size
 * @param {string} fg
 * @param {string} bg
 * @param {string} ecc
 */
export function qrOptions(size, fg, bg, ecc) {
  return {
    width: size,
    margin: 2,
    color: { dark: fg, light: bg },
    errorCorrectionLevel: ecc,
  };
}

export const MAX_BULK = 5000;

export function sanitizeFilename(str, index) {
  const base = str
    .replace(/^https?:\/\//i, '')
    .replace(/[^\w.-]+/g, '_')
    .slice(0, 40);
  return base || `code_${index + 1}`;
}

export function parseBulkLines(raw) {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * @param {string} prefix
 * @param {number} start
 * @param {number} count
 * @param {string} suffix
 * @param {string} [template] use {n} for number
 */
export function generateSequentialLines(prefix, start, count, suffix, template) {
  const lines = [];
  for (let i = 0; i < count; i++) {
    const n = start + i;
    if (template) {
      lines.push(template.replace(/\{n\}/g, String(n)));
    } else {
      lines.push(`${prefix}${n}${suffix}`);
    }
  }
  return lines;
}
