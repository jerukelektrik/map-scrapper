import { describe, expect, it } from 'vitest';
import { createSessionStore } from '../../src/shared/session-store.js';

function createMemoryStorage() {
  const state = new Map();
  return {
    async get(key) {
      return { [key]: state.get(key) };
    },
    async set(values) {
      Object.entries(values).forEach(([key, value]) => state.set(key, value));
    },
    async remove(key) {
      state.delete(key);
    }
  };
}

describe('session-store', () => {
  it('starts with an empty session', async () => {
    const store = createSessionStore(createMemoryStorage());
    await expect(store.getSession()).resolves.toEqual({ records: [], duplicateCount: 0, metadata: {} });
  });

  it('saves and clears session data', async () => {
    const store = createSessionStore(createMemoryStorage());
    await store.saveSession({ records: [{ business_name: 'A' }], duplicateCount: 2, metadata: { keyword: 'cafe' } });

    await expect(store.getSession()).resolves.toEqual({
      records: [{ business_name: 'A' }],
      duplicateCount: 2,
      metadata: { keyword: 'cafe' }
    });

    await store.clearSession();
    await expect(store.getSession()).resolves.toEqual({ records: [], duplicateCount: 0, metadata: {} });
  });
});
