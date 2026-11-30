import { Page } from '@playwright/test';

import { expect, test } from './fixtures';
import { blockAnalytics } from './analytics';
import { waitForMapReady } from './map-probe';

/**
 * Map notices and the event toast that points at them.
 *
 * A notice is the thing a visitor has to see before using a map and that the map itself cannot show -
 * a venue change, a closure, a date move. It is configured on the event definition, so these checks
 * are about the mechanism rather than any one event: which map carries a notice changes, and these
 * tests read what is configured rather than hard-coding a date's worth of content.
 *
 * The dismissal check is the one worth having. A notice that reappears after being acknowledged is
 * merely annoying; one that never reappears in a new session is a notice nobody sees on the day.
 */

/**
 * The clock every test here runs on, in College Station time (#1356).
 *
 * A notice shows only while its event is upcoming; from a day after the event the map shows "this event
 * has passed" instead (#1299). These tests used the real clock, so they expired with the event - and,
 * running in UTC, five hours early. A fixed date well before any event keeps them about the mechanism,
 * as `event-dates.spec.ts` does for the dates themselves.
 */
const BEFORE_THE_EVENT = new Date('2020-01-15T12:00:00');
const TIMEZONE = 'America/Chicago';

test.use({ timezoneId: TIMEZONE });

const NOTICE = 'tamu-gisc-map-notice';

/**
 * An event whose map carries a notice, and one like it without, or null while no current map carries one.
 *
 * The 150th Opening Ceremony was the only map with a notice, and Kickoff at Kyle, on the same date, the one without.
 * Both were retired with the anniversary (#2068), so a retired map opens the ended page and there is nothing here to
 * open. The mechanism stays, and the map component's unit test covers it. When a map gains a `notice`, name it here,
 * with an event map like it that has none, and these run again.
 */
const MAP_WITH_NOTICE: string | null = null;
const MAP_WITHOUT_NOTICE: string | null = null;

test.skip(
  MAP_WITH_NOTICE === null,
  'no current map carries a notice since the 150th Opening Ceremony was retired (#2068); name the next one in map-notice.spec.ts'
);

async function openMap(page: Page, path: string | null): Promise<void> {
  if (path === null) {
    throw new Error('no map is named in map-notice.spec.ts, so there is nothing to open');
  }

  await blockAnalytics(page);
  // install, not setFixedTime: the clock starts at this date and then runs, which the map needs to
  // finish loading. A frozen clock never lets it report ready.
  await page.clock.install({ time: BEFORE_THE_EVENT });
  await page.goto(path);
  await waitForMapReady(page, `the map on ${path} never finished loading`);
}

test('a map with a notice shows it', async ({ page }) => {
  await openMap(page, MAP_WITH_NOTICE);

  await expect(page.locator(NOTICE), `${MAP_WITH_NOTICE} should show its notice`).toBeVisible({ timeout: 30_000 });
});

test('a map without a notice shows none', async ({ page }) => {
  await openMap(page, MAP_WITHOUT_NOTICE);

  await expect(page.locator(NOTICE), `${MAP_WITHOUT_NOTICE} has no notice configured`).toHaveCount(0);
});

test('a dismissed notice stays dismissed for the session, and returns in a new one', async ({ page, browser }) => {
  await openMap(page, MAP_WITH_NOTICE);

  const notice = page.locator(NOTICE);
  await expect(notice).toBeVisible({ timeout: 30_000 });
  await notice.getByRole('button').first().click();
  await expect(notice, 'the notice should close when acknowledged').toHaveCount(0);

  // Same session, same tab: reloading must not bring it back.
  await openMap(page, MAP_WITH_NOTICE);
  await expect(page.locator(NOTICE), 'the notice came back in the same session').toHaveCount(0);

  // A new context is a new session, so it must show again - otherwise nobody sees it on the day.
  // A context made by hand does not inherit test.use, so it gets the same time zone explicitly.
  const fresh = await browser.newContext({ timezoneId: TIMEZONE });
  const freshPage = await fresh.newPage();
  await openMap(freshPage, MAP_WITH_NOTICE);
  await expect(freshPage.locator(NOTICE), 'the notice should show again in a new session').toBeVisible({ timeout: 30_000 });
  await fresh.close();
});
