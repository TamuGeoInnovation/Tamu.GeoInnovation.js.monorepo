import { Page } from '@playwright/test';

import { expect, test } from './fixtures';
import { blockAnalytics } from './analytics';
import { directionsAvailable } from './directions';
import { readGraphicTypes, waitForSettledFraming } from './framing';

/**
 * The main map in 2D answers a click with its latitude and longitude, and the keyboard viewfinder lists
 * the buildings under it (#1875).
 *
 * On dev the main map's 2D basemap is in Texas Centric (wkid 32139), and Esri gives a point's latitude
 * and longitude only in a geographic or Web Mercator reference. The click coordinates called `toFixed`
 * on a null latitude, so every click logged a TypeError and showed nothing, and the viewfinder queried
 * the buildings with a polygon made of nulls, which found none. In 3D, in Web Mercator, both worked, and
 * every layer loaded and drew, so nothing else in the suite noticed.
 *
 * A click in directions sets a stop where it lands, from the same latitude and longitude: on dev it threw
 * on the null latitude and set no stop.
 */

const MAP = '/map/d';
const DIRECTIONS = '/map/d/trip';

/** The layer the trip planner draws its stops in. */
const TRIP_POINTS_LAYER = 'trip-points-layer';

/** Opens the main map, waits until it has settled, and collects the script errors it logs from then on. */
async function openMainMap(page: Page, path = MAP): Promise<string[]> {
  await blockAnalytics(page);
  await page.goto(path);
  await waitForSettledFraming(page, path);

  const errors: string[] = [];

  // Only errors about coordinates are kept: the dev GIS server's missing layers, and directions on a host
  // with no routing service, log errors of their own that are not this. Angular reports an error thrown
  // in a handler as a console error, not a page error, so both are read.
  const about = /toFixed|latitude|longitude/;

  page.on('pageerror', (error) => about.test(error.message) && errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && about.test(message.text()) && errors.push(message.text()));

  return errors;
}

/** Clicks the map view at a fraction of its width and height: the middle unless told otherwise. */
async function clickMap(page: Page, at = { x: 0.5, y: 0.5 }): Promise<void> {
  const box = await page.locator('.esri-view-surface').first().boundingBox();

  expect(box, `${MAP} has no map view to click`).not.toBeNull();

  await page.mouse.click(box!.x + box!.width * at.x, box!.y + box!.height * at.y);
}

