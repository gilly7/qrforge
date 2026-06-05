/** @type {MediaStream | null} */
let stream = null;
/** @type {string[]} */
let scanHistory = [];

function renderHistory() {
  const el = document.getElementById('scanner-history');
  if (!el) return;
  if (scanHistory.length === 0) {
    el.innerHTML = '<p class="empty-state">Scan history will appear here.</p>';
    return;
  }
  el.innerHTML = scanHistory
    .map(
      (text, i) =>
        `<div class="scanner-history__item"><span>${escapeHtml(text)}</span><button type="button" class="link-btn" data-copy="${i}">Copy</button></div>`,
    )
    .join('');

  el.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.copy);
      navigator.clipboard?.writeText(scanHistory[idx]);
    });
  });
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function startScanner() {
  const video = document.getElementById('scanner-video');
  const status = document.getElementById('scanner-status');
  if (!video) return;

  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' },
    });
    video.srcObject = stream;
    await video.play();
    if (status) status.textContent = 'Camera active — use a QR scanner library in production for decode.';
  } catch (err) {
    if (status) status.textContent = `Camera unavailable: ${err.message}`;
  }
}

function stopScanner() {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  const video = document.getElementById('scanner-video');
  if (video) video.srcObject = null;
}

export function initScannerPanel() {
  document.getElementById('scanner-start')?.addEventListener('click', startScanner);
  document.getElementById('scanner-stop')?.addEventListener('click', stopScanner);
  document.getElementById('scanner-manual')?.addEventListener('click', () => {
    const value = document.getElementById('scanner-manual-input')?.value?.trim();
    if (value) {
      scanHistory.unshift(value);
      scanHistory = scanHistory.slice(0, 50);
      renderHistory();
    }
  });
  document.getElementById('scanner-clear')?.addEventListener('click', () => {
    scanHistory = [];
    renderHistory();
  });
  renderHistory();
}

export function addScanResult(text) {
  scanHistory.unshift(text);
  scanHistory = scanHistory.slice(0, 50);
  renderHistory();
}
