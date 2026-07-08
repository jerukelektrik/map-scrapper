function textOf(node) {
  return String(node?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function findFirstTextMatching(container, regex) {
  const nodes = [...container.querySelectorAll('div, span')];
  const found = nodes.find((node) => regex.test(textOf(node)));
  return found ? textOf(found) : '';
}

function allTextBlocks(container) {
  return [...container.querySelectorAll('div, span')]
    .map(textOf)
    .filter(Boolean);
}

function allText(container) {
  return textOf(container);
}

function extractPhoneFromText(text) {
  const matches = String(text ?? '').match(/(?:\+62|0|\(\d{2,5}\))[\d\s().-]{6,}\d/g) || [];
  const phone = matches.find((match) => match.replace(/\D/g, '').length >= 7);
  return phone ? phone.replace(/\s+/g, ' ').trim() : '';
}

function findPhone(container) {
  const blocks = allTextBlocks(container);
  for (const block of blocks) {
    const phone = extractPhoneFromText(block);
    if (phone) return phone;
  }
  return extractPhoneFromText(allText(container));
}

function findWebsite(container) {
  const links = [...container.querySelectorAll('a[href]')];
  const website = links.find((link) => {
    const href = link.href || '';
    return href.startsWith('http') && !href.includes('google.com/maps');
  });
  return website?.href || '';
}

function findMapsUrl(container) {
  const mapsLink = [...container.querySelectorAll('a[href]')]
    .find((link) => (link.href || '').includes('/maps/place/'));
  return mapsLink?.href || '';
}

function findBusinessName(container) {
  const mapsLink = [...container.querySelectorAll('a[href]')]
    .find((link) => (link.href || '').includes('/maps/place/'));
  return textOf(mapsLink) || textOf(container.querySelector('[aria-label]'));
}

const CATEGORY_PATTERN = /klinik|clinic|cafe|restoran|restaurant|dokter|kontraktor|kursus|toko|salon|hotel|training center|education|educational|language instructor|school|lembaga/i;
const ADDRESS_PATTERN = /jl\.?|jalan|gg\.?|gang|no\.?|rt\.?|rw\.?|street|st\b|road|kaliurang|sawojajar|kalangan|surabaya|bandung|jakarta|denpasar|bekasi|jogja|yogyakarta/i;

function cleanAddressCandidate(text, { businessName, category, phone }) {
  return text
    .replace(businessName, '')
    .replace(category, '')
    .replace(phone, '')
    .replace(/\d+[,.]\d\s*\(?[\d.,]*\)?/g, '')
    .replace(/(?:Open|Closed|Closes|Reopens|Website|Directions|On-site services|Online appointments).*$/i, '')
    .replace(/[]/g, '')
    .replace(/\s*·\s*/g, ' · ')
    .replace(/(?:\s*·\s*){2,}/g, ' · ')
    .replace(/^[\s·,-]+|[\s·,-]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function inferCategoryFromFullText(container) {
  const match = allText(container).match(/\)\s*([^·]{3,80}?)(?:\s*·|$)/);
  const category = match?.[1]?.replace(/[]/g, '').trim() || '';
  return CATEGORY_PATTERN.test(category) ? category : '';
}

function inferCategoryAndAddress(container, businessName, phone) {
  const textBlocks = allTextBlocks(container);
  const segments = [
    ...textBlocks,
    ...allText(container).split(/\s*·\s*/)
  ].map((text) => text.replace(/\s+/g, ' ').trim()).filter(Boolean);

  const category = segments.find((text) =>
    CATEGORY_PATTERN.test(text) &&
    !ADDRESS_PATTERN.test(text) &&
    !extractPhoneFromText(text) &&
    text.length < 80
  ) || inferCategoryFromFullText(container);

  const address = segments
    .map((text) => cleanAddressCandidate(text, { businessName, category, phone }))
    .filter((text) => ADDRESS_PATTERN.test(text))
    .sort((a, b) => a.length - b.length)[0] || '';

  return { category, address };
}

export function findResultsPanel(root = document) {
  return root.querySelector('[role="feed"]') ||
    root.querySelector('[aria-label*="Results"]') ||
    root.querySelector('main');
}

export function extractVisibleListings(root = document) {
  const panel = findResultsPanel(root);
  if (!panel) return [];

  const cards = [...panel.querySelectorAll('[role="article"]')];
  return cards.map((card) => {
    const businessName = findBusinessName(card);
    const phone = findPhone(card);
    const { category, address } = inferCategoryAndAddress(card, businessName, phone);

    return {
      businessName,
      address,
      category,
      rating: findFirstTextMatching(card, /^\d[,.]\d$/),
      reviewCount: findFirstTextMatching(card, /(?:\([\d.,]+\)|[\d.,]+\s+(?:reviews?|ulasan))/i),
      phone,
      website: findWebsite(card),
      googleMapsUrl: findMapsUrl(card)
    };
  }).filter((record) => record.businessName || record.googleMapsUrl);
}
