const DB_NAME = 'viktorie_universe_media_v1';
const STORE_NAME = 'media_blobs';

const memoryCache = new Map<string, string>();

function openDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveMediaDataUrl(id: string, dataUrl: string): Promise<void> {
  memoryCache.set(id, dataUrl);
  const db = await openDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(dataUrl, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function loadMediaDataUrl(id: string): Promise<string | null> {
  if (memoryCache.has(id)) {
    return memoryCache.get(id) ?? null;
  }
  const db = await openDb();
  if (!db) return null;

  return new Promise<string | null>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => {
        const val = typeof req.result === 'string' ? req.result : null;
        if (val) memoryCache.set(id, val);
        resolve(val);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function deleteMediaDataUrl(id: string): Promise<void> {
  memoryCache.delete(id);
  const db = await openDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function exportAllMedia(ids: string[]): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  for (const id of ids) {
    if (!id) continue;
    const data = await loadMediaDataUrl(id);
    if (data) result[id] = data;
  }
  return result;
}

export async function importMediaBundle(bundle: Record<string, string>): Promise<void> {
  for (const [id, dataUrl] of Object.entries(bundle)) {
    if (typeof dataUrl === 'string' && dataUrl.startsWith('data:')) {
      await saveMediaDataUrl(id, dataUrl);
    }
  }
}

/**
 * Resizes and compresses an uploaded image file cleanly into a JPEG/PNG Data URL
 * so photos and screenshots load quickly without exhausting browser storage.
 */
export function compressImageFile(file: File, maxDimension = 1400, quality = 0.86): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const rawUrl = String(reader.result ?? '');
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(outputType, quality));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Reads an uploaded audio file (MP3, WAV, OGG, M4A) as a Data URL for local playback.
 */
export function readAudioFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > 18 * 1024 * 1024) {
      reject(new Error('Please choose an audio file under 18 MB (or paste an audio URL).'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read audio file.'));
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.readAsDataURL(file);
  });
}
