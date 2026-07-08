(async () => {
  const [
    { DEFAULT_EXTRACTION_OPTIONS, MESSAGE_TYPES },
    { buildDedupeKey, normalizeLead },
    { extractVisibleListings, findResultsPanel },
    { runLimitedScroll }
  ] = await Promise.all([
    import(chrome.runtime.getURL('src/shared/constants.js')),
    import(chrome.runtime.getURL('src/shared/lead-normalizer.js')),
    import(chrome.runtime.getURL('src/content/google-maps-extractor.js')),
    import(chrome.runtime.getURL('src/content/scroll-controller.js'))
  ]);

  let stopped = false;
  let paused = false;

  function mergeOptions(options = {}) {
    const maxListings = Math.min(
      Number(options.maxListings || DEFAULT_EXTRACTION_OPTIONS.maxListings),
      DEFAULT_EXTRACTION_OPTIONS.hardMaxListings
    );

    return {
      ...DEFAULT_EXTRACTION_OPTIONS,
      ...options,
      maxListings
    };
  }

  function captureNormalizedRecords(metadata) {
    const raw = extractVisibleListings(document);
    const captureDate = new Date().toISOString();
    return raw.map((record) => normalizeLead(record, { ...metadata, captureDate }));
  }

  async function startExtraction(payload = {}) {
    stopped = false;
    paused = false;

    const panel = findResultsPanel(document);
    if (!panel) {
      chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.EXTRACTION_ERROR,
        error: 'RESULTS_PANEL_NOT_FOUND'
      });
      return;
    }

    const options = mergeOptions(payload.options);
    const metadata = payload.metadata || {};
    let currentRecords = [];
    let totalDuplicateCount = 0;

    const seenKeys = new Set();

    const updateProgress = () => {
      const nextRecords = captureNormalizedRecords(metadata);

      for (const record of nextRecords) {
        const key = buildDedupeKey(record);
        if (seenKeys.has(key)) {
          totalDuplicateCount += 1;
          continue;
        }
        seenKeys.add(key);
        currentRecords.push(record);
      }

      chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.EXTRACTION_PROGRESS,
        payload: {
          records: currentRecords,
          duplicateCount: totalDuplicateCount,
          metadata
        }
      });

      return currentRecords.length;
    };

    updateProgress();

    const result = await runLimitedScroll({
      panel,
      options,
      getListingCount: updateProgress,
      isStopped: () => stopped || paused || document.hidden
    });

    chrome.runtime.sendMessage({
      type: MESSAGE_TYPES.EXTRACTION_COMPLETE,
      payload: {
        records: currentRecords,
        duplicateCount: totalDuplicateCount,
        reason: paused ? 'paused' : result.reason,
        metadata
      }
    });
  }

  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === MESSAGE_TYPES.START_EXTRACTION) {
      startExtraction(message.payload);
      return true;
    }

    if (message.type === MESSAGE_TYPES.PAUSE_EXTRACTION) {
      paused = true;
      return true;
    }

    if (message.type === MESSAGE_TYPES.STOP_EXTRACTION) {
      stopped = true;
      return true;
    }

    return false;
  });
})();
