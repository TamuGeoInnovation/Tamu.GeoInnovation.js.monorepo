import { APIRequestContext, Page } from '@playwright/test';

// connections.ts loads here without the Angular dependency graph, as in services.spec.ts, so the
// layer asked about below is the one the app requests. The same holds for field-names.ts, which is the
// application's own resolver rather than a second copy of it (#4162, as #4158 before it).
import { Connections } from '../../../libs/aggiemap/ngx/common/src/lib/connections';
import { resolveFieldName, resolveQuotedFieldNames } from '../../../libs/common/utils/database/src/lib/field-names';
import {
  DEVELOPMENT_VENDOR_PARKING_FIELDS,
  PRODUCTION_VENDOR_PARKING_FIELDS
} from '../../../libs/common/utils/database/src/lib/vendor-parking-fields.fixture';

import { expect, test } from './fixtures';
import { blockAnalytics } from './analytics';
import { skipUntilDeployed } from './deployed';
import { gisHostFor, smokeBaseUrl } from './gis-hosts';
import { PROBE_GLOBAL, waitForMapReady } from './map-probe';

/**
 * A `?lot=` link opens the lot on a parking map, whether its service names its fields by table or not
 * (#1952).
 *
 * Fourteen of Transportation Services' parking services join several tables, so a lot's name is
 * `GIS.TS.ParkingLots.LotName`, not `LotName`, and the app compared field names whole: on those maps
 * `?lot=100j` opened nothing. The rest name their fields plainly and always worked. One map from each
 * group is checked, so the audit in the issue stays true, and on the first the lot is also opened by
 * the `?feature=<layerId>:<objectId>` form every popup has shared since June, which must still open the
 * same lot.
 *
 * Visitor Parking stands for the first group rather than AVP Parking, the map the issue was found on,
 * because AVP's service fails about half its queries (#1951) and a link that cannot load says nothing
 * about how it was matched.
 *
 * The popup a link opens is also headed as its own layer heads it, never by the selection layer the
 * feature is drawn on (#1970). That layer is titled "Selected Buildings", and every popup that heads
 * itself with its layer's title said "Selected Buildings" for whatever a link had opened.
 */

/**
 * The services of the environment under test, as `search-sources.spec.ts` reads them. The default `Connections` resolves
 * to production's hosts in this process, so on dev the expected object ids were production's while the maps drew
 * development's layers, whose ids differ since #2667: five failures with a correct application underneath.
 */
const connections = Connections(gisHostFor(smokeBaseUrl()));

const POPUP = 'tamu-gisc-feature-popup .popup';
const SELECTION_LAYER_ID = 'selection-layer';

/** How long the main map's lot search is held back to show #1969. */
const LATE_SERVICE_MS = 6_000;

interface LotLink {
  /** Which map, and which group of the issue's audit it stands for. */
  name: string;
  path: string;
  /** The map's layer the lot must be selected on. */
  layerId: string;
  /** That layer's address, on the environment under test: each environment numbers its features differently (#2667). */
  url: string;
  /** Finds the features the link may select, asked of the service: object ids change when it is republished. */
  where: string;
  objectIdField: string;
  /** What heads the popup. A motorcycle space's is its lot since #3808, where it was its layer's title (#4086). */
  heading?: string;
}

const VISITOR_PARKING: LotLink = {
  name: 'Visitor Parking, whose fields are named by table',
  path: '/parking/visitor-parking/map?lot=100j',
  layerId: 'Visitor Parking Lots',
  url: `${connections.visitorParkingUrl}/1`,
  where: `"GIS.TS.ParkingLots.Name" = '100j'`,
  objectIdField: 'GIS.TS.ParkingLots.OBJECTID'
};

const LOT_LINKS: LotLink[] = [
  VISITOR_PARKING,
  {
    name: 'Motorcycle Parking, whose fields are not',
    path: '/parking/motorcycle-parking/map?lot=100j',
    layerId: 'motorcycle-parking-space',
    url: `${connections.motorcycleParkingUrl}/0`,
    // A lot link on a map of spaces opens one of the lot's spaces.
    where: `LotName = '100j'`,
    objectIdField: 'OBJECTID',
    heading: '100j'
  }
];

interface OpenedPopup {
  /** The popup's share link. */
  link: URL;
  /** The popup's heading. */
  heading: string;
  /** The map's layer titles, by layer id. */
  titles: Record<string, string>;
}

/**
 * Opens `path` and returns the popup it opens: its share link, its heading and the map's layer titles. For an event map's own feature the
 * link names it as `?feature=<layerId>:<objectId>`, the popup's own record of what was selected, so
 * it tells which feature of which layer the link opened, whatever the popup shows.
 */
