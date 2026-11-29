import { Page } from '@playwright/test';

import { expect, test } from './fixtures';
import { blockAnalytics } from './analytics';
import { waitForMapReady } from './map-probe';

/**
 * The main map's controls work from the keyboard (#2535).
 *
 * Tabbing through `/map` on a desktop, on 29 November 2026: the Directions, Bus Routes and Settings tabs took focus and
 * were announced as buttons, but Enter and Space did nothing - only a mouse click opened them. The 2D/3D switch could not
 * be reached at all. A visitor without a mouse could not plan a route, see the buses, change the basemap or go to 3D.
 *
 * Each control is reached by Tab, as a visitor reaches it, not focused by script, so one that cannot be reached fails by
 * name. Then Enter, and Space, must do what a click does.
 */

const MAP = '/map/d';

/** The deepest focused element's description, through shadow roots. */
async function focused(page: Page): Promise<{ label: string; host: string | null }> {
  return await page.evaluate(() => {
    let el = document.activeElement;

    while (el?.shadowRoot?.activeElement) {
      el = el.shadowRoot.activeElement;
    }

    let host: Element | null = el;

    while (host && !host.tagName.toLowerCase().startsWith('tamu-gisc')) {
      host = host.parentElement;
    }

    return {
      // A text box names itself by its placeholder.
      label: (el?.getAttribute('aria-label') ?? el?.getAttribute('placeholder') ?? el?.textContent ?? '').trim(),
      host: host?.tagName.toLowerCase() ?? null
    };
  });
}

/** Presses Tab until focus is on the control `is` picks, failing with `name` if a full pass never reaches it. */
async function tabTo(page: Page, name: string, is: (at: { label: string; host: string | null }) => boolean): Promise<void> {
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab');

    if (is(await focused(page))) {
      return;
    }
  }

  throw new Error(`${name} cannot be reached by Tab on ${MAP}`);
}

async function open(page: Page): Promise<void> {
  await blockAnalytics(page);
  await page.goto(MAP);
  await expect(page.locator('tamu-gisc-sidebar-tab').first()).toBeVisible({ timeout: 60_000 });
}

const TABS = [
  { name: 'The Directions tab', label: /directions/i, route: /\/map\/d\/trip$/ },
  { name: 'The Bus Routes tab', label: /bus/i, route: /\/map\/d\/bus$/ },
  { name: 'The Settings tab', label: /^settings$/i, route: /\/map\/d\/settings$/ }
];

test.describe('the main map by keyboard (#2535)', () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  // The clear button was pressed with the mouse before #3968 made it a keyboard button too; it still must be.
  test("the search box's clear button still empties it with the mouse", async ({ page }) => {
    await open(page);

    const box = page.locator('tamu-gisc-search input').first();

    // Typed, not filled: the box searches on keyup.
    await box.click();
    await page.keyboard.type('Evans Library');
    await page.locator('tamu-gisc-search .search-results-container .focusable').first().click({ timeout: 30_000 });
    await expect(box, 'choosing a result left the box empty').not.toHaveValue('', { timeout: 10_000 });
    // The result's popup opens over the search box, its clear button included, as it did before #3968; a visitor
    // closes it first.
    await page.locator('tamu-gisc-feature-popup [aria-label="Close"]').first().click();
    await page.locator('tamu-gisc-search .action-icons.right.material-icons').first().click({ timeout: 10_000 });
    await expect(box, 'the clear button did not empty the search box with the mouse').toHaveValue('', { timeout: 10_000 });
  });

  for (const key of ['Enter', 'Space']) {
    for (const { name, label, route } of TABS) {
      test(`${name} opens with ${key}`, async ({ page }) => {
        await open(page);
        await tabTo(page, name, (at) => at.host === 'tamu-gisc-sidebar-tab' && label.test(at.label));
        await page.keyboard.press(key);
        await expect(page, `${name} did not open with ${key}`).toHaveURL(route, { timeout: 10_000 });
      });
    }

    test(`the 2D/3D switch goes to 3D with ${key}`, async ({ page }) => {
      test.setTimeout(180_000);
      await open(page);

      const toggle = page.locator('tamu-gisc-perspective-toggle').first();

      await expect(toggle).toHaveText('2D', { timeout: 60_000 });
      await tabTo(page, 'The 2D/3D switch', (at) => at.host === 'tamu-gisc-perspective-toggle');
      await page.keyboard.press(key);
      await expect(toggle, `the 2D/3D switch did not go to 3D with ${key}`).toHaveText('3D', { timeout: 60_000 });
    });

    // #3968: the search box's clear button, which shows once a result is chosen, was an icon only a mouse could press.
    test(`the search box's clear button empties it with ${key}`, async ({ page }) => {
      await open(page);

      const box = page.locator('tamu-gisc-search input').first();

      await tabTo(page, 'The search box', (at) => at.host === 'tamu-gisc-search' && /find building/i.test(at.label));
      await page.keyboard.type('Evans Library');
      await expect(page.locator('tamu-gisc-search .search-results-container .focusable').first()).toBeVisible({
        timeout: 30_000
      });
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(box, 'choosing a result left the box empty').not.toHaveValue('', { timeout: 10_000 });
      await tabTo(page, "The search box's clear button", (at) => at.host === 'tamu-gisc-search' && /clear/i.test(at.label));
      await page.keyboard.press(key);
      await expect(box, `the clear button did not empty the search box with ${key}`).toHaveValue('', { timeout: 10_000 });
    });

    /**
     * #3969: the clicked-coordinates box showed only after a mouse click on the map, so without a mouse it never appeared.
     * Moving the map with the keyboard, as the viewfinder is used, now shows the latitude and longitude of the map's
     * centre, the point the viewfinder lists buildings around; and the box is reached by Tab and copies with the key.
     */
    test(`moving the map with the keyboard shows the centre's coordinates, which copy with ${key}`, async ({ page }) => {
      test.setTimeout(180_000);
      await open(page);
      await waitForMapReady(page, `the map on ${MAP} never finished loading`);

      const coordinates = page.locator('tamu-gisc-click-coordinates .point-coords');

      // Focused rather than clicked, as in map-coordinates.spec.ts: a click would show the clicked point instead.
      await page.locator('.esri-view-surface').first().focus();
      await page.keyboard.press('ArrowUp');

      // The map opens on the middle of campus, at about 30.613, -96.345.
      await expect(coordinates, 'moving the map with the keyboard showed no coordinates').toContainText(
        /Latitude: 30\.6\d{3}/,
        { timeout: 30_000 }
      );
      await expect(coordinates).toContainText(/Longitude: -96\.3\d{4}/);

      await tabTo(page, 'The coordinates box', (at) => at.host === 'tamu-gisc-click-coordinates');
      await page.keyboard.press(key);
      await expect(coordinates, `the coordinates did not copy with ${key}`).toHaveClass(/active/, { timeout: 5_000 });
    });
  }
});
