import JSZip from 'jszip';

/**
 * @param {{ dataUrl: string, filename: string }[]} artifacts
 */
export async function buildZip(artifacts) {
  const zip = new JSZip();
  const folder = zip.folder('qr-codes');
  for (const item of artifacts) {
    const base64 = item.dataUrl.split(',')[1];
    folder.file(item.filename, base64, { base64: true });
  }
  return zip.generateAsync({ type: 'blob' });
}
