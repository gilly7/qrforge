import {
  loadLibrary,
  addToLibrary,
  removeFromLibrary,
  duplicateEntry,
  updateLibraryEntry,
} from '../library/storage.js';

function renderLibrary() {
  const list = document.getElementById('library-list');
  const search = document.getElementById('library-search')?.value?.toLowerCase() ?? '';
  if (!list) return;

  let entries = loadLibrary();
  if (search) {
    entries = entries.filter(
      (e) =>
        e.label.toLowerCase().includes(search) ||
        e.payload.toLowerCase().includes(search) ||
        e.tags.some((t) => t.toLowerCase().includes(search)),
    );
  }

  if (entries.length === 0) {
    list.innerHTML = '<p class="empty-state">No saved codes yet. Generate a QR and click Save to library.</p>';
    return;
  }

  list.innerHTML = entries
    .map(
      (e) => `
    <article class="library-card" data-id="${e.id}">
      <div class="library-card__body">
        <h3>${escapeHtml(e.label)}</h3>
        <p class="library-card__payload">${escapeHtml(e.payload.slice(0, 100))}${e.payload.length > 100 ? '…' : ''}</p>
        <p class="library-card__meta">${new Date(e.createdAt).toLocaleString()} · ${e.type}${e.dynamic ? ' · dynamic' : ''}</p>
        ${e.tags.length ? `<p class="library-card__tags">${e.tags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</p>` : ''}
      </div>
      <div class="library-card__actions">
        <button type="button" class="btn btn--ghost btn--sm" data-action="duplicate">Duplicate</button>
        <button type="button" class="btn btn--ghost btn--sm" data-action="tag">Tag</button>
        <button type="button" class="btn btn--ghost btn--sm" data-action="delete">Delete</button>
      </div>
    </article>`,
    )
    .join('');

  list.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.library-card');
      const id = card?.dataset.id;
      if (!id) return;
      if (btn.dataset.action === 'delete') {
        if (confirm('Remove from library?')) renderLibraryAfter(() => removeFromLibrary(id));
      } else if (btn.dataset.action === 'duplicate') {
        renderLibraryAfter(() => duplicateEntry(id));
      } else if (btn.dataset.action === 'tag') {
        const tag = prompt('Add tag');
        if (tag) {
          const entry = loadLibrary().find((e) => e.id === id);
          if (entry && !entry.tags.includes(tag)) {
            renderLibraryAfter(() => updateLibraryEntry(id, { tags: [...entry.tags, tag] }));
          }
        }
      }
    });
  });
}

function renderLibraryAfter(fn) {
  fn();
  renderLibrary();
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function initLibraryPanel() {
  document.getElementById('library-search')?.addEventListener('input', renderLibrary);
  document.getElementById('library-save-current')?.addEventListener('click', () => {
    const payload = document.getElementById('save-payload')?.value?.trim();
    const label = document.getElementById('save-label')?.value?.trim() || payload?.slice(0, 40) || 'QR Code';
    const type = document.getElementById('single-type')?.value ?? 'raw';
    if (!payload) {
      alert('Generate a QR code first, or enter a payload.');
      return;
    }
    addToLibrary({ label, payload, type, dynamic: false });
    renderLibrary();
    alert('Saved to library.');
  });
  renderLibrary();
}
