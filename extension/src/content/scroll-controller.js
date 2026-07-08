function randomDelay(minDelayMs, maxDelayMs) {
  if (minDelayMs === maxDelayMs) return minDelayMs;
  return Math.floor(Math.random() * (maxDelayMs - minDelayMs + 1)) + minDelayMs;
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function runLimitedScroll({
  panel,
  options,
  getListingCount,
  isStopped,
  wait = sleep
}) {
  let previousCount = getListingCount();
  let noNewListingScrolls = 0;

  while (true) {
    if (isStopped()) return { reason: 'stopped_by_user', listingCount: previousCount };
    if (previousCount >= options.maxListings) {
      return { reason: 'max_listings_reached', listingCount: previousCount };
    }

    panel.scrollBy?.({ top: Math.max(panel.clientHeight || 500, 500), behavior: 'smooth' });
    await wait(randomDelay(options.minDelayMs, options.maxDelayMs));

    const currentCount = getListingCount();
    if (currentCount <= previousCount) {
      noNewListingScrolls += 1;
    } else {
      noNewListingScrolls = 0;
    }

    previousCount = currentCount;

    if (noNewListingScrolls >= options.maxNoNewListingScrolls) {
      return { reason: 'no_new_listings', listingCount: currentCount };
    }
  }
}
