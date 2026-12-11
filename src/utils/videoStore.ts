// Lightweight IndexedDB helper so user-uploaded background videos persist across reloads

const DB_NAME = 'cargoline_media_db';
const STORE_NAME = 'videos';
const KEY = 'custom_bg_video';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Could not open browser video storage.'));
  });
}

export async function saveCustomVideoBlob(blob: Blob): Promise<string> {
  const db = await openDB();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(blob, KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Could not save the background video.'));
      tx.onabort = () => reject(tx.error ?? new Error('Saving the background video was aborted.'));
    });
  } finally {
    db.close();
  }
  return URL.createObjectURL(blob);
}

export async function loadCustomVideoUrl(): Promise<string | null> {
  const db = await openDB();
  try {
    const blob = await new Promise<Blob | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(KEY);
      req.onsuccess = () => resolve(req.result as Blob | undefined);
      req.onerror = () => reject(req.error ?? new Error('Could not read the background video.'));
      tx.onabort = () => reject(tx.error ?? new Error('Reading the background video was aborted.'));
    });
    if (blob instanceof Blob) {
      return URL.createObjectURL(blob);
    }
    return null;
  } finally {
    db.close();
  }
}

export async function clearCustomVideoBlob(): Promise<void> {
  const db = await openDB();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Could not remove the background video.'));
      tx.onabort = () => reject(tx.error ?? new Error('Removing the background video was aborted.'));
    });
  } finally {
    db.close();
  }
}
