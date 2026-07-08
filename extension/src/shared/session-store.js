const SESSION_KEY = 'vndcLeadExtractorSession';
const EMPTY_SESSION = Object.freeze({ records: [], duplicateCount: 0, metadata: {} });

export function createSessionStore(storageArea) {
  return {
    async getSession() {
      const result = await storageArea.get(SESSION_KEY);
      return result[SESSION_KEY] ?? { ...EMPTY_SESSION, records: [], metadata: {} };
    },

    async saveSession(session) {
      await storageArea.set({
        [SESSION_KEY]: {
          records: Array.isArray(session.records) ? session.records : [],
          duplicateCount: Number(session.duplicateCount || 0),
          metadata: session.metadata || {}
        }
      });
    },

    async clearSession() {
      await storageArea.remove(SESSION_KEY);
    }
  };
}
