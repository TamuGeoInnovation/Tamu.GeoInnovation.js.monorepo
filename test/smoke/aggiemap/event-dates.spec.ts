import * as fs from 'fs';
import * as path from 'path';

import { expect, test } from './fixtures';
import { MANIFEST_PATH, MapManifest } from './global-setup';
import { smokeBaseUrl } from './gis-hosts';
import { PROBE_GLOBAL, waitForMapReady } from './map-probe';

/**
 * Event maps agree about whether their event is over, at College Station time (#1302).
 *
 * Two date faults reached production on 1 October and were found by eye, not by this suite:
 *
 * - #1298: a map said "This event has passed" from 7 PM the evening *before* the event, because the
 *   date was read as UTC midnight while the visitor is in Central time.
 * - #1301: All Maps dropped an event from Upcoming events on the day it was happening.
 *
 * Both have unit tests now. Nothing checked the **deployed** site, where the date, the time zone and
 * the definitions actually come together - and the time zone is the part a unit test cannot speak
 * for, because the container runs in UTC and the visitor does not.
 *
 * These drive themselves from the maps the environment serves, so a new event is covered without
 * touching this file.
 */

const manifest: MapManifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));

/**
 * Every event map this environment serves.
 *
 * No dates are needed below, which is the point. The deployed site does not publish event dates in
 * any usable form - All Maps' Upcoming cards are `div`s with a click handler rather than links, and
 * an event map does not render its own dates - so a check that needs them would have to read the
 * definitions from the branch instead of the environment, and would then be testing the wrong thing
 * whenever a site lags the branch. See #1320.
 */
const eventMaps = manifest.maps.filter((route) => route.startsWith('/events/'));

/**
 * Event maps that cannot say their event is over, each tied to an issue, from environments.json.
 *
 * Three carry `eventDates: []`, so `eventHasPassed` always answers `false` and the warning is
 * unreachable (#1691). Listed rather than skipped silently: an entry that starts passing fails
 * below, so a map that gains dates is noticed, and a **new** undated event map still fails.
 */
function allowedUndated(): Record<string, string> {
  const base = smokeBaseUrl();
  const environments: Record<string, { baseUrl: string; allowedUndatedEventMaps?: Record<string, string> }> = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'environments.json'), 'utf8')
  );
  const match = Object.values(environments).find((env) => env.baseUrl.replace(/\/$/, '') === base);

  return match?.allowedUndatedEventMaps ?? {};
}

const ALLOWED_UNDATED = allowedUndated();

/** The dialog that used to say an event was over, over the map. It must never come back (#2068). */
const PASSED_WARNING = '.event-passed-modal';
const MAP_NOTICE = '.map-notice-modal';
/**
 * The notice that says an event is over, in the app's grouped notifications (#2068), told apart from an upcoming event's
 * notice by the id the map gives it, `event-passed-<event id>`.
 */
const PASSED_NOTICE = '.notification-grouped-wrapper .grouped-item[data-notification-id^="event-passed-"]';

/** Long enough that every real event is over, and long enough that none has begun. */
const WELL_AFTER = new Date('2030-01-15T12:00:00');
const WELL_BEFORE = new Date('2020-01-15T12:00:00');

test.use({ timezoneId: 'America/Chicago' });

