# VNDC Google Maps Lead Extractor

Internal Chrome extension for collecting visible Google Maps listing data into CSV.

## MVP boundaries

- Manual Google Maps search only.
- Limited auto-scroll only after user starts a run.
- No auto-clicking business profiles.
- No Google Cloud / Places API.
- No backend and no automated outreach.

## Local development

1. Install dependencies: `npm install`
2. Run tests: `npm test`
3. Open Chrome → Extensions → Developer mode → Load unpacked.
4. Select the `extension/` folder.
5. Open Google Maps, search manually, then use the extension popup.

## Manual QA checklist

Use these test searches:

- `klinik kecantikan Surabaya`
- `dokter gigi Bandung`
- `kontraktor Jakarta Selatan`
- `cafe Denpasar`
- `kursus bahasa Inggris Bekasi`

For each search:

1. Open Google Maps manually.
2. Search the keyword and location manually.
3. Open the extension popup.
4. Confirm it says "Google Maps detected."
5. Set max listings to 20.
6. Click Start.
7. Confirm the counter increases.
8. Click Stop before completion and confirm it stops.
9. Click Start again with max listings 50.
10. Confirm extraction stops at 50 or earlier if no new listings appear.
11. Click Export CSV.
12. Open the CSV in Google Sheets.
13. Confirm the header order matches the design spec.
14. Confirm missing fields are blank, not broken.
15. Confirm duplicate-looking rows are not repeated when the same listing appears twice.

Known MVP limitation: phone and website may be blank when Google Maps does not show them in list view. Use future manual profile enrichment for better coverage.
