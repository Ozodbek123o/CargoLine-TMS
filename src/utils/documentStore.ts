const DB_NAME = 'cargoline_documents_db';
const STORE_NAME = 'documents';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Hujjatlar saqlash bazasi ochilmadi.'));
  });
}

export async function saveDocumentBlob(id: string, blob: Blob): Promise<void> {
  const db = await openDB();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      transaction.objectStore(STORE_NAME).put(blob, id);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () =>
        reject(transaction.error ?? new Error('Hujjat saqlanmadi.'));
      transaction.onabort = () =>
        reject(transaction.error ?? new Error('Hujjat saqlash bekor qilindi.'));
    });
  } finally {
    db.close();
  }
}

export async function loadDocumentBlob(id: string): Promise<Blob | null> {
  const db = await openDB();
  try {
    const blob = await new Promise<Blob | undefined>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const request = transaction.objectStore(STORE_NAME).get(id);
      request.onsuccess = () => resolve(request.result as Blob | undefined);
      request.onerror = () =>
        reject(request.error ?? new Error('Hujjatni o‘qib bo‘lmadi.'));
      transaction.onabort = () =>
        reject(transaction.error ?? new Error('Hujjatni o‘qish bekor qilindi.'));
    });
    return blob instanceof Blob ? blob : null;
  } finally {
    db.close();
  }
}

export async function deleteDocumentBlob(id: string): Promise<void> {
  const db = await openDB();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      transaction.objectStore(STORE_NAME).delete(id);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () =>
        reject(transaction.error ?? new Error('Hujjat fayli o‘chirilmadi.'));
      transaction.onabort = () =>
        reject(transaction.error ?? new Error('Hujjat faylini o‘chirish bekor qilindi.'));
    });
  } finally {
    db.close();
  }
}
