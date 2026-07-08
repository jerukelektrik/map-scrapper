import { describe, expect, it } from 'vitest';
import { buildCsv, buildCsvFilename, escapeCsvCell } from '../../src/shared/csv.js';

describe('csv', () => {
  it('escapes commas, quotes, and newlines', () => {
    expect(escapeCsvCell('A, "quoted"\nline')).toBe('"A, ""quoted""\nline"');
  });

  it('builds CSV with stable headers', () => {
    const csv = buildCsv([
      {
        keyword: 'klinik',
        location: 'Surabaya',
        business_name: 'Klinik A',
        address: 'Jl. A',
        category: 'Clinic',
        rating: '4.8',
        review_count: '123',
        phone: '0812',
        website: '',
        google_maps_url: 'https://maps.google.com/a',
        lead_type: 'NO_WEBSITE',
        capture_date: '2026-07-07T00:00:00.000Z',
        source: 'google_maps_extension',
        notes: ''
      }
    ]);

    expect(csv.split('\n')[0]).toBe('keyword,location,business_name,address,category,rating,review_count,phone,website,google_maps_url,lead_type,capture_date,source,notes');
    expect(csv).toContain('klinik,Surabaya,Klinik A');
  });

  it('builds descriptive CSV filename', () => {
    expect(buildCsvFilename({ keyword: 'Klinik Kecantikan', location: 'Surabaya', date: '2026-07-07' }))
      .toBe('google-maps-leads-klinik-kecantikan-surabaya-2026-07-07.csv');
  });
});
