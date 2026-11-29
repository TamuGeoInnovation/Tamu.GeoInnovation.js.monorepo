import { Page } from '@playwright/test';

import { PHONE_VIEWPORT, expect, test } from './fixtures';
import { blockAnalytics } from './analytics';
import { waitForMapDrawn, waitForMapReady } from './map-probe';

/**
 * A map opens with all of its own layer in view (#1501).
 *
 * A map's opening framing is a declared zoom and centre. Nothing checked them against what the map draws, so a map
 * could open with part of its point cut off: Soccer Parking's declared centre is Outdoor Track Parking's, about 250
 * metres south-west of its lots, so on production on 27 November 2026 the lots opened pressed into the top right of a
 * desktop's map and ran 30 pixels off the right of a phone's.
 * `framing.spec.ts` compares a map's framing with production's, so it says where a map opens, not whether that is right.
 *
 * Each case names the layer a visitor opens the map to see. Its whole extent, as the layer answers it, must lie in the
 * part of the map nothing covers: beside the side panel on a desktop, and the whole map on a phone.
 */

const GAMEDAY_MICROMOBILITY_ENTRY = '/events/gameday-parking/map/d?transport-type=micromobility&direction=entry';
const GAMEDAY_MICROMOBILITY_EXIT = '/events/gameday-parking/map/d?transport-type=micromobility&direction=exit';
const BASEBALL_ACCESSIBLE = '/parking/baseball-parking/map/d?map-mode=accessible';

/**
 * A builder map framed on one choice must not move its others (#3962): each of these still opens at its map's own
 * centre and zoom, as its definition declares them.
 */
const OPENS_AT: Array<{ path: string; center: [number, number]; zoom: number }> = [
  { path: '/events/gameday-parking/map/d?transport-type=pedestrian', center: [-96.34344, 30.61011], zoom: 16 },
  { path: '/parking/baseball-parking/map/d?map-mode=event', center: [-96.34509, 30.60416], zoom: 17 }
];

/**
 * `on` names the one width a case holds at, where its layer is wider than a phone's map at the declared zoom and the
 * zoom is kept for the rest of the map (#3907). Without it a case holds at both.
 */
const CASES: Array<{ path: string; layer: string; on?: 'desktop' | 'phone' }> = [
  { path: '/parking/soccer-parking', layer: 'soccer-parking-lots' },
  // #3962, the third handful of #3907. Two are builder maps, framed on the one choice that needs it.
  { path: GAMEDAY_MICROMOBILITY_ENTRY, layer: 'football-micromobility-parking' },
  { path: GAMEDAY_MICROMOBILITY_ENTRY, layer: 'football-bike-dismount-zones' },
  // The choice is micromobility, so its exit view moves too; the same two layers gain there and nothing is lost.
  { path: GAMEDAY_MICROMOBILITY_EXIT, layer: 'football-micromobility-parking' },
  { path: GAMEDAY_MICROMOBILITY_EXIT, layer: 'football-bike-dismount-zones' },
  { path: BASEBALL_ACCESSIBLE, layer: 'baseball-accessible-shuttles', on: 'desktop' },
  { path: BASEBALL_ACCESSIBLE, layer: 'baseball-accessible-symbols', on: 'desktop' },
  { path: BASEBALL_ACCESSIBLE, layer: 'baseball-gate-road-closure', on: 'desktop' },
  { path: '/events/move-out', layer: 'Move-Out Allowed Street Parking', on: 'desktop' },
  { path: '/operations/construction-map', layer: 'planned-construction-map-popup', on: 'desktop' },
  { path: '/operations/construction-map', layer: 'planned-construction-area', on: 'desktop' },
  { path: '/parking/sustainable-transportation', layer: 'sustainable-transportation-bike-fix-stations', on: 'desktop' },
  { path: '/parking/sustainable-transportation', layer: 'sustainable-transportation-bike-dismount-zones' },
  // #3907, the first handful.
  { path: '/events/fire-school', layer: 'fire-school-parking-lots', on: 'desktop' },
  { path: '/events/fire-school', layer: 'fire-school-road-closures' },
  { path: '/parking/cross-country-parking', layer: 'cross-country-parking-lots' },
  { path: '/events/hs-graduation-2026', layer: 'hs-graduation-traffic-advisories', on: 'desktop' },
  // Centring on the advisories alone pushed the parking off a desktop's map; both are held.
  { path: '/events/hs-graduation-2026', layer: 'hs-graduation-arrival-parking', on: 'desktop' },
  // #3907, the second handful. Each layer below is wider or taller than a phone's map at the declared zoom where it
  // holds on a desktop only; the guards are layers that were already in view and must stay.
  { path: '/events/150th-kickoff', layer: '150th-kickoff-parking', on: 'desktop' },
  { path: '/events/gis-day', layer: 'gis-day-garages', on: 'desktop' },
  { path: '/events/gis-day', layer: 'gis-day-csg', on: 'desktop' },
  { path: '/events/gis-day', layer: 'gis-day-msc-rudder', on: 'desktop' },
  { path: '/events/kickoff-at-kyle', layer: 'kickoff-at-kyle-parking', on: 'desktop' },
  { path: '/events/ms150', layer: 'ms150-parking-lots', on: 'desktop' },
  { path: '/events/ms150', layer: 'ms150-avp-parking' },
  { path: '/events/ms150', layer: 'ms150-route', on: 'desktop' },
  { path: '/events/womens-basketball', layer: 'womens-basketball-parking-lots' },
  { path: '/parking/indoor-track-parking', layer: 'indoor-track-parking-lots' }
];

