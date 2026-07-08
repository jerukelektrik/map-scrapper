import { DEFAULT_EXTRACTION_OPTIONS, LEAD_TYPES, MESSAGE_TYPES } from '../shared/constants.js';

const elements = {
  pageStatus: document.querySelector('#pageStatus'),
  keywordInput: document.querySelector('#keywordInput'),
  locationInput: document.querySelector('#locationInput'),
  maxListingsInput: document.querySelector('#maxListingsInput'),
  startButton: document.querySelector('#startButton'),
  pauseButton: document.querySelector('#pauseButton'),
  stopButton: document.querySelector('#stopButton'),
  exportButton: document.querySelector('#exportButton'),
  clearButton: document.querySelector('#clearButton'),
  recordCount: document.querySelector('#recordCount'),
  duplicateCount: document.querySelector('#duplicateCount'),
  noWebsiteCount: document.querySelector('#noWebsiteCount'),
  hasWebsiteCount: document.querySelector('#hasWebsiteCount'),
  message: document.querySelector('#message')
};

async function getActiveTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  return tabs[0];
}

function isGoogleMapsTab(tab) {
  return Boolean(tab?.url?.startsWith('https://www.google.com/maps/'));
}

function setMessage(text) {
  elements.message.textContent = text;
}

function renderSession(session) {
  const records = session.records || [];
  elements.recordCount.textContent = String(records.length);
  elements.duplicateCount.textContent = String(session.duplicateCount || 0);
  elements.noWebsiteCount.textContent = String(records.filter((record) => record.lead_type === LEAD_TYPES.NO_WEBSITE).length);
  elements.hasWebsiteCount.textContent = String(records.filter((record) => record.lead_type === LEAD_TYPES.HAS_WEBSITE).length);
}

async function refreshSession() {
  const response = await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.GET_SESSION });
  if (response?.ok) renderSession(response.session);
}

async function sendToActiveTab(type, payload = {}) {
  const tab = await getActiveTab();
  if (!isGoogleMapsTab(tab)) {
    setMessage('Open Google Maps first.');
    return;
  }
  await chrome.tabs.sendMessage(tab.id, { type, payload });
}

async function initialize() {
  const tab = await getActiveTab();
  const isMaps = isGoogleMapsTab(tab);
  elements.pageStatus.textContent = isMaps ? 'Google Maps detected.' : 'Open Google Maps first.';
  elements.startButton.disabled = !isMaps;
  elements.pauseButton.disabled = !isMaps;
  elements.stopButton.disabled = !isMaps;
  await refreshSession();
}

elements.startButton.addEventListener('click', async () => {
  setMessage('Starting extraction...');
  await sendToActiveTab(MESSAGE_TYPES.START_EXTRACTION, {
    metadata: {
      keyword: elements.keywordInput.value,
      location: elements.locationInput.value
    },
    options: {
      maxListings: Number(elements.maxListingsInput.value),
      minDelayMs: DEFAULT_EXTRACTION_OPTIONS.minDelayMs,
      maxDelayMs: DEFAULT_EXTRACTION_OPTIONS.maxDelayMs,
      maxNoNewListingScrolls: DEFAULT_EXTRACTION_OPTIONS.maxNoNewListingScrolls
    }
  });
});

elements.pauseButton.addEventListener('click', async () => {
  await sendToActiveTab(MESSAGE_TYPES.PAUSE_EXTRACTION);
  setMessage('Paused.');
});

elements.stopButton.addEventListener('click', async () => {
  await sendToActiveTab(MESSAGE_TYPES.STOP_EXTRACTION);
  setMessage('Stopped.');
});

elements.exportButton.addEventListener('click', async () => {
  const response = await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.EXPORT_CSV });
  setMessage(response?.ok ? `Exported ${response.count} records.` : 'Export failed.');
});

elements.clearButton.addEventListener('click', async () => {
  await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.CLEAR_SESSION });
  await refreshSession();
  setMessage('Session cleared.');
});

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === MESSAGE_TYPES.EXTRACTION_PROGRESS || message.type === MESSAGE_TYPES.EXTRACTION_COMPLETE) {
    refreshSession();
    if (message.type === MESSAGE_TYPES.EXTRACTION_COMPLETE) {
      setMessage(`Completed: ${message.payload?.reason || 'done'}.`);
    }
  }
});

initialize();
