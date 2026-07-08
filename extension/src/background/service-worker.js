import { buildCsv, buildCsvFilename } from '../shared/csv.js';
import { MESSAGE_TYPES } from '../shared/constants.js';
import { createSessionStore } from '../shared/session-store.js';

const store = createSessionStore(chrome.storage.local);

async function saveProgress(payload = {}) {
  await store.saveSession({
    records: payload.records || [],
    duplicateCount: payload.duplicateCount || 0,
    metadata: payload.metadata || {}
  });
}

async function exportCsv(sendResponse) {
  const session = await store.getSession();
  const csv = buildCsv(session.records);
  const date = new Date().toISOString().slice(0, 10);
  const filename = buildCsvFilename({
    keyword: session.metadata.keyword || 'google-maps',
    location: session.metadata.location || 'leads',
    date
  });
  const url = `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;

  await chrome.downloads.download({
    url,
    filename,
    saveAs: true
  });

  sendResponse({ ok: true, filename, count: session.records.length });
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === MESSAGE_TYPES.EXTRACTION_PROGRESS || message.type === MESSAGE_TYPES.EXTRACTION_COMPLETE) {
    saveProgress(message.payload).then(() => sendResponse({ ok: true }));
    return true;
  }

  if (message.type === MESSAGE_TYPES.GET_SESSION) {
    store.getSession().then((session) => sendResponse({ ok: true, session }));
    return true;
  }

  if (message.type === MESSAGE_TYPES.CLEAR_SESSION) {
    store.clearSession().then(() => sendResponse({ ok: true }));
    return true;
  }

  if (message.type === MESSAGE_TYPES.EXPORT_CSV) {
    exportCsv(sendResponse);
    return true;
  }

  return false;
});
