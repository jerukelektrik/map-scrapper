import { CSV_HEADERS } from './constants.js';

export function escapeCsvCell(value) {
  const text = String(value ?? '');
  if (/[",\n\r]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

export function buildCsv(records) {
  const header = CSV_HEADERS.join(',');
  const rows = records.map((record) =>
    CSV_HEADERS.map((key) => escapeCsvCell(record[key])).join(',')
  );
  return [header, ...rows].join('\n');
}

function slugify(value) {
  return String(value ?? '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildCsvFilename({ keyword, location, date }) {
  const parts = ['google-maps-leads', slugify(keyword), slugify(location), date]
    .filter(Boolean);
  return `${parts.join('-')}.csv`;
}
