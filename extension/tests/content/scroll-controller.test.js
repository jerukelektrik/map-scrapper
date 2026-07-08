import { describe, expect, it, vi } from 'vitest';
import { runLimitedScroll } from '../../src/content/scroll-controller.js';

describe('scroll-controller', () => {
  it('stops when max listings is reached', async () => {
    const panel = { scrollTop: 0, scrollHeight: 1000, clientHeight: 100, scrollBy: vi.fn() };
    let count = 0;

    const result = await runLimitedScroll({
      panel,
      options: { maxListings: 2, minDelayMs: 0, maxDelayMs: 0, maxNoNewListingScrolls: 3 },
      getListingCount: () => {
        count += 1;
        return count;
      },
      isStopped: () => false,
      wait: async () => {}
    });

    expect(result.reason).toBe('max_listings_reached');
  });

  it('stops after repeated scrolls with no new listings', async () => {
    const panel = { scrollTop: 0, scrollHeight: 1000, clientHeight: 100, scrollBy: vi.fn() };

    const result = await runLimitedScroll({
      panel,
      options: { maxListings: 100, minDelayMs: 0, maxDelayMs: 0, maxNoNewListingScrolls: 2 },
      getListingCount: () => 1,
      isStopped: () => false,
      wait: async () => {}
    });

    expect(result.reason).toBe('no_new_listings');
  });

  it('stops when user stop flag is true', async () => {
    const panel = { scrollTop: 0, scrollHeight: 1000, clientHeight: 100, scrollBy: vi.fn() };

    const result = await runLimitedScroll({
      panel,
      options: { maxListings: 100, minDelayMs: 0, maxDelayMs: 0, maxNoNewListingScrolls: 3 },
      getListingCount: () => 0,
      isStopped: () => true,
      wait: async () => {}
    });

    expect(result.reason).toBe('stopped_by_user');
  });
});
