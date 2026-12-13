import type { Page } from '@playwright/test';
import type { Event, MediaItem } from '../../src/types';

// pw-2bin: src/data/facebook-events.json is machine-synced and keeps only the
// latest posts, so it can hold no album for weeks. The gallery tests serve
// their own events instead, in the browser only.

const media: MediaItem[] = [1, 2, 3].map(n => ({
  type: 'image',
  url: `/fb-events/e2e-fixture-${n}.png`,
  alt: `Fixture photo ${n}`,
}));

const plainEvent: Event = {
  id: 'e2e-plain',
  title: 'Fixture plain event',
  description: 'An event with a single picture.',
  date: 'Jan 1, 2026',
  mediaType: 'image',
  image: '/fb-events/e2e-fixture-1.png',
  imageAlt: 'Fixture picture',
  ctaText: 'Read more',
  ctaLink: 'https://www.facebook.com/',
};

const albumEvent: Event = {
  id: 'e2e-album',
  title: 'Fixture album event',
  description: 'An event with several pictures.',
  date: 'Jan 2, 2026',
  mediaType: 'album',
  thumbnailImage: media[0].url,
  thumbnailAlt: 'Fixture album cover',
  mediaCount: media.length,
  media,
  ctaText: 'Read more',
  ctaLink: 'https://www.facebook.com/',
};

export const EVENTS_WITH_ALBUM: Event[] = [plainEvent, albumEvent];
export const EVENTS_WITHOUT_ALBUM: Event[] = [plainEvent];

const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64'
);

/**
 * Serve `events` in place of the synced JSON. Call before page.goto.
 * Returns how many times the data module was replaced, so a test can prove it
 * did not run against the real file.
 */
export async function serveEvents(page: Page, events: Event[]) {
  const served = { count: 0 };
  await page.route(/\/src\/data\/facebook-events\.json(\?|$)/, route => {
    served.count += 1;
    return route.fulfill({
      contentType: 'application/javascript',
      body: `export default ${JSON.stringify(events)};`,
    });
  });
  await page.route('**/fb-events/e2e-fixture-*', route =>
    route.fulfill({ contentType: 'image/png', body: PIXEL })
  );
  return served;
}
