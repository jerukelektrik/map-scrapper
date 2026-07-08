import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { extractVisibleListings, findResultsPanel } from '../../src/content/google-maps-extractor.js';

describe('google-maps-extractor', () => {
  it('finds Google Maps results panel', () => {
    document.body.innerHTML = readFileSync(resolve('extension/tests/fixtures/google-maps-list.html'), 'utf8');
    expect(findResultsPanel(document)).not.toBeNull();
  });

  it('extracts visible listing records', () => {
    document.body.innerHTML = readFileSync(resolve('extension/tests/fixtures/google-maps-list.html'), 'utf8');

    const records = extractVisibleListings(document);

    expect(records).toHaveLength(2);
    expect(records[0]).toMatchObject({
      businessName: 'Klinik A',
      rating: '4,8',
      reviewCount: '(123)',
      category: 'Klinik kecantikan',
      address: 'Jl. Mawar 10, Surabaya',
      website: 'https://klinika.example/',
      phone: '0812-1111-2222',
      googleMapsUrl: 'https://www.google.com/maps/place/Klinik+A'
    });
    expect(records[1].businessName).toBe('Klinik B');
    expect(records[1].website).toBe('');
  });

  it('separates phone from noisy full-card Google Maps text', () => {
    document.body.innerHTML = `
      <main>
        <div role="feed">
          <div role="article">
            <a href="https://www.google.com/maps/place/Globalindo">Magang Jepang LPK "GLOBALINDO" Yogyakarta</a>
            <div>Magang Jepang LPK "GLOBALINDO" Yogyakarta 4.6(93)Training center ·  · Jl. Sawojajar No.25Open · Closes 12.00 pm · Reopens 1.00 pm · (0274) 487407WebsiteDirections On-site services</div>
            <a href="http://www.globalindo.org/">Website</a>
          </div>
          <div role="article">
            <a href="https://www.google.com/maps/place/Megumi">LPK Megumi - Lembaga Pelatihan Magang di Jepang</a>
            <div>LPK Megumi - Lembaga Pelatihan Magang di Jepang 4.8(248)Japanese language instructor · Kalangan Baru, Gg. Bimo, RT.14/RW.No.C11Open · Closes 4.00 pm · 0877-2755-5363WebsiteDirections</div>
            <a href="https://lpk-megumijogja.com/">Website</a>
          </div>
        </div>
      </main>
    `;

    const records = extractVisibleListings(document);

    expect(records[0]).toMatchObject({
      phone: '(0274) 487407',
      address: 'Jl. Sawojajar No.25',
      category: 'Training center'
    });
    expect(records[0].phone).not.toContain('Website');
    expect(records[0].address).not.toContain('(0274)');
    expect(records[1]).toMatchObject({
      phone: '0877-2755-5363',
      address: 'Kalangan Baru, Gg. Bimo, RT.14/RW.No.C11',
      category: 'Japanese language instructor'
    });
  });
});