test.describe('the main map in 2D', () => {
  test('a click on the main map shows its latitude and longitude, with no error', async ({ page }) => {
    test.setTimeout(180_000);

    const errors = await openMainMap(page);

    await clickMap(page);

    const coordinates = page.locator('tamu-gisc-click-coordinates .point-coords');

    // The map opens on the middle of campus, at about 30.613, -96.345.
    await expect(coordinates, 'a click on the map showed no coordinates').toContainText(/Latitude: 30\.6\d{3}/, {
      timeout: 15_000
    });
    await expect(coordinates).toContainText(/Longitude: -96\.3\d{4}/);
    expect(errors, 'a click on the map logged an error about its coordinates').toEqual([]);
  });

  test('moving the main map with the arrow keys lists the buildings in the viewfinder', async ({ page }) => {
    test.setTimeout(180_000);

    const errors = await openMainMap(page);

    // Focused rather than clicked: the map reports a click a moment after it happens, to tell it from a
    // double click, and a click hides the viewfinder, so a key pressed straight after one is undone.
    await page.locator('.esri-view-surface').first().focus();
    await page.keyboard.press('ArrowUp');

    await expect(
      page.locator('.accessible-viewfinder-features .feature-name').first(),
      'the viewfinder listed no buildings in the middle of campus'
    ).toBeVisible({ timeout: 30_000 });
    expect(errors, 'moving the map with the keyboard logged an error about coordinates').toEqual([]);
  });

  /**
   * #3986: the viewfinder named each building by its `bldgname`, which 1,021 of the 1,987 buildings in the campus
   * service do not have (all of them have a number), and listed those as the template itself, `{attributes.bldgname}`.
   * The middle of campus, where the map opens, has several. A building with no name is listed by its number instead, as
   * its popup is headed.
   */
  test('the viewfinder lists every building by a name or number, never a template', async ({ page }) => {
    test.setTimeout(180_000);

    await openMainMap(page);
    await page.locator('.esri-view-surface').first().focus();
    await page.keyboard.press('ArrowUp');

    const names = page.locator('.accessible-viewfinder-features .feature-name');

    await expect(names.first(), 'the viewfinder listed no buildings in the middle of campus').toBeVisible({
      timeout: 30_000
    });

    const listed = (await names.allInnerTexts()).map((name) => name.trim());

    expect(
      listed.filter((name) => /\{attributes\./.test(name)),
      `the viewfinder showed a template for some buildings: ${JSON.stringify(listed)}`
    ).toEqual([]);
    expect(
      listed.filter((name) => name === ''),
      'the viewfinder listed a building with no name at all'
    ).toEqual([]);
  });

  test('a click on the map in directions sets a stop where it lands', async ({ page }) => {
    test.skip(!directionsAvailable(), 'directions are not offered in this environment');
    test.setTimeout(180_000);

    const errors = await openMainMap(page, DIRECTIONS);

    // Simpson Drill Field, a lawn: on a building the stop takes the building's name, and a stop with no
    // building is named by its latitude and longitude, which is what threw. Routing need not answer: the
    // stop is drawn as soon as it is set, before any route is asked for.
    await clickMap(page, { x: 0.55, y: 0.465 });

    await expect
      .poll(async () => Object.values(await readGraphicTypes(page, TRIP_POINTS_LAYER)).reduce((a, b) => a + b, 0), {
        message: `a click on ${DIRECTIONS} drew no stop`,
        // Each reading is a whole probe snapshot, which counts every layer's features and takes seconds.
        timeout: 60_000
      })
      .toBe(1);
    expect(errors, 'a click in directions logged an error about its coordinates').toEqual([]);
  });
});

/**
 * #4036: the corner that holds the help button and the coordinates is one transparent box, and it took the clicks of its
 * whole rectangle. Empty of coordinates it is the size of the button; after the first click it is as wide as the
 * coordinates, and the map beside the button, where nothing is drawn, answered no click for the rest of the visit. A
 * building there could not be selected (`building-clicks.spec.ts`'s Kyle Service, ten attempts of ten).
 *
 * The main map and a map of the event framework, which have their own templates for that corner. A phone has neither
 * control in it.
 */
test.describe('the corner beside the help button', () => {
  for (const path of [MAP, '/campus/galveston']) {
    test(`a click there reaches the map on ${path} once the coordinates are shown`, async ({ page }) => {
      test.setTimeout(180_000);

      await openMainMap(page, path);
      await clickMap(page);

      const box = page.locator('.map-ui.bottom.left');
      const help = box.locator('.help');
      const coordinates = box.locator('.point-coords');

      await expect(coordinates, 'a click on the map showed no coordinates').toBeVisible({ timeout: 15_000 });

      // Right of the button and above the coordinates: inside the box, where it draws nothing.
      const [around, button, chip] = [await box.boundingBox(), await help.boundingBox(), await coordinates.boundingBox()];
      const point = { x: around!.x + around!.width - 16, y: button!.y + button!.height / 2 };

      expect(point.x, 'the box draws nothing beside the button only while it is wider than it').toBeGreaterThan(
        button!.x + button!.width
      );
      expect(point.y, 'the point must be above the coordinates').toBeLessThan(chip!.y);

      const under = await page.evaluate(({ x, y }) => {
        const element = document.elementFromPoint(x, y);

        return { map: !!element?.closest('arcgis-map'), name: `${element?.tagName}.${element?.className}` };
      }, point);

      expect.soft(under.map, `a click beside the help button is taken by ${under.name}, not the map (#4036)`).toBe(true);

      const before = await coordinates.innerText();

      await page.mouse.click(point.x, point.y);

      await expect
        .poll(() => coordinates.innerText(), {
          message: 'a click beside the help button did not reach the map: its coordinates stayed as they were (#4036)',
          timeout: 15_000
        })
        .not.toBe(before);

      // What the corner does draw still answers a click of its own.
      for (const drawn of [help, coordinates]) {
        const at = await drawn.boundingBox();

        expect(
          await drawn.evaluate((element, { x, y }) => element.contains(document.elementFromPoint(x, y)), {
            x: at!.x + at!.width / 2,
            y: at!.y + at!.height / 2
          }),
          'the help button or the coordinates no longer answers a click'
        ).toBe(true);
      }
    });
  }
});
