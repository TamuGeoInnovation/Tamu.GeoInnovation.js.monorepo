import { markerSizeOf } from '../../../libs/maps/esri/src/lib/services/map/minimum-marker-size';

import { expect, test } from './fixtures';
import { blockAnalytics } from './analytics';
import { PROBE_GLOBAL } from './map-probe';

/**
 * A layer whose service publishes a marker too small to see is drawn at the size its definition asks for (#2081).
 *
 * Points of Interest's service and portal item publish a circle 4 points across, which disappears beside the 14-point
 * accessible-entrance markers on the same map. Its definition sets `minimumMarkerSize`, and the map raises the drawn
 * marker to that, changing nothing else. A marker cannot be asserted visible by its pixels, so this asks the map what it
 * draws: the layer's renderer as the map holds it, every point marker in it at least the minimum, and still the
 * symbology of its portal item or service rather than one written into the definition.
 *
 * The layers load whether or not they are switched on, so neither is turned on here.
 */
const LAYERS: Array<{ route: string; layerId: string; minimum: number }> = [
  { route: '/map/d', layerId: 'poi-layer', minimum: 8 }
];

interface RendererJson {
  symbol?: unknown;
  defaultSymbol?: unknown;
  uniqueValueInfos?: Array<{ symbol?: unknown }>;
  classBreakInfos?: Array<{ symbol?: unknown }>;
}

test.describe('a layer drawn at a minimum marker size', () => {
  for (const layer of LAYERS) {
    test(`${layer.route}'s ${layer.layerId} draws its markers at least ${layer.minimum} points across`, async ({ page }) => {
      test.setTimeout(180_000);

      await blockAnalytics(page);
      await page.goto(layer.route, { waitUntil: 'domcontentloaded' });

      // The renderer is replaced after the layer loads - by the portal item's, then resized - so the map has to have
      // finished drawing before it is read (docs/testing-maps.md).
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
        { name: PROBE_GLOBAL, id: layer.layerId }
      );

      expect(drawn, `${layer.route} has no ${layer.layerId} layer`).not.toBeNull();
      expect(
        ['portal', 'service'],
        `${layer.layerId}'s symbology no longer comes from its service: only its size may be overridden`
      ).toContain(drawn!.symbology);

      const renderer = (drawn!.renderer ?? {}) as RendererJson;
      const sizes = [
        renderer.symbol,
        renderer.defaultSymbol,
        ...(renderer.uniqueValueInfos ?? []).map((info) => info.symbol),
        ...(renderer.classBreakInfos ?? []).map((info) => info.symbol)
      ]
        .map((symbol) => markerSizeOf(symbol))
        .filter((size): size is number => size !== null);

      expect(sizes.length, `${layer.layerId} draws no point marker to measure`).toBeGreaterThan(0);
      expect(
        sizes.filter((size) => size < layer.minimum),
        `${layer.layerId} draws markers smaller than ${layer.minimum} points: ${JSON.stringify(sizes)}`
      ).toEqual([]);
    });
  }
});
