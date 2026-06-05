import Papa from 'papaparse';

/**
 * @param {File} file
 * @returns {Promise<{ headers: string[], rows: Record<string, string>[] }>}
 */
export function parseCsvFile(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const headers = results.meta.fields ?? [];
        resolve({ headers, rows: /** @type {Record<string, string>[]} */ (results.data) });
      },
      error: reject,
    });
  });
}

/**
 * @param {File} file
 */
export async function parseJsonFile(file) {
  const text = await file.text();
  const data = JSON.parse(text);
  if (Array.isArray(data)) {
    if (data.length === 0) return { headers: ['value'], rows: [] };
    if (typeof data[0] === 'string') {
      return { headers: ['value'], rows: data.map((v) => ({ value: String(v) })) };
    }
    const headers = Object.keys(data[0]);
    return { headers, rows: data.map((row) => ({ ...row })) };
  }
  if (data && typeof data === 'object' && Array.isArray(data.items)) {
    return parseJsonFile(new File([JSON.stringify(data.items)], 'items.json'));
  }
  throw new Error('JSON must be an array of strings or objects');
}

/**
 * @param {Record<string, string>[]} rows
 * @param {string} columnKey
 */
export function extractColumn(rows, columnKey) {
  return rows.map((row) => String(row[columnKey] ?? '').trim()).filter(Boolean);
}
