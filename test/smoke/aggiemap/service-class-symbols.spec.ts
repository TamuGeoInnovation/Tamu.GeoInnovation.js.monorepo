// connections.ts loads here without the Angular dependency graph, as in parking-spaces.spec.ts, so the
// service asked about below is the one the app requests.
import { Connections } from '../../../libs/aggiemap/ngx/common/src/lib/connections';

import { expect, test } from './fixtures';
import { blockAnalytics } from './analytics';
import { gisHostFor, smokeBaseUrl } from './gis-hosts';
import { PROBE_GLOBAL } from './map-probe';

/**
 * A lot layer drawn with one of its service's classes draws that class's own symbol (#2007).
 *
 * Business Parking's and Vendor Parking's services key their renderers on `GIS.TS.ParkingLots.LotType`, which
 * they do not publish, so each lot layer selects one of the renderer's two groups and draws it with one symbol
 * (#1981, #1991). That symbol was a colour typed into the definition, copied off the legend, which nothing would
 * notice going stale. Each layer now names its class (`symbolFromServiceClass`) and the map takes the class's
 * symbol from the service. This asks the map what it is drawing - where the symbology came from, and the symbol
 * itself - and the service what that class's symbol is, so a colour written back into a definition fails here,
 * and so does a class the service renames.
 */

const connections = Connections(gisHostFor(smokeBaseUrl()));

const LAYERS: Array<{ route: string; layerId: string; url: string; serviceClass: string }> = [
  {
    route: '/parking/business-parking',
    layerId: 'UB Permit and UB+ Permit Authorized',
    url: `${connections.businessParkingUrl}/1`,
    serviceClass: 'UB Permit and UB+ Permit Authorized'
  },
  {
    route: '/parking/business-parking',
    layerId: 'Only UB+ Permit Authorized',
    url: `${connections.businessParkingUrl}/1`,
    serviceClass: 'Only UB+ Permit Authorized'
  },
  {
    route: '/parking/vendor-parking',
    layerId: 'vendor-parking-lots',
    url: `${connections.vendorParkingUrl}/0`,
    serviceClass: 'Vendor Permit and Vendor+ Permit Authorized'
  },
  {
    route: '/parking/vendor-parking',
    layerId: 'vendor-parking-vendor-plus-only-lots',
    url: `${connections.vendorParkingUrl}/0`,
    serviceClass: 'Only Vendor+ Permit Authorized'
  }
];

interface SymbolJson {
  type?: string;
  style?: string;
  color?: number[];
}

test.describe('a lot layer drawn with its service class', () => {
  for (const layer of LAYERS) {
    test(`${layer.route}'s ${layer.layerId} draws the service's "${layer.serviceClass}" symbol`, async ({
      page,
      request
    }) => {
      const response = await request.get(layer.url, { params: { f: 'json' } });
      const infos =
        (
          (await response.json()) as {
            drawingInfo?: { renderer?: { uniqueValueInfos?: { label?: string; symbol?: SymbolJson }[] } };
          }
        ).drawingInfo?.renderer?.uniqueValueInfos ?? [];
      const expected = infos.find((info) => info.label === layer.serviceClass)?.symbol;

      expect(expected, `the service at ${layer.url} has no class labelled "${layer.serviceClass}"`).toBeTruthy();

      await blockAnalytics(page);
      await page.goto(layer.route, { waitUntil: 'domcontentloaded' });

      let found: { symbology: string | null; renderer: { type?: string; symbol?: SymbolJson } | null } | null = null;

      await expect
        .poll(
          async () => {
            found = await page.evaluate(
              async ({ name, id }) => {
                const probe = (
                  window as unknown as Record<
                    string,
                    {
                      ready?: boolean;
                      snapshot: () => Promise<{ layers: { id: string; symbology: string | null }[] }>;
                      renderers: () => Record<string, unknown>;
                    }
                  >
                )[name];

                if (probe?.ready !== true) {
                  return null;
                }

                const drawn = (await probe.snapshot()).layers.find((l) => l.id === id);

                return drawn ? { symbology: drawn.symbology, renderer: (probe.renderers()[id] ?? null) as never } : null;
              },
              { name: PROBE_GLOBAL, id: layer.layerId }
            );

            return found !== null;
          },
          {
            message: `${layer.route} never finished loading its ${layer.layerId} layer`,
            timeout: 90_000,
            intervals: [1_000]
          }
        )
        .toBe(true);

      const { symbology, renderer } = found as unknown as {
        symbology: string | null;
        renderer: { type?: string; symbol?: SymbolJson } | null;
      };

      expect(symbology, `${layer.layerId}'s symbology comes from its definition, not its service`).toBe('service');
      expect(renderer?.type, `${layer.layerId} does not draw one symbol for every lot`).toBe('simple');
      expect(
        { type: renderer?.symbol?.type, style: renderer?.symbol?.style, color: renderer?.symbol?.color },
        `${layer.layerId} does not draw the service's "${layer.serviceClass}" symbol`
      ).toEqual({ type: expected?.type, style: expected?.style, color: expected?.color });
    });
  }
});
