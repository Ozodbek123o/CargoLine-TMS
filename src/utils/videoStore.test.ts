import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearCustomVideoBlob, loadCustomVideoUrl, saveCustomVideoBlob } from './videoStore';

describe('custom background video storage errors', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('surfaces browser storage failures instead of reporting an empty video', async () => {
    const storageError = new Error('IndexedDB is unavailable');
    vi.stubGlobal('indexedDB', {
      open: () => {
        throw storageError;
      },
    });

    await expect(loadCustomVideoUrl()).rejects.toBe(storageError);
    await expect(clearCustomVideoBlob()).rejects.toBe(storageError);
    await expect(saveCustomVideoBlob(new Blob(['video']))).rejects.toBe(storageError);
  });
});