const VIEWPORTS = [
  { name: 'desktop', viewport: { width: 1280, height: 720 }, isMobile: false },
  { name: 'phone', viewport: PHONE_VIEWPORT, isMobile: true }
];

/** Where the layer's extent lies on the page, and the part of the map nothing covers. */
interface Placement {
  extent: { left: number; right: number; top: number; bottom: number };
  clear: { left: number; right: number; top: number; bottom: number };
}

async function placement(page: Page, layerId: string): Promise<Placement | string> {
  return await page.evaluate(async (id) => {
    const element = document.querySelector('arcgis-map') as unknown as HTMLElement & {
      view: {
        map: { findLayerById(id: string): { queryExtent(query: object): Promise<{ extent: object | null }> } | undefined };
        toScreen(point: object): { x: number; y: number } | null;
        spatialReference: object;
      };
    };
    const view = element.view;
    const layer = view.map.findLayerById(id);

    if (!layer) {
      return `the map has no layer ${id}`;
    }

    let extent: { xmin: number; ymin: number; xmax: number; ymax: number; spatialReference: object } | null;

    try {
      // In the view's reference, so its corners can be put on the screen; the layer's own query, so its filter applies.
      ({ extent } = (await layer.queryExtent({ where: '1=1', outSpatialReference: view.spatialReference })) as {
        extent: typeof extent;
      });
    } catch (error) {
      return `${id} could not answer its extent: ${(error as Error)?.message ?? String(error)}`;
    }

    if (!extent) {
      return `${id} answered no extent`;
    }

    const box = element.getBoundingClientRect();
    const corner = (x: number, y: number) =>
      view.toScreen({ type: 'point', x, y, spatialReference: extent.spatialReference }) ?? { x: NaN, y: NaN };
    const topLeft = corner(extent.xmin, extent.ymax);
    const bottomRight = corner(extent.xmax, extent.ymin);

    // The side panel lies over the map's right side on a desktop; a panel slid away lies off the map.
    const panel = document.querySelector('tamu-gisc-sidebar')?.getBoundingClientRect();
    const right = panel && panel.left < box.right && panel.right > box.left ? Math.max(box.left, panel.left) : box.right;

    return {
      extent: {
        left: box.left + topLeft.x,
        top: box.top + topLeft.y,
        right: box.left + bottomRight.x,
        bottom: box.top + bottomRight.y
      },
      clear: { left: box.left, top: box.top, right, bottom: box.bottom }
    };
  }, layerId);
}

for (const { name, viewport, isMobile } of VIEWPORTS) {
  test.describe(`on a ${name}, a map opens with its own layer in view (#1501)`, () => {
    test.use({ viewport, isMobile, hasTouch: isMobile });

    for (const { path, layer } of CASES.filter((c) => !c.on || c.on === name)) {
      test(`${path} shows all of ${layer}`, async ({ page }) => {
        test.setTimeout(150_000);
        await blockAnalytics(page);
        await page.goto(path);
        await waitForMapReady(page, `the map at ${path} never finished loading`);
        await waitForMapDrawn(page, `the map at ${path} never finished drawing`, { timeout: 60_000 });

        const found = await placement(page, layer);

        expect(typeof found, String(found)).toBe('object');
        const { extent, clear } = found as Placement;
        const round = (n: number) => Math.round(n);

        expect(
          extent.left >= clear.left &&
            extent.right <= clear.right &&
            extent.top >= clear.top &&
            extent.bottom <= clear.bottom,
          `${path} opens with ${layer} from x ${round(extent.left)} to ${round(extent.right)} and y ${round(extent.top)} ` +
            `to ${round(extent.bottom)}, but the clear map is x ${round(clear.left)} to ${round(clear.right)} and y ` +
            `${round(clear.top)} to ${round(clear.bottom)}`
        ).toBe(true);
      });
    }
  });
}

test.describe('a builder map framed on one choice leaves its other choices where they were (#3962)', () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  for (const { path, center, zoom } of OPENS_AT) {
    test(`${path} opens at [${center.join(', ')}], zoom ${zoom}`, async ({ page }) => {
      test.setTimeout(150_000);
      await blockAnalytics(page);
      await page.goto(path);
      await waitForMapReady(page, `the map at ${path} never finished loading`);
      await waitForMapDrawn(page, `the map at ${path} never finished drawing`, { timeout: 60_000 });

      const opened = await page.evaluate(() => {
        const view = (
          document.querySelector('arcgis-map') as unknown as {
            view: { center: { longitude: number; latitude: number }; zoom: number };
          }
        ).view;

        return { center: [view.center.longitude, view.center.latitude], zoom: view.zoom };
      });
      const near = Math.abs(opened.center[0] - center[0]) < 1e-4 && Math.abs(opened.center[1] - center[1]) < 1e-4;

      expect(
        near && opened.zoom === zoom,
        `${path} opens at [${opened.center.map((n) => n.toFixed(5)).join(', ')}], zoom ${opened.zoom}`
      ).toBe(true);
    });
  }
});