async function openedPopup(page: Page, path: string): Promise<OpenedPopup> {
  await blockAnalytics(page);
  await page.goto(path);

  await waitForMapReady(page, `the map on ${path} never finished loading`);

  const popup = page.locator(POPUP);
  await expect(popup, `${path} opened nothing`).not.toHaveClass(/hidden/, { timeout: 30_000 });

  // The copy field is a button named "Click to copy to clipboard." whose text is the link it copies.
  const shareLink = popup.getByRole('button', { name: 'Click to copy to clipboard.' }).filter({ hasText: /^https?:/ });
  await expect(shareLink, `${path} opened a popup with no share link`).toHaveCount(1, { timeout: 15_000 });

  const heading = ((await popup.locator('.feature-style-1').first().textContent()) ?? '').trim();
  const titles = await page.evaluate(async (name) => {
    const probe = (
      window as unknown as Record<string, { snapshot: () => Promise<{ layers: Array<{ id: string; title: string }> }> }>
    )[name];

    return Object.fromEntries((await probe.snapshot()).layers.map((layer) => [layer.id, layer.title]));
  }, PROBE_GLOBAL);

  return { link: new URL((await shareLink.textContent())?.trim() ?? ''), heading, titles };
}

/** The field names a layer publishes, read from its own description. */
async function layerFields(request: APIRequestContext, url: string): Promise<string[]> {
  const response = await request.get(url, { params: { f: 'json' }, timeout: 30_000 });
  const fields: Array<{ name: string }> = (await response.json()).fields ?? [];

  return fields.map((field) => field.name);
}

/**
 * The object ids of the features `link` may select, asked of its layer **in the names the layer publishes**.
 *
 * The names below are production's, and the two servers spell a joined field differently: production
 * `GIS.TS.ParkingLots.OBJECTID`, development `TS.ParkingLots.OBJECTID` since its geodatabase upgrade. Sending
 * production's spelling to development asked a question the application never asks - since #4143 it resolves a
 * source's names against the fields of the layer it is querying - and got `Failed to execute query.` for it, so five
 * checks failed in under a second on a correct application (#4162). The `where` was tolerated and the `outFields` was
 * not, which is why nothing here looked like a field-name problem.
 *
 * Resolved with the application's own resolver, so the check cannot drift from it, and read back under the resolved
 * name because that is the key the service answers with. A production name sent to production resolves unchanged.
 */
async function expectedObjectIds(request: APIRequestContext, link: LotLink): Promise<number[]> {
  const fields = await layerFields(request, link.url);
  const where = resolveQuotedFieldNames(link.where, fields);
  const objectIdField = resolveFieldName(fields, link.objectIdField);

  const response = await request.get(`${link.url}/query`, {
    params: { where, outFields: objectIdField, returnGeometry: 'false', f: 'json' },
    timeout: 30_000
  });
  const body = await response.json();
  const features: Array<{ attributes: Record<string, number> }> = body.features ?? [];

  expect(
    features.length,
    `${link.url} has no feature where ${where}${body.error ? `: ${body.error.message}` : ''}`
  ).toBeGreaterThan(0);

  return features.map((feature) => feature.attributes[objectIdField]);
}

test.describe('lot links on the parking maps', () => {
  for (const link of LOT_LINKS) {
    test(`${link.path} opens the lot on ${link.layerId} (${link.name})`, async ({ page, request }) => {
      const objectIds = await expectedObjectIds(request, link);
      const { link: opened, heading, titles } = await openedPopup(page, link.path);

      // On a map whose fields are named by table, the unfixed matcher found nothing on the map's own
      // layer, and the popup that opened was the main map's lot, shared as `/?lot=Lot 100j`.
      expect(
        objectIds.map((objectId) => `${link.layerId}:${objectId}`),
        `${link.path} opened a popup sharing ${decodeURIComponent(opened.href)}, not lot 100j on ${link.layerId}`
      ).toContain(opened.searchParams.get('feature'));

      // Before #1970 the heading was the selection layer's title, "Selected Buildings".
      expect(heading, `${link.path} opened a popup headed by the selection layer, not by ${link.layerId}`).not.toBe(
        titles[SELECTION_LAYER_ID]
      );

      // Last, so a build older than #3808 skips this and nothing above it.
      if (link.heading) {
        skipUntilDeployed('#3808');
        expect(heading, `${link.path} opened a popup not headed by its lot`).toBe(link.heading);
      }
    });
  }

  /**
   * A `?lot=` link opens the map's own lot even when the map's own service answers late (#1969).
   *
   * The main map has a Lot 100j too. The map service selected it from the application's search sources as
   * soon as the map loaded, while the event map looked for the lot among its own layers; both selected, and
   * whichever answered last won. The main map's lot opened first on nearly every load and was replaced only
   * if the map's own answer came before the map reported ready: 0 in 80 runs on a quiet machine, about 1 in
   * 8 under load. Holding the map's own service back makes the order certain instead of rare.
   *
   * The race is made certain by holding back the main map's answer instead: its lot search is delayed, so it
   * lands after the map's own lot and, unfixed, replaces it. Fixed, the main map's lots are asked only when
   * none of the map's own layers has the lot, so there is nothing left to land late.
   */
  for (const link of LOT_LINKS) {
    test(`${link.path} keeps the lot on ${link.layerId} when the main map's lot search answers last`, async ({
      page,
      request
    }) => {
      test.setTimeout(150_000);
      const objectIds = await expectedObjectIds(request, link);
      // The main map's parking lots, which its `lot` search source asks (`search-sources.ts`).
      const mainMapLots = `${connections.surfaceLotsUrl}/query`;

      await page.route(
        // The search for the link's lot, not the queries that draw the campus lots. The search source asks
        // `.../FeatureServer/6//query`, so repeated slashes are folded before comparing.
        (url) =>
          url.href.replace(/([^:])\/{2,}/g, '$1/').startsWith(mainMapLots) && /100J/i.test(decodeURIComponent(url.search)),
        async (route) => {
          await new Promise((resolve) => setTimeout(resolve, LATE_SERVICE_MS));
          await route.continue().catch(() => undefined);
        }
      );

      await openedPopup(page, link.path);
      // Past the held-back answer, so a late selection has landed if there is one.
      await page.waitForTimeout(LATE_SERVICE_MS + 3_000);

      const shared = new URL(
        (
          (await page
            .locator(POPUP)
            .getByRole('button', { name: 'Click to copy to clipboard.' })
            .filter({ hasText: /^https?:/ })
            .textContent()) ?? ''
        ).trim()
      );

      expect(
        objectIds.map((objectId) => `${link.layerId}:${objectId}`),
        `${link.path} ended on a popup sharing ${decodeURIComponent(shared.href)}, not lot 100j on ${link.layerId}`
      ).toContain(shared.searchParams.get('feature'));
    });
  }

  test('a ?feature= link shared before opens the same lot on Visitor Parking as ?lot= does', async ({ page, request }) => {
    const [objectId] = await expectedObjectIds(request, VISITOR_PARKING);
    const feature = `${VISITOR_PARKING.layerId}:${objectId}`;

    const { link: opened } = await openedPopup(page, `/parking/visitor-parking/map?feature=${encodeURIComponent(feature)}`);

    expect(opened.searchParams.get('feature')).toBe(feature);
  });
});

