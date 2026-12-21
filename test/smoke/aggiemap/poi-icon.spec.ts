import { expect, test } from './fixtures';
import { blockAnalytics } from './analytics';
import { PROBE_GLOBAL } from './map-probe';

/**
 * Points of Interest draws the pin its portal item publishes (#4221).
 *
 * Its service publishes an `esriSMS` circle 4 points across, which cannot be seen beside the 14-point
 * accessible-entrance markers on the same map, and until some time before 21 December 2026 its portal item published a
 * `CIMVectorMarker` of 4 to match. The map drew the item's and raised it to 8 points with `minimumMarkerSize` (#2081),
 * while the GIS team were asked for a marker that can be seen (#3995). They published one: the item now holds the
 * university's maroon pin, 554 by 700, drawn at 15 by 18.94 points, so the workaround went.
 *
 * What has to stay true is that the map still draws a picture marker from the item. If the item loses its renderer the
 * map falls back to the service's circle, which is the way back to a layer nobody can see - and nothing else would
 * report it, because a 4-point circle is drawn, not an error. A marker cannot be asserted visible by its pixels, so
 * this asks the map what it draws (docs/testing-maps.md).
 *
 * The layer loads whether or not it is switched on, so it is not turned on here.
 */
const ROUTE = '/map/d';
const LAYER_ID = 'poi-layer';

test.describe('Points of Interest', () => {
  test(`${ROUTE}'s ${LAYER_ID} draws the pin its portal item publishes`, async ({ page }) => {
    test.setTimeout(180_000);

    await blockAnalytics(page);
    await page.goto(ROUTE, { waitUntil: 'domcontentloaded' });

    // The renderer is replaced after the layer loads - by the portal item's - so the map has to have finished drawing
    // before it is read (docs/testing-maps.md).
    await page.waitForFunction(
      (name) => {
        const probe = (window as unknown as Record<string, { ready?: boolean; drawing?: boolean }>)[name];

        return probe?.ready === true && probe.drawing === false;
      },
      PROBE_GLOBAL,
      { timeout: 150_000 }
    );

    const drawn = await page.evaluate(
      async ({ name, id }) => {
        const probe = (
          window as unknown as Record<
            string,
            {
              snapshot: () => Promise<{ layers: { id: string; symbology: string | null }[] }>;
              renderers: () => Record<string, unknown>;
            }
          >
        )[name];
        const found = (await probe.snapshot()).layers.find((l) => l.id === id);

        return found ? { symbology: found.symbology, renderer: probe.renderers()[id] ?? null } : null;
      },
      { name: PROBE_GLOBAL, id: LAYER_ID }
    );

    expect(drawn, `${ROUTE} has no ${LAYER_ID} layer`).not.toBeNull();
    expect(
      drawn!.symbology,
      `${LAYER_ID}'s symbology no longer comes from its portal item, so the map is drawing the service's 4-point circle`
    ).toBe('portal');

    const renderer = (drawn!.renderer ?? {}) as { symbol?: { type?: string; height?: number } };
    const symbol = renderer.symbol ?? {};

    expect(
      symbol.type,
      `${LAYER_ID} draws ${JSON.stringify(symbol)}, not a picture marker: the item's pin has gone (#3995)`
    ).toBe('esriPMS');
    expect(
      Number(symbol.height) || 0,
      `${LAYER_ID}'s pin is drawn ${symbol.height} points tall, too small to see beside the 14-point entrance markers`
    ).toBeGreaterThanOrEqual(8);
  });
});