test.describe('an event map knows whether its event is over', () => {
  test('the environment serves some event maps to check', () => {
    // Without this, a discovery change that stops listing them would empty this file and still be
    // reported as green.
    expect(eventMaps.length, 'no /events/ maps were discovered, so nothing below ran').toBeGreaterThan(0);
  });

  for (const route of eventMaps) {
    test(`${route} does not say the event has passed long before it`, async ({ page }) => {
      await page.clock.setFixedTime(WELL_BEFORE);
      await page.goto(route, { waitUntil: 'domcontentloaded' });

      // Given time to appear, rather than asserted the instant the page loads - otherwise this passes
      // simply by being quicker than the modal.
      await page.waitForTimeout(8_000);

      await expect(page.locator(PASSED_NOTICE), `${route} called its event over before it had happened`).toHaveCount(0);
    });

    /**
     * The other direction (#1687), and what saying so must not cost (#2068).
     *
     * Everything above guards against a map calling its event over too early. Nothing guarded
     * against the warning not appearing at all - and that warning is what tells a visitor the
     * information in front of them is stale. October Ring Day showing it correctly had only ever
     * been confirmed by eye.
     *
     * It used to be a dialog over the map, and sixteen maps whose dates had all passed met every
     * visitor with it: a dead end over a map they could not use (#2068). So it is a notice now, the
     * same one the event maps already raise for an upcoming event, and the map behind it works: no
     * dialog, the map surface takes a click, and the map finishes loading its layers.
     *
     * The notice is asserted as soon as the page loads, not after a wait: it dismisses itself after
     * about ten seconds, as every notice does.
     *
     * Every event configuration carries `eventDates`, so every map that draws one is expected to say
     * so. `eventHasPassed` returns `false` without dates, so a map appearing later without them fails
     * here, which is right: a map that can never say its event is over is itself a fault.
     *
     * **Builder maps are the exception, and not a special case worth hard-coding.** A third of the
     * event routes open a chooser - transport type, graduation date, camp session - and draw no map
     * until something is picked, so there is nothing to warn on. Rather than list them, which would go
     * stale as builders are added, the test asks the page whether it drew a map at all: the probe only
     * exists once one has.
     */
    test(`${route} says the event has passed long after it, and the map still works`, async ({ page }) => {
      // install, not setFixedTime: the clock starts at this date and then runs, which the map needs to finish loading.
      // A frozen clock never lets it report ready (as map-notice.spec.ts found).
      await page.clock.install({ time: WELL_AFTER });
      await page.goto(route, { waitUntil: 'domcontentloaded' });

      // The map and its notice take a moment; the builder routes never draw a map.
      const drewAMap = await expect
        .poll(() => page.evaluate((name) => Boolean((window as unknown as Record<string, unknown>)[name]), PROBE_GLOBAL), {
          timeout: 15_000
        })
        .toBe(true)
        .then(
          () => true,
          () => false
        );

      test.skip(!drewAMap, `${route} opens a builder rather than a map, so it has nothing to warn on`);

      const known = ALLOWED_UNDATED[route];

      if (known) {
        // Not skipped: a map that starts warning has gained dates, and the entry should go.
        await page.waitForTimeout(5_000);
        expect(
          await page.locator(PASSED_NOTICE).count(),
          `${route} says its event is over now; remove it from allowedUndatedEventMaps (${known})`
        ).toBe(0);

        return;
      }

      // Soft, so a map that fails says everything that is wrong with it: no notice, a dialog, a map it covers.
      await expect
        .soft(
          page.locator(PASSED_NOTICE).first(),
          `${route} did not say its event was over, with the clock set to ${WELL_AFTER.getFullYear()}`
        )
        .toBeVisible({ timeout: 10_000 });
      await expect
        .soft(
          page.locator(PASSED_WARNING),
          `${route} put a dialog over the map to say its event was over, so a visitor cannot use the map (#2068)`
        )
        .toHaveCount(0);

      // Playwright's own check that a click would land on the map, not on something covering it.
      await page.locator('.esri-view-surface').first().click({ trial: true, timeout: 10_000 });
      await waitForMapReady(page, `${route}: the map behind the notice did not finish loading its layers`);
    });

    test(`${route} never says the event is over and opens a map notice together`, async ({ page }) => {
      // A map whose event is over must not announce a change to it as well (#1298).
      await page.clock.setFixedTime(WELL_AFTER);
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(8_000);

      const both = (await page.locator(PASSED_NOTICE).count()) > 0 && (await page.locator(MAP_NOTICE).count()) > 0;

      expect(both, `${route} opened the passed-event warning and a map notice together`).toBe(false);
    });
  }
});

/**
 * The two surfaces must not disagree.
 *
 * All Maps decides "upcoming" and each event map decides "has passed", from the same dates by
 * different code. #1298 and #1301 were both that disagreement showing - so rather than re-deriving
 * the dates here, which means parsing a formatted range back out of the page, this asserts the two
 * answers are consistent. It needs no knowledge of any event's dates and keeps working as they change.
 */
test.describe('All Maps and the event maps agree', () => {
  test('no event listed as upcoming is shown as already over', async ({ page }) => {
    // All Maps decides "upcoming" and each event map decides "has passed", from the same dates by
    // different code. #1298 and #1301 were both that disagreement showing. Asserting the two answers
    // are consistent needs no dates and keeps working as the events change.
    await page.goto('/all-maps', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.upcoming-events-section', { timeout: 60_000 });

    // The cards are `div`s with a click handler rather than links, so there is no href to read -
    // where each one leads is only knowable by doing what a visitor does.
    const cards = page.locator('.upcoming-events-section .event-card');
    const count = await cards.count();

    test.skip(count === 0, 'this environment lists no upcoming events today, so there is nothing to compare');

    const routes: string[] = [];

    for (let index = 0; index < count; index += 1) {
      await page.goto('/all-maps', { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('.upcoming-events-section .event-card', { timeout: 60_000 });
      await page.locator('.upcoming-events-section .event-card').nth(index).click();
      await page.waitForURL((url) => !url.pathname.startsWith('/all-maps'), { timeout: 30_000 });

      routes.push(new URL(page.url()).pathname);
    }

    expect(routes.length, 'clicking the upcoming cards led nowhere').toBeGreaterThan(0);

    for (const route of [...new Set(routes)]) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(6_000);

      await expect(
        page.locator(PASSED_NOTICE),
        `All Maps lists ${route} as upcoming, but its own map says the event has passed`
      ).toHaveCount(0);
    }
  });
});
