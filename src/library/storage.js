const LIBRARY_KEY = 'qrforge-library';

/**
 * @typedef {{ id: string, label: string, payload: string, type: string, createdAt: number, tags: string[], dynamic?: boolean }} LibraryEntry
 */

export function loadLibrary() {
  try {
    return /** @type {LibraryEntry[]} */ (JSON.parse(localStorage.getItem(LIBRARY_KEY) ?? '[]'));
  } catch {
    return [];
  }
}

export function saveLibrary(entries) {
  localStorage.setItem(LIBRARY_KEY, JSON.stringify(entries.slice(0, 500)));
}

export function addToLibrary(entry) {
  const entries = loadLibrary();
  entries.unshift({
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    tags: [],
    ...entry,
  });
  saveLibrary(entries);
  return entries;
}

export function removeFromLibrary(id) {
  const entries = loadLibrary().filter((e) => e.id !== id);
  saveLibrary(entries);
  return entries;
}

export function updateLibraryEntry(id, patch) {
  const entries = loadLibrary().map((e) => (e.id === id ? { ...e, ...patch } : e));
  saveLibrary(entries);
  return entries;
}

export function duplicateEntry(id) {
  const entry = loadLibrary().find((e) => e.id === id);
  if (!entry) return loadLibrary();
  return addToLibrary({ ...entry, label: `${entry.label} (copy)` });
}
