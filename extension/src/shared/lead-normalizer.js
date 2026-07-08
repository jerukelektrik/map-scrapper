import { LEAD_TYPES, SOURCE_NAME } from './constants.js';

function cleanText(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

function normalizeRating(value) {
  const cleaned = cleanText(value).replace(',', '.');
  const match = cleaned.match(/\d+(?:\.\d+)?/);
  return match ? match[0] : '';
}

function normalizeReviewCount(value) {
  const cleaned = cleanText(value);
  const match = cleaned.match(/[\d.,]+/);
  if (!match) return '';
  return match[0].replace(/[^\d]/g, '');
}

function normalizeWebsite(value) {
  const cleaned = cleanText(value);
  if (!cleaned) return '';
  if (/^https?:\/\//i.test(cleaned)) return cleaned;
  return `https://${cleaned}`;
}

export function classifyLead(lead) {
  if (!cleanText(lead.business_name)) return LEAD_TYPES.UNKNOWN;
  return cleanText(lead.website) ? LEAD_TYPES.HAS_WEBSITE : LEAD_TYPES.NO_WEBSITE;
}

export function normalizeLead(rawLead, metadata = {}) {
  const normalized = {
    keyword: cleanText(metadata.keyword),
    location: cleanText(metadata.location),
    business_name: cleanText(rawLead.businessName),
    address: cleanText(rawLead.address),
    category: cleanText(rawLead.category),
    rating: normalizeRating(rawLead.rating),
    review_count: normalizeReviewCount(rawLead.reviewCount),
    phone: cleanText(rawLead.phone),
    website: normalizeWebsite(rawLead.website),
    google_maps_url: cleanText(rawLead.googleMapsUrl),
    lead_type: LEAD_TYPES.UNKNOWN,
    capture_date: metadata.captureDate || new Date().toISOString(),
    source: SOURCE_NAME,
    notes: ''
  };

  normalized.lead_type = classifyLead(normalized);
  return normalized;
}

export function buildDedupeKey(lead) {
  const url = cleanText(lead.google_maps_url).toLowerCase();
  if (url) return `url:${url}`;

  const name = cleanText(lead.business_name).toLowerCase();
  const address = cleanText(lead.address).toLowerCase();
  if (name && address) return `name-address:${name}|${address}`;

  const category = cleanText(lead.category).toLowerCase();
  return `name-category:${name}|${category}`;
}

export function dedupeLeads(leads) {
  const seen = new Set();
  const unique = [];
  let duplicateCount = 0;

  for (const lead of leads) {
    const key = buildDedupeKey(lead);
    if (seen.has(key)) {
      duplicateCount += 1;
      continue;
    }
    seen.add(key);
    unique.push(lead);
  }

  return { unique, duplicateCount };
}
