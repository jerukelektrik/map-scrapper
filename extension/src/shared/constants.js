export const MESSAGE_TYPES = Object.freeze({
  START_EXTRACTION: 'START_EXTRACTION',
  PAUSE_EXTRACTION: 'PAUSE_EXTRACTION',
  STOP_EXTRACTION: 'STOP_EXTRACTION',
  CLEAR_SESSION: 'CLEAR_SESSION',
  EXPORT_CSV: 'EXPORT_CSV',
  EXTRACTION_PROGRESS: 'EXTRACTION_PROGRESS',
  EXTRACTION_COMPLETE: 'EXTRACTION_COMPLETE',
  EXTRACTION_ERROR: 'EXTRACTION_ERROR',
  GET_SESSION: 'GET_SESSION',
  SESSION_UPDATED: 'SESSION_UPDATED'
});

export const DEFAULT_EXTRACTION_OPTIONS = Object.freeze({
  maxListings: 50,
  hardMaxListings: 100,
  minDelayMs: 2000,
  maxDelayMs: 5000,
  maxNoNewListingScrolls: 3
});

export const CSV_HEADERS = Object.freeze([
  'keyword',
  'location',
  'business_name',
  'address',
  'category',
  'rating',
  'review_count',
  'phone',
  'website',
  'google_maps_url',
  'lead_type',
  'capture_date',
  'source',
  'notes'
]);

export const LEAD_TYPES = Object.freeze({
  NO_WEBSITE: 'NO_WEBSITE',
  HAS_WEBSITE: 'HAS_WEBSITE',
  UNKNOWN: 'UNKNOWN'
});

export const SOURCE_NAME = 'google_maps_extension';