/**
 * A lot's copied link reopens that lot on the event parking maps whose service returns its lots without geometry
 * (#3673).
 *
 * Break / Summer and New Student Conference draw Transportation's joined lot layers, whose `query` answers each lot with
 * its attributes and no geometry (#2520), so the link found the lot by its object id and then could not select it: the
 * map opened with nothing selected. The object id is the lot's own, asked of the service here, so the check is that the
 * popup the link opens shares the same lot back, which a popup for any other feature cannot do.
 */
const NO_GEOMETRY_LOT_LINKS: Array<Omit<LotLink, 'path'> & { mapPath: string }> = [
  {
    name: 'Break / Summer',
    mapPath: '/parking/break-summer/map/d',
    layerId: 'Break-Summer Parking Lots',
    url: `${connections.breakSummerParkingUrl}/0`,
    where: `"GIS.TS.ParkingLots.Name" = '100g'`,
    objectIdField: 'GIS.TS.ParkingLots.OBJECTID'
  },
  {
    name: 'New Student Conference',
    mapPath: '/events/nsc-parking/map/d',
    layerId: 'NSC Parking Lots',
    url: `${connections.nscParkingUrl}/0`,
    where: `"GIS.TS.ParkingLots.Name" = '100g'`,
    objectIdField: 'GIS.TS.ParkingLots.OBJECTID'
  }
];

test.describe('copied lot links on the event parking maps', () => {
  for (const link of NO_GEOMETRY_LOT_LINKS) {
    test(`a copied link to lot 100g on ${link.name} reopens that lot`, async ({ page, request }) => {
      const [objectId] = await expectedObjectIds(request, { ...link, path: link.mapPath });
      const feature = `${link.layerId}:${objectId}`;

      const { link: opened } = await openedPopup(page, `${link.mapPath}?feature=${encodeURIComponent(feature)}`);

      expect(opened.searchParams.get('feature'), `${link.mapPath} opened a popup for another feature`).toBe(feature);
    });
  }
});

/**
 * The names these links send, asserted against both servers' field lists without touching a service, so a check that
 * went back to sending production's spelling fails here rather than only on the one environment that rejects it
 * (#4162). Vendor Parking's captured lists are used because they carry `ParkingLots.Name` and `ParkingLots.OBJECTID`
 * under each server's spelling, which is what these links ask for.
 */
test.describe('the names a lot link sends', () => {
  const joined = [VISITOR_PARKING, ...NO_GEOMETRY_LOT_LINKS];

  for (const link of joined) {
    test(`${link.name} is asked in the development server's names`, () => {
      expect(resolveQuotedFieldNames(link.where, DEVELOPMENT_VENDOR_PARKING_FIELDS)).toBe(
        link.where.replace('"GIS.TS.ParkingLots.Name"', '"TS.ParkingLots.Name"')
      );
      expect(resolveFieldName(DEVELOPMENT_VENDOR_PARKING_FIELDS, link.objectIdField)).toBe('TS.ParkingLots.OBJECTID');
    });

    test(`${link.name} is asked in the production server's names unchanged`, () => {
      expect(resolveQuotedFieldNames(link.where, PRODUCTION_VENDOR_PARKING_FIELDS)).toBe(link.where);
      expect(resolveFieldName(PRODUCTION_VENDOR_PARKING_FIELDS, link.objectIdField)).toBe(link.objectIdField);
    });
  }
});
