import { Page } from '@playwright/test';

import { expect, test } from './fixtures';
import { blockAnalytics } from './analytics';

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
      label: (el?.getAttribute('aria-label') ?? el?.textContent ?? '').trim(),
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
  }
});
