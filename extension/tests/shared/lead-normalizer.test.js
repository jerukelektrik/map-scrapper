import { describe, expect, it } from 'vitest';
import {
  buildDedupeKey,
  classifyLead,
  dedupeLeads,
  normalizeLead
} from '../../src/shared/lead-normalizer.js';

describe('lead-normalizer', () => {
  it('normalizes core listing fields', () => {
    const lead = normalizeLead(
      {
        businessName: '  Klinik Cantik Surabaya  ',
        address: ' Jl. Mawar 10 ',
        category: ' Klinik kecantikan ',
        rating: '4,8',
        reviewCount: '(1.234)',
        phone: ' 0812-3456-7890 ',
        website: 'example.com',
        googleMapsUrl: 'https://www.google.com/maps/place/example'
      },
      { keyword: 'klinik kecantikan', location: 'Surabaya', captureDate: '2026-07-07T00:00:00.000Z' }
    );

    expect(lead).toEqual({
      keyword: 'klinik kecantikan',
      location: 'Surabaya',
      business_name: 'Klinik Cantik Surabaya',
      address: 'Jl. Mawar 10',
      category: 'Klinik kecantikan',
      rating: '4.8',
      review_count: '1234',
      phone: '0812-3456-7890',
      website: 'https://example.com',
      google_maps_url: 'https://www.google.com/maps/place/example',
      lead_type: 'HAS_WEBSITE',
      capture_date: '2026-07-07T00:00:00.000Z',
      source: 'google_maps_extension',
      notes: ''
    });
  });

  it('classifies missing websites as NO_WEBSITE when business name exists', () => {
    expect(classifyLead({ business_name: 'Dokter Gigi A', website: '' })).toBe('NO_WEBSITE');
  });

  it('classifies incomplete records as UNKNOWN', () => {
    expect(classifyLead({ business_name: '', website: '' })).toBe('UNKNOWN');
  });

  it('builds dedupe key from maps URL first', () => {
    expect(buildDedupeKey({
      business_name: 'A',
      address: 'B',
      category: 'C',
      google_maps_url: 'https://maps.google.com/x'
    })).toBe('url:https://maps.google.com/x');
  });

  it('dedupes repeated leads', () => {
    const leads = [
      { business_name: 'A', address: 'Jl. A', category: 'Cafe', google_maps_url: '', website: '' },
      { business_name: 'A', address: 'Jl. A', category: 'Cafe', google_maps_url: '', website: '' },
      { business_name: 'B', address: 'Jl. B', category: 'Cafe', google_maps_url: '', website: '' }
    ];

    const result = dedupeLeads(leads);

    expect(result.unique).toHaveLength(2);
    expect(result.duplicateCount).toBe(1);
  });
});
